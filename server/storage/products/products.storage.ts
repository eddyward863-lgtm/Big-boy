import { db } from "../../db";
import {
  products,
  productViews,
  categories,
  messages,
  users,
  type Product,
  type InsertProduct,
  type UpdateProduct,
  type Category,
  type InsertCategory,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, gt, sql } from "drizzle-orm";

export class ProductsStorage {
  async createProduct(product: InsertProduct & { sellerId: string }): Promise<Product> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async getProduct(id: string): Promise<(Product & { seller: User }) | undefined> {
    const result = await db
      .select()
      .from(products)
      .leftJoin(users, eq(products.sellerId, users.id))
      .where(eq(products.id, id));
    
    if (result.length === 0 || !result[0].products) return undefined;
    
    if (!result[0].users) {
      console.error(`Product ${id} has invalid seller reference`);
      return undefined;
    }
    
    return {
      ...result[0].products,
      seller: result[0].users,
    };
  }

  async getProducts(filters?: { search?: string; categoryId?: string; condition?: string; location?: string; sellerId?: string }): Promise<(Product & { seller: User })[]> {
    const conditions = [
      eq(products.isAvailable, true),
      eq(products.isApproved, true)
    ];
    
    if (filters?.sellerId) {
      conditions.push(eq(products.sellerId, filters.sellerId));
    }
    
    let query = db
      .select()
      .from(products)
      .leftJoin(users, eq(products.sellerId, users.id))
      .where(and(...conditions))
      .orderBy(desc(products.createdAt));

    const results = await query;
    
    let filtered = results
      .filter(r => r.products && r.users)
      .map(r => ({
        ...r.products!,
        seller: r.users!,
      }));

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }

    if (filters?.categoryId) {
      filtered = filtered.filter(p => p.categoryId === filters.categoryId);
    }

    if (filters?.condition) {
      filtered = filtered.filter(p => p.condition === filters.condition);
    }

    if (filters?.location) {
      const locationLower = filters.location.toLowerCase();
      filtered = filtered.filter(p => p.location?.toLowerCase().includes(locationLower));
    }

    return filtered;
  }

  async getSellerProducts(sellerId: string): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(eq(products.sellerId, sellerId))
      .orderBy(desc(products.createdAt));
  }

  async getSellerProductsWithAnalytics(sellerId: string): Promise<(Product & { inquiryCount: number })[]> {
    const sellerProducts = await db
      .select()
      .from(products)
      .where(eq(products.sellerId, sellerId))
      .orderBy(desc(products.createdAt));

    const productsWithInquiries = await Promise.all(
      sellerProducts.map(async (product) => {
        const inquiries = await db
          .select()
          .from(messages)
          .where(eq(messages.productId, product.id));
        return {
          ...product,
          inquiryCount: inquiries.length,
        };
      })
    );

    return productsWithInquiries;
  }

  async updateProduct(id: string, data: UpdateProduct): Promise<Product> {
    const [updated] = await db
      .update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    
    if (!updated) {
      throw new Error(`Product ${id} not found`);
    }
    
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async incrementProductViews(id: string): Promise<void> {
    await db
      .update(products)
      .set({ views: sql`${products.views} + 1` })
      .where(eq(products.id, id));
  }

  async incrementProductInquiries(productId: string): Promise<void> {
    await db
      .update(products)
      .set({ inquiries: sql`${products.inquiries} + 1` })
      .where(eq(products.id, productId));
  }

  async flagProduct(id: string, reason: string): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ isFlagged: true, flagReason: reason, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async approveProduct(id: string): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ isApproved: true, isFlagged: false, flagReason: null, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async hasViewedProduct(productId: string, viewerId: string): Promise<boolean> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await db
      .select()
      .from(productViews)
      .where(
        and(
          eq(productViews.productId, productId),
          eq(productViews.viewerId, viewerId),
          gt(productViews.viewedAt, twentyFourHoursAgo)
        )
      )
      .limit(1);
    return existing.length > 0;
  }

  async recordProductView(productId: string, viewerId: string): Promise<void> {
    await db.insert(productViews).values({
      productId,
      viewerId,
    });
  }

  async recordUniqueProductView(productId: string, viewerId: string): Promise<boolean> {
    const hasViewed = await this.hasViewedProduct(productId, viewerId);
    
    if (!hasViewed) {
      await this.recordProductView(productId, viewerId);
      await this.incrementProductViews(productId);
      return true;
    }
    
    return false;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [created] = await db.insert(categories).values(category).returning();
    return created;
  }

  async hideAllUserProducts(userId: string): Promise<void> {
    await db
      .update(products)
      .set({ isAvailable: false, updatedAt: new Date() })
      .where(eq(products.sellerId, userId));
  }

  async showAllUserProducts(userId: string): Promise<void> {
    await db
      .update(products)
      .set({ isAvailable: true, updatedAt: new Date() })
      .where(eq(products.sellerId, userId));
  }
}
