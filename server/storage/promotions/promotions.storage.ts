import { eq, and, lte, gte, lt, desc, asc, sql, count } from "drizzle-orm";
import { db } from "../../db";
import {
  promoFlashSales,
  bundleDeals,
  bundleDealItems,
  groupBuys,
  groupBuyParticipants,
  emergencySales,
  seasonalGuides,
  seasonalGuideItems,
  promotedContent,
  promotionAnalytics,
  products,
  users,
  type PromoFlashSale,
  type InsertPromoFlashSale,
  type UpdatePromoFlashSale,
  type BundleDeal,
  type InsertBundleDeal,
  type UpdateBundleDeal,
  type BundleDealItem,
  type InsertBundleDealItem,
  type GroupBuy,
  type InsertGroupBuy,
  type GroupBuyParticipant,
  type InsertGroupBuyParticipant,
  type EmergencySale,
  type InsertEmergencySale,
  type UpdateEmergencySale,
  type SeasonalGuide,
  type InsertSeasonalGuide,
  type UpdateSeasonalGuide,
  type SeasonalGuideItem,
  type InsertSeasonalGuideItem,
  type PromotedContent,
  type InsertPromotedContent,
  type UpdatePromotedContent,
  type PromotionAnalytics,
  type InsertPromotionAnalytics,
  type Product,
  type User,
} from "../../../shared/schema";

function calculateTimeRemaining(endDate: Date): number {
  const now = new Date();
  const remaining = endDate.getTime() - now.getTime();
  return Math.max(0, Math.floor(remaining / 1000));
}

export const promotionsMethods = {
  async createPromoFlashSale(data: InsertPromoFlashSale): Promise<PromoFlashSale> {
    const [created] = await db.insert(promoFlashSales).values(data).returning();
    return created;
  },

  async getPromoFlashSales(filters?: { status?: string; sellerId?: string }): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number })[]> {
    let query = db
      .select()
      .from(promoFlashSales)
      .leftJoin(products, eq(promoFlashSales.productId, products.id))
      .leftJoin(users, eq(promoFlashSales.sellerId, users.id))
      .orderBy(desc(promoFlashSales.createdAt));

    const results = await query;

    return results
      .filter(r => r.promo_flash_sales && r.products && r.users)
      .filter(r => {
        if (filters?.status && r.promo_flash_sales!.status !== filters.status) return false;
        if (filters?.sellerId && r.promo_flash_sales!.sellerId !== filters.sellerId) return false;
        return true;
      })
      .map(r => ({
        ...r.promo_flash_sales!,
        product: r.products!,
        seller: r.users!,
        timeRemaining: calculateTimeRemaining(r.promo_flash_sales!.endsAt),
      }));
  },

  async getActivePromoFlashSales(): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number })[]> {
    const now = new Date();
    const results = await db
      .select()
      .from(promoFlashSales)
      .leftJoin(products, eq(promoFlashSales.productId, products.id))
      .leftJoin(users, eq(promoFlashSales.sellerId, users.id))
      .where(
        and(
          eq(promoFlashSales.status, "active"),
          lte(promoFlashSales.startsAt, now),
          gte(promoFlashSales.endsAt, now)
        )
      )
      .orderBy(promoFlashSales.endsAt);

    return results
      .filter(r => r.promo_flash_sales && r.products && r.users)
      .map(r => ({
        ...r.promo_flash_sales!,
        product: r.products!,
        seller: r.users!,
        timeRemaining: calculateTimeRemaining(r.promo_flash_sales!.endsAt),
      }));
  },

  async getPromoFlashSale(id: string): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number }) | undefined> {
    const results = await db
      .select()
      .from(promoFlashSales)
      .leftJoin(products, eq(promoFlashSales.productId, products.id))
      .leftJoin(users, eq(promoFlashSales.sellerId, users.id))
      .where(eq(promoFlashSales.id, id))
      .limit(1);

    if (results.length === 0 || !results[0].promo_flash_sales || !results[0].products || !results[0].users) {
      return undefined;
    }

    return {
      ...results[0].promo_flash_sales,
      product: results[0].products,
      seller: results[0].users,
      timeRemaining: calculateTimeRemaining(results[0].promo_flash_sales.endsAt),
    };
  },

  async updatePromoFlashSale(id: string, data: UpdatePromoFlashSale): Promise<PromoFlashSale | undefined> {
    const [updated] = await db
      .update(promoFlashSales)
      .set(data)
      .where(eq(promoFlashSales.id, id))
      .returning();
    return updated;
  },

  async cancelPromoFlashSale(id: string): Promise<PromoFlashSale | undefined> {
    const [cancelled] = await db
      .update(promoFlashSales)
      .set({ status: "cancelled" })
      .where(eq(promoFlashSales.id, id))
      .returning();
    return cancelled;
  },

  async processPromoFlashSalePurchase(flashSaleId: string, quantity: number): Promise<PromoFlashSale | undefined> {
    const flashSale = await db
      .select()
      .from(promoFlashSales)
      .where(eq(promoFlashSales.id, flashSaleId))
      .limit(1);

    if (flashSale.length === 0) return undefined;

    const current = flashSale[0];
    if (current.quantitySold + quantity > current.quantity) {
      return undefined;
    }

    const [updated] = await db
      .update(promoFlashSales)
      .set({ quantitySold: current.quantitySold + quantity })
      .where(eq(promoFlashSales.id, flashSaleId))
      .returning();

    return updated;
  },

  async updateExpiredPromoFlashSales(): Promise<void> {
    const now = new Date();
    await db
      .update(promoFlashSales)
      .set({ status: "ended" })
      .where(
        and(
          eq(promoFlashSales.status, "active"),
          lt(promoFlashSales.endsAt, now)
        )
      );

    await db
      .update(promoFlashSales)
      .set({ status: "active" })
      .where(
        and(
          eq(promoFlashSales.status, "scheduled"),
          lte(promoFlashSales.startsAt, now),
          gte(promoFlashSales.endsAt, now)
        )
      );
  },

  async createBundleDeal(data: InsertBundleDeal): Promise<BundleDeal> {
    const [created] = await db.insert(bundleDeals).values(data).returning();
    return created;
  },

  async getBundleDeals(filters?: { status?: string }): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[]; seller: User })[]> {
    const bundlesResult = await db
      .select()
      .from(bundleDeals)
      .leftJoin(users, eq(bundleDeals.sellerId, users.id))
      .orderBy(desc(bundleDeals.createdAt));

    const bundlesWithItems = await Promise.all(
      bundlesResult
        .filter(r => r.bundle_deals && r.users)
        .filter(r => !filters?.status || r.bundle_deals!.status === filters.status)
        .map(async (r) => {
          const itemsResult = await db
            .select()
            .from(bundleDealItems)
            .leftJoin(products, eq(bundleDealItems.productId, products.id))
            .where(eq(bundleDealItems.bundleId, r.bundle_deals!.id));

          return {
            ...r.bundle_deals!,
            seller: r.users!,
            items: itemsResult
              .filter(i => i.bundle_deal_items && i.products)
              .map(i => ({
                ...i.bundle_deal_items!,
                product: i.products!,
              })),
          };
        })
    );

    return bundlesWithItems;
  },

  async getSellerBundleDeals(sellerId: string): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[] })[]> {
    const bundlesResult = await db
      .select()
      .from(bundleDeals)
      .where(eq(bundleDeals.sellerId, sellerId))
      .orderBy(desc(bundleDeals.createdAt));

    const bundlesWithItems = await Promise.all(
      bundlesResult.map(async (bundle) => {
        const itemsResult = await db
          .select()
          .from(bundleDealItems)
          .leftJoin(products, eq(bundleDealItems.productId, products.id))
          .where(eq(bundleDealItems.bundleId, bundle.id));

        return {
          ...bundle,
          items: itemsResult
            .filter(i => i.bundle_deal_items && i.products)
            .map(i => ({
              ...i.bundle_deal_items!,
              product: i.products!,
            })),
        };
      })
    );

    return bundlesWithItems;
  },

  async getBundleDeal(id: string): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[]; seller: User }) | undefined> {
    const bundleResult = await db
      .select()
      .from(bundleDeals)
      .leftJoin(users, eq(bundleDeals.sellerId, users.id))
      .where(eq(bundleDeals.id, id))
      .limit(1);

    if (bundleResult.length === 0 || !bundleResult[0].bundle_deals || !bundleResult[0].users) {
      return undefined;
    }

    const itemsResult = await db
      .select()
      .from(bundleDealItems)
      .leftJoin(products, eq(bundleDealItems.productId, products.id))
      .where(eq(bundleDealItems.bundleId, id));

    return {
      ...bundleResult[0].bundle_deals,
      seller: bundleResult[0].users,
      items: itemsResult
        .filter(i => i.bundle_deal_items && i.products)
        .map(i => ({
          ...i.bundle_deal_items!,
          product: i.products!,
        })),
    };
  },

  async updateBundleDeal(id: string, data: UpdateBundleDeal): Promise<BundleDeal | undefined> {
    const [updated] = await db
      .update(bundleDeals)
      .set(data)
      .where(eq(bundleDeals.id, id))
      .returning();
    return updated;
  },

  async addBundleItem(data: InsertBundleDealItem): Promise<BundleDealItem> {
    const [created] = await db.insert(bundleDealItems).values(data).returning();
    return created;
  },

  async removeBundleItem(itemId: string): Promise<void> {
    await db.delete(bundleDealItems).where(eq(bundleDealItems.id, itemId));
  },

  async purchaseBundle(bundleId: string, userId: string): Promise<BundleDeal | undefined> {
    const bundle = await db
      .select()
      .from(bundleDeals)
      .where(eq(bundleDeals.id, bundleId))
      .limit(1);

    if (bundle.length === 0) return undefined;

    const current = bundle[0];
    if (current.maxRedemptions && current.currentRedemptions >= current.maxRedemptions) {
      return undefined;
    }

    const [updated] = await db
      .update(bundleDeals)
      .set({ currentRedemptions: current.currentRedemptions + 1 })
      .where(eq(bundleDeals.id, bundleId))
      .returning();

    return updated;
  },

  async updateExpiredBundleDeals(): Promise<void> {
    const now = new Date();
    await db
      .update(bundleDeals)
      .set({ status: "expired" })
      .where(
        and(
          eq(bundleDeals.status, "active"),
          lt(bundleDeals.validUntil, now)
        )
      );
  },

  async createGroupBuy(data: InsertGroupBuy): Promise<GroupBuy> {
    const [created] = await db.insert(groupBuys).values(data).returning();
    return created;
  },

  async getGroupBuys(filters?: { status?: string; sellerId?: string }): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number })[]> {
    const groupBuysResult = await db
      .select()
      .from(groupBuys)
      .leftJoin(products, eq(groupBuys.productId, products.id))
      .leftJoin(users, eq(groupBuys.sellerId, users.id))
      .orderBy(desc(groupBuys.createdAt));

    const groupBuysWithParticipants = await Promise.all(
      groupBuysResult
        .filter(r => r.group_buys && r.products && r.users)
        .filter(r => {
          if (filters?.status && r.group_buys!.status !== filters.status) return false;
          if (filters?.sellerId && r.group_buys!.sellerId !== filters.sellerId) return false;
          return true;
        })
        .map(async (r) => {
          const participantsResult = await db
            .select()
            .from(groupBuyParticipants)
            .leftJoin(users, eq(groupBuyParticipants.userId, users.id))
            .where(eq(groupBuyParticipants.groupBuyId, r.group_buys!.id));

          return {
            ...r.group_buys!,
            product: r.products!,
            seller: r.users!,
            participants: participantsResult
              .filter(p => p.group_buy_participants && p.users)
              .map(p => ({
                ...p.group_buy_participants!,
                user: p.users!,
              })),
            timeRemaining: calculateTimeRemaining(r.group_buys!.endsAt),
          };
        })
    );

    return groupBuysWithParticipants;
  },

  async getActiveGroupBuys(): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number })[]> {
    const now = new Date();
    const groupBuysResult = await db
      .select()
      .from(groupBuys)
      .leftJoin(products, eq(groupBuys.productId, products.id))
      .leftJoin(users, eq(groupBuys.sellerId, users.id))
      .where(
        and(
          eq(groupBuys.status, "open"),
          gte(groupBuys.endsAt, now)
        )
      )
      .orderBy(groupBuys.endsAt);

    const groupBuysWithParticipants = await Promise.all(
      groupBuysResult
        .filter(r => r.group_buys && r.products && r.users)
        .map(async (r) => {
          const participantsResult = await db
            .select()
            .from(groupBuyParticipants)
            .leftJoin(users, eq(groupBuyParticipants.userId, users.id))
            .where(eq(groupBuyParticipants.groupBuyId, r.group_buys!.id));

          return {
            ...r.group_buys!,
            product: r.products!,
            seller: r.users!,
            participants: participantsResult
              .filter(p => p.group_buy_participants && p.users)
              .map(p => ({
                ...p.group_buy_participants!,
                user: p.users!,
              })),
            timeRemaining: calculateTimeRemaining(r.group_buys!.endsAt),
          };
        })
    );

    return groupBuysWithParticipants;
  },

  async getGroupBuy(id: string): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number }) | undefined> {
    const groupBuyResult = await db
      .select()
      .from(groupBuys)
      .leftJoin(products, eq(groupBuys.productId, products.id))
      .leftJoin(users, eq(groupBuys.sellerId, users.id))
      .where(eq(groupBuys.id, id))
      .limit(1);

    if (groupBuyResult.length === 0 || !groupBuyResult[0].group_buys || !groupBuyResult[0].products || !groupBuyResult[0].users) {
      return undefined;
    }

    const participantsResult = await db
      .select()
      .from(groupBuyParticipants)
      .leftJoin(users, eq(groupBuyParticipants.userId, users.id))
      .where(eq(groupBuyParticipants.groupBuyId, id));

    return {
      ...groupBuyResult[0].group_buys,
      product: groupBuyResult[0].products,
      seller: groupBuyResult[0].users,
      participants: participantsResult
        .filter(p => p.group_buy_participants && p.users)
        .map(p => ({
          ...p.group_buy_participants!,
          user: p.users!,
        })),
      timeRemaining: calculateTimeRemaining(groupBuyResult[0].group_buys.endsAt),
    };
  },

  async joinGroupBuy(groupBuyId: string, userId: string, quantity: number): Promise<GroupBuyParticipant> {
    const existing = await db
      .select()
      .from(groupBuyParticipants)
      .where(
        and(
          eq(groupBuyParticipants.groupBuyId, groupBuyId),
          eq(groupBuyParticipants.userId, userId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(groupBuyParticipants)
        .set({ quantity: existing[0].quantity + quantity })
        .where(eq(groupBuyParticipants.id, existing[0].id))
        .returning();

      await db
        .update(groupBuys)
        .set({ currentQuantity: sql`${groupBuys.currentQuantity} + ${quantity}` })
        .where(eq(groupBuys.id, groupBuyId));

      const groupBuy = await db.select().from(groupBuys).where(eq(groupBuys.id, groupBuyId)).limit(1);
      if (groupBuy.length > 0 && groupBuy[0].currentQuantity >= groupBuy[0].targetQuantity) {
        await db.update(groupBuys).set({ status: "reached" }).where(eq(groupBuys.id, groupBuyId));
      }

      return updated;
    }

    const [created] = await db
      .insert(groupBuyParticipants)
      .values({ groupBuyId, userId, quantity })
      .returning();

    await db
      .update(groupBuys)
      .set({ currentQuantity: sql`${groupBuys.currentQuantity} + ${quantity}` })
      .where(eq(groupBuys.id, groupBuyId));

    const groupBuy = await db.select().from(groupBuys).where(eq(groupBuys.id, groupBuyId)).limit(1);
    if (groupBuy.length > 0 && groupBuy[0].currentQuantity >= groupBuy[0].targetQuantity) {
      await db.update(groupBuys).set({ status: "reached" }).where(eq(groupBuys.id, groupBuyId));
    }

    return created;
  },

  async leaveGroupBuy(groupBuyId: string, userId: string): Promise<void> {
    const participant = await db
      .select()
      .from(groupBuyParticipants)
      .where(
        and(
          eq(groupBuyParticipants.groupBuyId, groupBuyId),
          eq(groupBuyParticipants.userId, userId)
        )
      )
      .limit(1);

    if (participant.length === 0) return;

    await db
      .update(groupBuys)
      .set({ currentQuantity: sql`${groupBuys.currentQuantity} - ${participant[0].quantity}` })
      .where(eq(groupBuys.id, groupBuyId));

    await db
      .delete(groupBuyParticipants)
      .where(eq(groupBuyParticipants.id, participant[0].id));

    const groupBuy = await db.select().from(groupBuys).where(eq(groupBuys.id, groupBuyId)).limit(1);
    if (groupBuy.length > 0 && groupBuy[0].status === "reached" && groupBuy[0].currentQuantity < groupBuy[0].targetQuantity) {
      await db.update(groupBuys).set({ status: "open" }).where(eq(groupBuys.id, groupBuyId));
    }
  },

  async closeGroupBuy(groupBuyId: string): Promise<GroupBuy | undefined> {
    const [closed] = await db
      .update(groupBuys)
      .set({ status: "closed" })
      .where(eq(groupBuys.id, groupBuyId))
      .returning();
    return closed;
  },

  async updateExpiredGroupBuys(): Promise<void> {
    const now = new Date();
    await db
      .update(groupBuys)
      .set({ status: "closed" })
      .where(
        and(
          eq(groupBuys.status, "open"),
          lt(groupBuys.endsAt, now)
        )
      );
  },

  async createEmergencySale(data: InsertEmergencySale): Promise<EmergencySale> {
    const [created] = await db.insert(emergencySales).values(data).returning();
    return created;
  },

  async getEmergencySales(filters?: { status?: string; urgencyLevel?: string; reason?: string }): Promise<(EmergencySale & { product: Product; seller: User })[]> {
    const results = await db
      .select()
      .from(emergencySales)
      .leftJoin(products, eq(emergencySales.productId, products.id))
      .leftJoin(users, eq(emergencySales.sellerId, users.id))
      .orderBy(desc(emergencySales.createdAt));

    return results
      .filter(r => r.emergency_sales && r.products && r.users)
      .filter(r => {
        if (filters?.status && r.emergency_sales!.status !== filters.status) return false;
        if (filters?.urgencyLevel && r.emergency_sales!.urgencyLevel !== filters.urgencyLevel) return false;
        if (filters?.reason && r.emergency_sales!.reason !== filters.reason) return false;
        return true;
      })
      .map(r => ({
        ...r.emergency_sales!,
        product: r.products!,
        seller: r.users!,
      }));
  },

  async getActiveEmergencySales(): Promise<(EmergencySale & { product: Product; seller: User })[]> {
    const now = new Date();
    const results = await db
      .select()
      .from(emergencySales)
      .leftJoin(products, eq(emergencySales.productId, products.id))
      .leftJoin(users, eq(emergencySales.sellerId, users.id))
      .where(
        and(
          eq(emergencySales.status, "active"),
          gte(emergencySales.expiresAt, now)
        )
      )
      .orderBy(desc(emergencySales.urgencyLevel), emergencySales.expiresAt);

    return results
      .filter(r => r.emergency_sales && r.products && r.users)
      .map(r => ({
        ...r.emergency_sales!,
        product: r.products!,
        seller: r.users!,
      }));
  },

  async getEmergencySale(id: string): Promise<(EmergencySale & { product: Product; seller: User }) | undefined> {
    const results = await db
      .select()
      .from(emergencySales)
      .leftJoin(products, eq(emergencySales.productId, products.id))
      .leftJoin(users, eq(emergencySales.sellerId, users.id))
      .where(eq(emergencySales.id, id))
      .limit(1);

    if (results.length === 0 || !results[0].emergency_sales || !results[0].products || !results[0].users) {
      return undefined;
    }

    return {
      ...results[0].emergency_sales,
      product: results[0].products,
      seller: results[0].users,
    };
  },

  async updateEmergencySale(id: string, data: UpdateEmergencySale): Promise<EmergencySale | undefined> {
    const [updated] = await db
      .update(emergencySales)
      .set(data)
      .where(eq(emergencySales.id, id))
      .returning();
    return updated;
  },

  async markEmergencySold(id: string): Promise<EmergencySale | undefined> {
    const [updated] = await db
      .update(emergencySales)
      .set({ status: "sold" })
      .where(eq(emergencySales.id, id))
      .returning();
    return updated;
  },

  async updateExpiredEmergencySales(): Promise<void> {
    const now = new Date();
    await db
      .update(emergencySales)
      .set({ status: "expired" })
      .where(
        and(
          eq(emergencySales.status, "active"),
          lt(emergencySales.expiresAt, now)
        )
      );
  },

  async createSeasonalGuide(data: InsertSeasonalGuide): Promise<SeasonalGuide> {
    const [created] = await db.insert(seasonalGuides).values(data).returning();
    return created;
  },

  async getSeasonalGuides(includeInactive?: boolean): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] })[]> {
    let query = db
      .select()
      .from(seasonalGuides)
      .orderBy(asc(seasonalGuides.sortOrder), desc(seasonalGuides.createdAt));

    const guidesResult = await query;

    const guidesFiltered = includeInactive 
      ? guidesResult 
      : guidesResult.filter(g => g.isActive);

    const guidesWithItems = await Promise.all(
      guidesFiltered.map(async (guide) => {
        const itemsResult = await db
          .select()
          .from(seasonalGuideItems)
          .leftJoin(products, eq(seasonalGuideItems.productId, products.id))
          .where(eq(seasonalGuideItems.guideId, guide.id))
          .orderBy(asc(seasonalGuideItems.sortOrder));

        return {
          ...guide,
          items: itemsResult.map(i => ({
            ...i.seasonal_guide_items,
            product: i.products || undefined,
          })),
        };
      })
    );

    return guidesWithItems;
  },

  async getActiveSeasonalGuides(): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] })[]> {
    return this.getSeasonalGuides(false);
  },

  async getSeasonalGuide(id: string): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] }) | undefined> {
    const guideResult = await db
      .select()
      .from(seasonalGuides)
      .where(eq(seasonalGuides.id, id))
      .limit(1);

    if (guideResult.length === 0) {
      return undefined;
    }

    const itemsResult = await db
      .select()
      .from(seasonalGuideItems)
      .leftJoin(products, eq(seasonalGuideItems.productId, products.id))
      .where(eq(seasonalGuideItems.guideId, id))
      .orderBy(asc(seasonalGuideItems.sortOrder));

    return {
      ...guideResult[0],
      items: itemsResult.map(i => ({
        ...i.seasonal_guide_items,
        product: i.products || undefined,
      })),
    };
  },

  async updateSeasonalGuide(id: string, data: UpdateSeasonalGuide): Promise<SeasonalGuide | undefined> {
    const [updated] = await db
      .update(seasonalGuides)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(seasonalGuides.id, id))
      .returning();
    return updated;
  },

  async addSeasonalGuideItem(data: InsertSeasonalGuideItem): Promise<SeasonalGuideItem> {
    const [created] = await db.insert(seasonalGuideItems).values(data).returning();
    return created;
  },

  async removeSeasonalGuideItem(itemId: string): Promise<void> {
    await db.delete(seasonalGuideItems).where(eq(seasonalGuideItems.id, itemId));
  },

  // ==================== PROMOTED CONTENT METHODS ====================

  async getPromotedContent(filters?: { 
    status?: string; 
    contentType?: string; 
    promotionType?: string;
    promotedBy?: string;
  }): Promise<(PromotedContent & { promoter: User })[]> {
    const results = await db
      .select()
      .from(promotedContent)
      .leftJoin(users, eq(promotedContent.promotedBy, users.id))
      .orderBy(desc(promotedContent.createdAt));

    return results
      .filter(r => r.promoted_content && r.users)
      .filter(r => {
        if (filters?.status && r.promoted_content!.status !== filters.status) return false;
        if (filters?.contentType && r.promoted_content!.contentType !== filters.contentType) return false;
        if (filters?.promotionType && r.promoted_content!.promotionType !== filters.promotionType) return false;
        if (filters?.promotedBy && r.promoted_content!.promotedBy !== filters.promotedBy) return false;
        return true;
      })
      .map(r => ({
        ...r.promoted_content!,
        promoter: r.users!,
      }));
  },

  async getActivePromotedContent(contentType?: string): Promise<(PromotedContent & { promoter: User })[]> {
    const now = new Date();
    const results = await db
      .select()
      .from(promotedContent)
      .leftJoin(users, eq(promotedContent.promotedBy, users.id))
      .where(
        and(
          eq(promotedContent.status, "active"),
          lte(promotedContent.startsAt, now),
          gte(promotedContent.expiresAt, now)
        )
      )
      .orderBy(desc(promotedContent.createdAt));

    return results
      .filter(r => r.promoted_content && r.users)
      .filter(r => !contentType || r.promoted_content!.contentType === contentType)
      .map(r => ({
        ...r.promoted_content!,
        promoter: r.users!,
      }));
  },

  async getPromotedContentById(id: string): Promise<(PromotedContent & { promoter: User }) | undefined> {
    const results = await db
      .select()
      .from(promotedContent)
      .leftJoin(users, eq(promotedContent.promotedBy, users.id))
      .where(eq(promotedContent.id, id))
      .limit(1);

    if (results.length === 0 || !results[0].promoted_content || !results[0].users) {
      return undefined;
    }

    return {
      ...results[0].promoted_content,
      promoter: results[0].users,
    };
  },

  async createPromotedContent(data: InsertPromotedContent): Promise<PromotedContent> {
    const [created] = await db.insert(promotedContent).values(data).returning();
    return created;
  },

  async updatePromotedContent(id: string, data: UpdatePromotedContent): Promise<PromotedContent | undefined> {
    const [updated] = await db
      .update(promotedContent)
      .set(data)
      .where(eq(promotedContent.id, id))
      .returning();
    return updated;
  },

  async updatePromotedContentStatus(id: string, status: "pending" | "active" | "paused" | "completed" | "cancelled"): Promise<PromotedContent | undefined> {
    const [updated] = await db
      .update(promotedContent)
      .set({ status })
      .where(eq(promotedContent.id, id))
      .returning();
    return updated;
  },

  async incrementPromotionImpressions(id: string): Promise<void> {
    await db
      .update(promotedContent)
      .set({ impressions: sql`${promotedContent.impressions} + 1` })
      .where(eq(promotedContent.id, id));
  },

  async incrementPromotionClicks(id: string): Promise<void> {
    await db
      .update(promotedContent)
      .set({ clicks: sql`${promotedContent.clicks} + 1` })
      .where(eq(promotedContent.id, id));
  },

  async getPromotionAnalytics(promotionId: string): Promise<{
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    events: PromotionAnalytics[];
    ctr: number;
    conversionRate: number;
  }> {
    const events = await db
      .select()
      .from(promotionAnalytics)
      .where(eq(promotionAnalytics.promotionId, promotionId))
      .orderBy(desc(promotionAnalytics.createdAt));

    const impressions = events.filter(e => e.eventType === "impression").length;
    const clicks = events.filter(e => e.eventType === "click").length;
    const conversions = events.filter(e => e.eventType === "conversion").length;

    return {
      totalImpressions: impressions,
      totalClicks: clicks,
      totalConversions: conversions,
      events,
      ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
      conversionRate: clicks > 0 ? (conversions / clicks) * 100 : 0,
    };
  },

  async getPromotionAnalyticsSummary(promotionId: string): Promise<{
    impressions: number;
    clicks: number;
    conversions: number;
  }> {
    const impressionsResult = await db
      .select({ count: count() })
      .from(promotionAnalytics)
      .where(and(
        eq(promotionAnalytics.promotionId, promotionId),
        eq(promotionAnalytics.eventType, "impression")
      ));

    const clicksResult = await db
      .select({ count: count() })
      .from(promotionAnalytics)
      .where(and(
        eq(promotionAnalytics.promotionId, promotionId),
        eq(promotionAnalytics.eventType, "click")
      ));

    const conversionsResult = await db
      .select({ count: count() })
      .from(promotionAnalytics)
      .where(and(
        eq(promotionAnalytics.promotionId, promotionId),
        eq(promotionAnalytics.eventType, "conversion")
      ));

    return {
      impressions: impressionsResult[0]?.count ?? 0,
      clicks: clicksResult[0]?.count ?? 0,
      conversions: conversionsResult[0]?.count ?? 0,
    };
  },

  async recordPromotionEvent(data: InsertPromotionAnalytics): Promise<PromotionAnalytics> {
    const [created] = await db.insert(promotionAnalytics).values(data).returning();
    
    if (data.eventType === "impression") {
      await this.incrementPromotionImpressions(data.promotionId);
    } else if (data.eventType === "click") {
      await this.incrementPromotionClicks(data.promotionId);
    }
    
    return created;
  },

  async updateExpiredPromotions(): Promise<void> {
    const now = new Date();
    await db
      .update(promotedContent)
      .set({ status: "completed" })
      .where(
        and(
          eq(promotedContent.status, "active"),
          lt(promotedContent.expiresAt, now)
        )
      );

    await db
      .update(promotedContent)
      .set({ status: "active" })
      .where(
        and(
          eq(promotedContent.status, "pending"),
          lte(promotedContent.startsAt, now),
          gte(promotedContent.expiresAt, now)
        )
      );
  },

  async deletePromotedContent(id: string): Promise<void> {
    await db.delete(promotionAnalytics).where(eq(promotionAnalytics.promotionId, id));
    await db.delete(promotedContent).where(eq(promotedContent.id, id));
  },
};
