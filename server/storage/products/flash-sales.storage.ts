import { eq, and, gt, lt, lte, gte, desc } from "drizzle-orm";
import { db } from "../../db";
import {
  flashSales,
  products,
  users,
  type FlashSale,
  type InsertFlashSale,
  type UpdateFlashSale,
  type Product,
  type User,
} from "../../../shared/schema";

export type FlashSaleWithProduct = FlashSale & { 
  product: Product & { seller: User } 
};

export const flashSalesMethods = {
  async createFlashSale(data: InsertFlashSale): Promise<FlashSale> {
    const [created] = await db.insert(flashSales).values(data).returning();
    return created;
  },

  async getFlashSale(id: string): Promise<FlashSaleWithProduct | undefined> {
    const result = await db
      .select()
      .from(flashSales)
      .leftJoin(products, eq(flashSales.productId, products.id))
      .leftJoin(users, eq(products.sellerId, users.id))
      .where(eq(flashSales.id, id))
      .limit(1);

    if (result.length === 0 || !result[0].flash_sales || !result[0].products || !result[0].users) {
      return undefined;
    }

    return {
      ...result[0].flash_sales,
      product: {
        ...result[0].products,
        seller: result[0].users,
      },
    };
  },

  async getActiveFlashSales(): Promise<FlashSaleWithProduct[]> {
    const now = new Date();
    const result = await db
      .select()
      .from(flashSales)
      .leftJoin(products, eq(flashSales.productId, products.id))
      .leftJoin(users, eq(products.sellerId, users.id))
      .where(
        and(
          eq(flashSales.isActive, true),
          lte(flashSales.startTime, now),
          gte(flashSales.endTime, now)
        )
      )
      .orderBy(desc(flashSales.createdAt));

    return result
      .filter(r => r.flash_sales && r.products && r.users)
      .map(r => ({
        ...r.flash_sales!,
        product: {
          ...r.products!,
          seller: r.users!,
        },
      }));
  },

  async getUpcomingFlashSales(): Promise<FlashSaleWithProduct[]> {
    const now = new Date();
    const result = await db
      .select()
      .from(flashSales)
      .leftJoin(products, eq(flashSales.productId, products.id))
      .leftJoin(users, eq(products.sellerId, users.id))
      .where(
        and(
          eq(flashSales.isActive, true),
          gt(flashSales.startTime, now)
        )
      )
      .orderBy(flashSales.startTime);

    return result
      .filter(r => r.flash_sales && r.products && r.users)
      .map(r => ({
        ...r.flash_sales!,
        product: {
          ...r.products!,
          seller: r.users!,
        },
      }));
  },

  async getAllFlashSales(): Promise<FlashSaleWithProduct[]> {
    const result = await db
      .select()
      .from(flashSales)
      .leftJoin(products, eq(flashSales.productId, products.id))
      .leftJoin(users, eq(products.sellerId, users.id))
      .orderBy(desc(flashSales.createdAt));

    return result
      .filter(r => r.flash_sales && r.products && r.users)
      .map(r => ({
        ...r.flash_sales!,
        product: {
          ...r.products!,
          seller: r.users!,
        },
      }));
  },

  async updateFlashSale(id: string, data: UpdateFlashSale): Promise<FlashSale | undefined> {
    const [updated] = await db
      .update(flashSales)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(flashSales.id, id))
      .returning();
    return updated;
  },

  async deleteFlashSale(id: string): Promise<void> {
    await db.delete(flashSales).where(eq(flashSales.id, id));
  },

  async incrementFlashSaleSold(id: string): Promise<FlashSale | undefined> {
    const flashSale = await db
      .select()
      .from(flashSales)
      .where(eq(flashSales.id, id))
      .limit(1);

    if (flashSale.length === 0) return undefined;

    const currentSold = flashSale[0].sold || 0;
    const [updated] = await db
      .update(flashSales)
      .set({ sold: currentSold + 1, updatedAt: new Date() })
      .where(eq(flashSales.id, id))
      .returning();

    return updated;
  },

  async deactivateExpiredFlashSales(): Promise<void> {
    const now = new Date();
    await db
      .update(flashSales)
      .set({ isActive: false, updatedAt: new Date() })
      .where(
        and(
          eq(flashSales.isActive, true),
          lt(flashSales.endTime, now)
        )
      );
  },
};
