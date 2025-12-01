import { db } from "../../db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  users,
  studentVerificationRequests,
  userBadges,
  productAuthentications,
  products,
  type User,
  type StudentVerificationRequest,
  type SubmitStudentVerification,
  type UserBadge,
  type BadgeType,
  type ProductAuthentication,
  type SubmitProductAuthentication,
  type Product,
} from "../../../shared/schema";

const SELLER_TIER_THRESHOLDS = {
  bronze: { sales: 5, value: 50000 },
  silver: { sales: 25, value: 250000 },
  gold: { sales: 100, value: 1000000 },
};

const BUYER_TIER_THRESHOLDS = {
  bronze: 3,
  silver: 15,
  gold: 50,
};

export class TrustStorage {
  async submitStudentVerification(userId: string, data: SubmitStudentVerification): Promise<StudentVerificationRequest> {
    const existing = await db
      .select()
      .from(studentVerificationRequests)
      .where(eq(studentVerificationRequests.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(studentVerificationRequests)
        .set({
          ...data,
          status: "pending",
          adminReviewerId: null,
          adminNote: null,
          reviewedAt: null,
        })
        .where(eq(studentVerificationRequests.userId, userId))
        .returning();
      return updated;
    }

    const [verification] = await db
      .insert(studentVerificationRequests)
      .values({
        userId,
        ...data,
      })
      .returning();

    return verification;
  }

  async getStudentVerification(userId: string): Promise<StudentVerificationRequest | undefined> {
    const [verification] = await db
      .select()
      .from(studentVerificationRequests)
      .where(eq(studentVerificationRequests.userId, userId))
      .limit(1);

    return verification;
  }

  async getStudentVerificationById(id: string): Promise<(StudentVerificationRequest & { user: User }) | undefined> {
    const [result] = await db
      .select()
      .from(studentVerificationRequests)
      .innerJoin(users, eq(studentVerificationRequests.userId, users.id))
      .where(eq(studentVerificationRequests.id, id))
      .limit(1);

    if (!result) return undefined;

    return {
      ...result.student_verification_requests,
      user: result.users,
    };
  }

  async getPendingStudentVerifications(): Promise<(StudentVerificationRequest & { user: User })[]> {
    const results = await db
      .select()
      .from(studentVerificationRequests)
      .innerJoin(users, eq(studentVerificationRequests.userId, users.id))
      .where(eq(studentVerificationRequests.status, "pending"))
      .orderBy(desc(studentVerificationRequests.createdAt));

    return results.map((r) => ({
      ...r.student_verification_requests,
      user: r.users,
    }));
  }

  async approveStudentVerification(id: string, adminId: string, note?: string): Promise<StudentVerificationRequest> {
    const [verification] = await db
      .update(studentVerificationRequests)
      .set({
        status: "approved",
        adminReviewerId: adminId,
        adminNote: note || null,
        reviewedAt: new Date(),
      })
      .where(eq(studentVerificationRequests.id, id))
      .returning();

    if (verification) {
      await db
        .update(users)
        .set({ isStudentVerified: true })
        .where(eq(users.id, verification.userId));

      await this.awardBadge(verification.userId, "student_verified");
    }

    return verification;
  }

  async rejectStudentVerification(id: string, adminId: string, reason: string): Promise<StudentVerificationRequest> {
    const [verification] = await db
      .update(studentVerificationRequests)
      .set({
        status: "rejected",
        adminReviewerId: adminId,
        adminNote: reason,
        reviewedAt: new Date(),
      })
      .where(eq(studentVerificationRequests.id, id))
      .returning();

    return verification;
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return db
      .select()
      .from(userBadges)
      .where(and(eq(userBadges.userId, userId), eq(userBadges.isActive, true)))
      .orderBy(desc(userBadges.earnedAt));
  }

  async awardBadge(userId: string, badgeType: BadgeType, expiresAt?: Date): Promise<UserBadge> {
    const existingBadge = await db
      .select()
      .from(userBadges)
      .where(and(eq(userBadges.userId, userId), eq(userBadges.badgeType, badgeType)))
      .limit(1);

    if (existingBadge.length > 0) {
      const [updated] = await db
        .update(userBadges)
        .set({
          isActive: true,
          earnedAt: new Date(),
          expiresAt: expiresAt || null,
        })
        .where(and(eq(userBadges.userId, userId), eq(userBadges.badgeType, badgeType)))
        .returning();
      return updated;
    }

    const [badge] = await db
      .insert(userBadges)
      .values({
        userId,
        badgeType,
        expiresAt: expiresAt || null,
      })
      .returning();

    return badge;
  }

  async revokeBadge(userId: string, badgeType: BadgeType): Promise<void> {
    await db
      .update(userBadges)
      .set({ isActive: false })
      .where(and(eq(userBadges.userId, userId), eq(userBadges.badgeType, badgeType)));
  }

  async hasBadge(userId: string, badgeType: BadgeType): Promise<boolean> {
    const [badge] = await db
      .select()
      .from(userBadges)
      .where(
        and(
          eq(userBadges.userId, userId),
          eq(userBadges.badgeType, badgeType),
          eq(userBadges.isActive, true)
        )
      )
      .limit(1);

    return !!badge;
  }

  async recalculateSellerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }> {
    const [user] = await db
      .select({
        totalSales: users.totalSales,
        lifetimeSalesValue: users.lifetimeSalesValue,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return { tier: "none" };
    }

    const totalSales = user.totalSales || 0;
    const lifetimeValue = parseFloat(user.lifetimeSalesValue || "0");

    let newTier = "none";
    let badgeType: BadgeType | undefined;

    if (totalSales >= SELLER_TIER_THRESHOLDS.gold.sales || lifetimeValue >= SELLER_TIER_THRESHOLDS.gold.value) {
      newTier = "gold";
      badgeType = "trusted_seller_gold";
    } else if (totalSales >= SELLER_TIER_THRESHOLDS.silver.sales || lifetimeValue >= SELLER_TIER_THRESHOLDS.silver.value) {
      newTier = "silver";
      badgeType = "trusted_seller_silver";
    } else if (totalSales >= SELLER_TIER_THRESHOLDS.bronze.sales || lifetimeValue >= SELLER_TIER_THRESHOLDS.bronze.value) {
      newTier = "bronze";
      badgeType = "trusted_seller_bronze";
    }

    await db
      .update(users)
      .set({ sellerTier: newTier })
      .where(eq(users.id, userId));

    if (badgeType) {
      await this.revokeAllSellerTierBadges(userId);
      await this.awardBadge(userId, badgeType);
    }

    return { tier: newTier, badgeAwarded: badgeType };
  }

  async recalculateBuyerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }> {
    const [user] = await db
      .select({
        completedOrdersCount: users.completedOrdersCount,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return { tier: "none" };
    }

    const completedOrders = user.completedOrdersCount || 0;

    let newTier = "none";
    let badgeType: BadgeType | undefined;

    if (completedOrders >= BUYER_TIER_THRESHOLDS.gold) {
      newTier = "gold";
      badgeType = "trusted_buyer_gold";
    } else if (completedOrders >= BUYER_TIER_THRESHOLDS.silver) {
      newTier = "silver";
      badgeType = "trusted_buyer_silver";
    } else if (completedOrders >= BUYER_TIER_THRESHOLDS.bronze) {
      newTier = "bronze";
      badgeType = "trusted_buyer_bronze";
    }

    await db
      .update(users)
      .set({ buyerTier: newTier })
      .where(eq(users.id, userId));

    if (badgeType) {
      await this.revokeAllBuyerTierBadges(userId);
      await this.awardBadge(userId, badgeType);
    }

    return { tier: newTier, badgeAwarded: badgeType };
  }

  private async revokeAllSellerTierBadges(userId: string): Promise<void> {
    const sellerBadges: BadgeType[] = ["trusted_seller_bronze", "trusted_seller_silver", "trusted_seller_gold"];
    for (const badge of sellerBadges) {
      await this.revokeBadge(userId, badge);
    }
  }

  private async revokeAllBuyerTierBadges(userId: string): Promise<void> {
    const buyerBadges: BadgeType[] = ["trusted_buyer_bronze", "trusted_buyer_silver", "trusted_buyer_gold"];
    for (const badge of buyerBadges) {
      await this.revokeBadge(userId, badge);
    }
  }

  async submitProductAuthentication(
    productId: string,
    requesterId: string,
    data?: SubmitProductAuthentication
  ): Promise<ProductAuthentication> {
    const existing = await db
      .select()
      .from(productAuthentications)
      .where(eq(productAuthentications.productId, productId))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(productAuthentications)
        .set({
          status: "pending",
          verificationMethod: data?.verificationMethod || null,
          verificationNotes: data?.verificationNotes || null,
          verifiedAt: null,
          verifierId: null,
          updatedAt: new Date(),
        })
        .where(eq(productAuthentications.productId, productId))
        .returning();
      return updated;
    }

    const [authentication] = await db
      .insert(productAuthentications)
      .values({
        productId,
        requesterId,
        verificationMethod: data?.verificationMethod || null,
        verificationNotes: data?.verificationNotes || null,
      })
      .returning();

    return authentication;
  }

  async getProductAuthentication(productId: string): Promise<ProductAuthentication | undefined> {
    const [authentication] = await db
      .select()
      .from(productAuthentications)
      .where(eq(productAuthentications.productId, productId))
      .limit(1);

    return authentication;
  }

  async getProductAuthenticationById(
    id: string
  ): Promise<(ProductAuthentication & { product: Product; requester: User }) | undefined> {
    const [result] = await db
      .select()
      .from(productAuthentications)
      .innerJoin(products, eq(productAuthentications.productId, products.id))
      .innerJoin(users, eq(productAuthentications.requesterId, users.id))
      .where(eq(productAuthentications.id, id))
      .limit(1);

    if (!result) return undefined;

    return {
      ...result.product_authentications,
      product: result.products,
      requester: result.users,
    };
  }

  async getPendingProductAuthentications(): Promise<
    (ProductAuthentication & { product: Product; requester: User })[]
  > {
    const results = await db
      .select()
      .from(productAuthentications)
      .innerJoin(products, eq(productAuthentications.productId, products.id))
      .innerJoin(users, eq(productAuthentications.requesterId, users.id))
      .where(eq(productAuthentications.status, "pending"))
      .orderBy(desc(productAuthentications.createdAt));

    return results.map((r) => ({
      ...r.product_authentications,
      product: r.products,
      requester: r.users,
    }));
  }

  async updateProductAuthentication(
    id: string,
    status: "pending" | "verified" | "rejected",
    verifierId: string,
    notes?: string
  ): Promise<ProductAuthentication> {
    const [authentication] = await db
      .update(productAuthentications)
      .set({
        status,
        verifierId,
        verificationNotes: notes || null,
        verifiedAt: status !== "pending" ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(productAuthentications.id, id))
      .returning();

    if (authentication && status === "verified") {
      const sellerId = await this.getProductSellerId(authentication.productId);
      if (sellerId) {
        await this.awardBadge(sellerId, "authenticated_seller");
      }
    }

    return authentication;
  }

  private async getProductSellerId(productId: string): Promise<string | undefined> {
    const [product] = await db
      .select({ sellerId: products.sellerId })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    return product?.sellerId;
  }

  async incrementUserSalesStats(userId: string, saleAmount: string): Promise<void> {
    await db
      .update(users)
      .set({
        totalSales: sql`COALESCE(${users.totalSales}, 0) + 1`,
        lifetimeSalesValue: sql`COALESCE(${users.lifetimeSalesValue}, 0) + ${parseFloat(saleAmount)}`,
      })
      .where(eq(users.id, userId));

    await this.recalculateSellerTier(userId);
  }

  async incrementUserPurchaseCount(userId: string): Promise<void> {
    await db
      .update(users)
      .set({
        completedOrdersCount: sql`COALESCE(${users.completedOrdersCount}, 0) + 1`,
      })
      .where(eq(users.id, userId));

    await this.recalculateBuyerTier(userId);
  }
}
