import { db } from "../../db";
import {
  reviews,
  watchlist,
  savedSearches,
  trendingSearches,
  reports,
  hostels,
  events,
  disputes,
  supportTickets,
  ticketReplies,
  loginStreaks,
  sellerAnalytics,
  rewardPoints,
  rewardTransactions,
  billPayments,
  cartItems,
  passwordResetTokens,
  users,
  products,
  campusPickupPoints,
  type Review,
  type InsertReview,
  type Watchlist,
  type SavedSearch,
  type InsertSavedSearch,
  type TrendingSearch,
  type Report,
  type Hostel,
  type InsertHostel,
  type Event,
  type InsertEvent,
  type Dispute,
  type InsertDispute,
  type SupportTicket,
  type InsertSupportTicket,
  type TicketReply,
  type LoginStreak,
  type SellerAnalytics,
  type RewardPoints,
  type BillPayment,
  type CartItem,
  type Product,
  type PasswordResetToken,
  type User,
  type CampusPickupPoint,
} from "../../../shared/schema";
import { eq, and, desc, gt, like, sql } from "drizzle-orm";

export class MiscStorage {
  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async getReview(id: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async getProductReviews(productId: string): Promise<(Review & { reviewer: User })[]> {
    const results = await db
      .select()
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));
    
    return results
      .filter(r => r.reviews && r.users)
      .map(r => ({ ...r.reviews!, reviewer: r.users! }));
  }

  async addToWatchlist(userId: string, productId: string): Promise<Watchlist> {
    const [existing] = await db
      .select()
      .from(watchlist)
      .where(and(eq(watchlist.userId, userId), eq(watchlist.productId, productId)));
    
    if (existing) return existing;
    
    const [created] = await db.insert(watchlist).values({ userId, productId }).returning();
    return created;
  }

  async removeFromWatchlist(userId: string, productId: string): Promise<void> {
    await db
      .delete(watchlist)
      .where(and(eq(watchlist.userId, userId), eq(watchlist.productId, productId)));
  }

  async getWatchlist(userId: string): Promise<Watchlist[]> {
    return await db.select().from(watchlist).where(eq(watchlist.userId, userId)).orderBy(desc(watchlist.createdAt));
  }

  async isInWatchlist(userId: string, productId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(watchlist)
      .where(and(eq(watchlist.userId, userId), eq(watchlist.productId, productId)));
    return !!result;
  }

  async createSavedSearch(data: InsertSavedSearch): Promise<SavedSearch> {
    const [created] = await db.insert(savedSearches).values(data).returning();
    return created;
  }

  async getSavedSearches(userId: string): Promise<SavedSearch[]> {
    return await db.select().from(savedSearches).where(eq(savedSearches.userId, userId)).orderBy(desc(savedSearches.createdAt));
  }

  async createProductReport(data: { productId: string; reporterId: string; reason: string; description?: string }): Promise<Report> {
    const [report] = await db.insert(reports).values({
      targetId: data.productId,
      productId: data.productId,
      reporterId: data.reporterId,
      reportType: "product",
      reason: data.reason,
      description: data.description,
    }).returning();
    return report;
  }

  async getProductReports(productId: string): Promise<Report[]> {
    return await db.select().from(reports).where(eq(reports.productId, productId)).orderBy(desc(reports.createdAt));
  }

  async createHostel(hostelData: InsertHostel & { ownerId: string }): Promise<Hostel> {
    const [created] = await db.insert(hostels).values(hostelData).returning();
    return created;
  }

  async getHostel(id: string): Promise<(Hostel & { owner: User }) | undefined> {
    const result = await db
      .select()
      .from(hostels)
      .leftJoin(users, eq(hostels.ownerId, users.id))
      .where(eq(hostels.id, id));
    
    if (!result[0]) return undefined;
    return { ...result[0].hostels, owner: result[0].users! };
  }

  async getHostels(filters?: { location?: string; minPrice?: number; maxPrice?: number; type?: string }): Promise<Hostel[]> {
    const conditions = [eq(hostels.status, 'available')];
    
    if (filters?.location) {
      conditions.push(like(hostels.location, `%${filters.location}%`));
    }
    
    if (filters?.type) {
      conditions.push(eq(hostels.type, filters.type as any));
    }
    
    return await db
      .select()
      .from(hostels)
      .where(and(...conditions))
      .orderBy(desc(hostels.createdAt));
  }

  async getUserHostels(ownerId: string): Promise<Hostel[]> {
    return await db.select().from(hostels).where(eq(hostels.ownerId, ownerId)).orderBy(desc(hostels.createdAt));
  }

  async updateHostel(id: string, data: Partial<Hostel>): Promise<Hostel> {
    const [updated] = await db
      .update(hostels)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(hostels.id, id))
      .returning();
    return updated;
  }

  async deleteHostel(id: string): Promise<void> {
    await db.delete(hostels).where(eq(hostels.id, id));
  }

  async createEvent(eventData: InsertEvent & { organizerId: string }): Promise<Event> {
    const [created] = await db.insert(events).values(eventData).returning();
    return created;
  }

  async getEvent(id: string): Promise<(Event & { organizer: User }) | undefined> {
    const result = await db
      .select()
      .from(events)
      .leftJoin(users, eq(events.organizerId, users.id))
      .where(eq(events.id, id));
    
    if (!result[0]) return undefined;
    return { ...result[0].events, organizer: result[0].users! };
  }

  async getUpcomingEvents(): Promise<Event[]> {
    const now = new Date();
    return await db
      .select()
      .from(events)
      .where(and(eq(events.status, 'upcoming'), gt(events.startDate, now)))
      .orderBy(events.startDate);
  }

  async getUserEvents(organizerId: string): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.organizerId, organizerId)).orderBy(desc(events.createdAt));
  }

  async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
    const [updated] = await db
      .update(events)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updated;
  }

  async registerForEvent(eventId: string, userId: string): Promise<{ eventId: string; userId: string }> {
    await db
      .update(events)
      .set({ currentAttendees: sql`${events.currentAttendees} + 1` })
      .where(eq(events.id, eventId));
    
    return { eventId, userId };
  }

  async createDispute(data: InsertDispute): Promise<Dispute> {
    const [dispute] = await db.insert(disputes).values(data).returning();
    return dispute;
  }

  async getDispute(id: string): Promise<Dispute | undefined> {
    const [dispute] = await db.select().from(disputes).where(eq(disputes.id, id));
    return dispute;
  }

  async getUserDisputes(userId: string): Promise<Dispute[]> {
    return await db
      .select()
      .from(disputes)
      .where(eq(disputes.raisedBy, userId))
      .orderBy(desc(disputes.createdAt));
  }

  async updateDispute(id: string, data: Partial<Dispute>): Promise<Dispute> {
    const [updated] = await db
      .update(disputes)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(disputes.id, id))
      .returning();
    return updated;
  }

  async createSupportTicket(data: InsertSupportTicket): Promise<SupportTicket> {
    const ticketNumber = `TKT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const [ticket] = await db.insert(supportTickets).values({ ...data, ticketNumber }).returning();
    return ticket;
  }

  async getSupportTicket(id: string): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket;
  }

  async getUserSupportTickets(userId: string): Promise<SupportTicket[]> {
    return await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, userId))
      .orderBy(desc(supportTickets.createdAt));
  }

  async updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket> {
    const [updated] = await db
      .update(supportTickets)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(supportTickets.id, id))
      .returning();
    return updated;
  }

  async createTicketReply(data: { ticketId: string; userId: string; content: string; isStaffReply?: boolean }): Promise<TicketReply> {
    const [reply] = await db.insert(ticketReplies).values(data).returning();
    return reply;
  }

  async getTicketReplies(ticketId: string): Promise<(TicketReply & { author: User })[]> {
    const results = await db
      .select()
      .from(ticketReplies)
      .leftJoin(users, eq(ticketReplies.userId, users.id))
      .where(eq(ticketReplies.ticketId, ticketId))
      .orderBy(ticketReplies.createdAt);
    
    return results.map(r => ({ ...r.ticket_replies, author: r.users! }));
  }

  async getOrCreateLoginStreak(userId: string): Promise<LoginStreak> {
    const [existing] = await db
      .select()
      .from(loginStreaks)
      .where(eq(loginStreaks.userId, userId));
    
    if (existing) return existing;
    
    const [created] = await db
      .insert(loginStreaks)
      .values({ userId })
      .returning();
    return created;
  }

  async updateLoginStreak(userId: string): Promise<LoginStreak> {
    const streak = await this.getOrCreateLoginStreak(userId);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastLogin = streak.lastLoginDate ? new Date(streak.lastLoginDate) : null;
    
    let newStreak = streak.currentStreak ?? 0;
    let longestStreak = streak.longestStreak ?? 0;
    
    if (lastLogin) {
      const lastLoginDate = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
      const daysDiff = Math.floor((today.getTime() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        newStreak += 1;
        if (newStreak > longestStreak) {
          longestStreak = newStreak;
        }
      } else if (daysDiff > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }
    
    const [updated] = await db
      .update(loginStreaks)
      .set({
        currentStreak: newStreak,
        longestStreak,
        lastLoginDate: now,
        updatedAt: now,
      })
      .where(eq(loginStreaks.id, streak.id))
      .returning();
    return updated;
  }

  async getOrCreateSellerAnalytics(sellerId: string, date?: Date): Promise<SellerAnalytics> {
    const targetDate = date || new Date();
    const dateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    
    const [existing] = await db
      .select()
      .from(sellerAnalytics)
      .where(and(
        eq(sellerAnalytics.sellerId, sellerId),
        eq(sellerAnalytics.date, dateOnly)
      ));

    if (existing) return existing;

    const [created] = await db
      .insert(sellerAnalytics)
      .values({ sellerId, date: dateOnly })
      .returning();
    return created;
  }

  async updateSellerAnalytics(sellerId: string, data: Partial<SellerAnalytics>): Promise<SellerAnalytics> {
    const analytics = await this.getOrCreateSellerAnalytics(sellerId);
    const [updated] = await db
      .update(sellerAnalytics)
      .set(data)
      .where(eq(sellerAnalytics.id, analytics.id))
      .returning();
    return updated;
  }

  async getOrCreateRewardPoints(userId: string): Promise<RewardPoints> {
    const [existing] = await db
      .select()
      .from(rewardPoints)
      .where(eq(rewardPoints.userId, userId));
    
    if (existing) return existing;
    
    const [created] = await db
      .insert(rewardPoints)
      .values({ userId })
      .returning();
    return created;
  }

  async addRewardPoints(userId: string, points: number, reason: string, metadata?: any): Promise<RewardPoints> {
    const current = await this.getOrCreateRewardPoints(userId);
    
    const [updated] = await db
      .update(rewardPoints)
      .set({
        totalPoints: (current.totalPoints || 0) + points,
        availablePoints: (current.availablePoints || 0) + points,
        updatedAt: new Date(),
      })
      .where(eq(rewardPoints.id, current.id))
      .returning();
    
    await db.insert(rewardTransactions).values({
      userId,
      type: "earned",
      points,
      description: reason,
      metadata,
    });
    
    return updated;
  }

  async createBillPayment(data: { userId: string; billType: string; amount: string; recipientNumber: string; provider: string }): Promise<BillPayment> {
    const [payment] = await db.insert(billPayments).values({
      userId: data.userId,
      serviceType: data.billType as any,
      amount: data.amount,
      accountNumber: data.recipientNumber,
      provider: data.provider,
      status: 'pending',
    }).returning();
    return payment;
  }

  async updateBillPayment(id: string, data: Partial<BillPayment>): Promise<BillPayment> {
    const [updated] = await db
      .update(billPayments)
      .set(data)
      .where(eq(billPayments.id, id))
      .returning();
    return updated;
  }

  async getUserBillPayments(userId: string): Promise<BillPayment[]> {
    return await db
      .select()
      .from(billPayments)
      .where(eq(billPayments.userId, userId))
      .orderBy(desc(billPayments.createdAt));
  }

  async getCartItems(userId: string): Promise<(CartItem & { product: Product })[]> {
    const results = await db
      .select()
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.createdAt));
    
    return results
      .filter(r => r.cart_items && r.products)
      .map(r => ({ ...r.cart_items!, product: r.products! }));
  }

  async addToCart(data: { userId: string; productId: string; quantity?: number }): Promise<CartItem> {
    const [created] = await db.insert(cartItems).values(data).returning();
    return created;
  }

  async updateCartItemQuantity(cartItemId: string, quantity: number): Promise<CartItem> {
    const [updated] = await db
      .update(cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, cartItemId))
      .returning();

    if (!updated) {
      throw new Error(`Cart item ${cartItemId} not found`);
    }

    return updated;
  }

  async removeFromCart(cartItemId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  async createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<PasswordResetToken> {
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userId, userId));

    const [created] = await db
      .insert(passwordResetTokens)
      .values({ userId, token, expiresAt })
      .returning();
    return created;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.token, token),
          eq(passwordResetTokens.isUsed, false),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      );
    return resetToken;
  }

  async markPasswordResetTokenUsed(token: string): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ isUsed: true })
      .where(eq(passwordResetTokens.token, token));
  }

  async getSellerReviews(sellerId: string): Promise<Review[]> {
    const sellerProducts = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.sellerId, sellerId));
    
    if (sellerProducts.length === 0) return [];
    
    const productIds = sellerProducts.map(p => p.id);
    
    const allReviews: Review[] = [];
    for (const productId of productIds) {
      const productReviews = await db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, productId))
        .orderBy(desc(reviews.createdAt));
      allReviews.push(...productReviews);
    }
    
    const userReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.reviewedUserId, sellerId))
      .orderBy(desc(reviews.createdAt));
    
    allReviews.push(...userReviews);
    
    const uniqueReviews = allReviews.reduce((acc, review) => {
      if (!acc.find(r => r.id === review.id)) {
        acc.push(review);
      }
      return acc;
    }, [] as Review[]);
    
    return uniqueReviews;
  }

  async getTrendingSearches(limit: number = 10): Promise<TrendingSearch[]> {
    return await db
      .select()
      .from(trendingSearches)
      .orderBy(desc(trendingSearches.searchCount))
      .limit(limit);
  }

  async incrementTrendingSearch(query: string): Promise<TrendingSearch> {
    const normalizedQuery = query.toLowerCase().trim();
    
    if (!normalizedQuery || normalizedQuery.length < 2) {
      throw new Error("Query must be at least 2 characters");
    }
    
    const [existing] = await db
      .select()
      .from(trendingSearches)
      .where(eq(trendingSearches.query, normalizedQuery));
    
    if (existing) {
      const [updated] = await db
        .update(trendingSearches)
        .set({
          searchCount: sql`${trendingSearches.searchCount} + 1`,
          lastSearched: new Date(),
        })
        .where(eq(trendingSearches.id, existing.id))
        .returning();
      return updated;
    }
    
    const [created] = await db
      .insert(trendingSearches)
      .values({
        query: normalizedQuery,
        searchCount: 1,
        lastSearched: new Date(),
      })
      .returning();
    return created;
  }

  async getActivePickupPoints(): Promise<CampusPickupPoint[]> {
    return await db
      .select()
      .from(campusPickupPoints)
      .where(eq(campusPickupPoints.isActive, true))
      .orderBy(campusPickupPoints.name);
  }

  async getPickupPoint(id: string): Promise<CampusPickupPoint | undefined> {
    const [point] = await db
      .select()
      .from(campusPickupPoints)
      .where(eq(campusPickupPoints.id, id));
    return point;
  }

  async getAllPickupPoints(): Promise<CampusPickupPoint[]> {
    return await db
      .select()
      .from(campusPickupPoints)
      .orderBy(campusPickupPoints.name);
  }
}
