import { db } from "../../db";
import { productViews, products } from "../../../shared/schema";
import { eq, and, gt, sql } from "drizzle-orm";

export const productViewMethods = {
  async hasViewedProduct(productId: string, viewerId: string): Promise<boolean> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await db
      .select()
      .from(productViews)
      .where(
        and(
          eq(productViews.productId, productId),
          eq(productViews.viewerId, viewerId),
          gt(productViews.createdAt, twentyFourHoursAgo)
        )
      )
      .limit(1);
    return existing.length > 0;
  },

  async recordProductView(productId: string, viewerId: string): Promise<void> {
    await db.insert(productViews).values({
      productId,
      viewerId,
    });
  },

  async recordUniqueProductView(this: any, productId: string, viewerId: string): Promise<boolean> {
    const hasViewed = await this.hasViewedProduct(productId, viewerId);
    
    if (!hasViewed) {
      await this.recordProductView(productId, viewerId);
      await this.incrementProductViews(productId);
      return true;
    }
    
    return false;
  }
};
