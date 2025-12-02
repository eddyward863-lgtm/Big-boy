import type { IStorage } from "./interface";
import { UsersStorage, EmailVerificationStorage } from "./auth";
import { ProductsStorage } from "./products/products.storage";
import { WalletStorage } from "./wallet/wallet.storage";
import { MessagesStorage } from "./messages/messages.storage";
import { VtuStorage } from "./vtu/vtu.storage";
import { GamesStorage } from "./games/games.storage";
import { SocialStorage } from "./social/social.storage";
import { StoriesStorage } from "./social/stories.storage";
import { ConfessionsStorage } from "./social/confessions.storage";
import { CommunitiesStorage } from "./social/communities.storage";
import { SecretMessagesStorage } from "./social/secret-messages.storage";
import { MiscStorage } from "./misc/misc.storage";
import { AdminStorage } from "./admin/admin.storage";
import { TokensStorage } from "./tokens/tokens.storage";
import { TrustStorage } from "./trust/trust.storage";
import { LocationStorage } from "./location/location.storage";
import { GiftCardsStorage } from "./gift-cards/gift-cards.storage";
import { db } from "../db";
import {
  users,
  socialPosts,
  socialPostViews,
  notifications,
  draftProducts,
  scheduledPosts,
  voicePosts,
  boostRequests,
  userBlocks,
  userMutes,
  userReports,
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type UpdateProduct,
  type Category,
  type InsertCategory,
  type Message,
  type InsertMessage,
  type Review,
  type InsertReport,
  type Watchlist,
  type Wallet,
  type Transaction,
  type InsertTransaction,
  type Referral,
  type WelcomeBonus,
  type SavedSearch,
  type InsertSavedSearch,
  type DraftProduct,
  type ScheduledPost,
  type InsertScheduledPost,
  type VoicePost,
  type BoostRequest,
  type InsertBoostRequest,
  type Dispute,
  type InsertDispute,
  type SupportTicket,
  type InsertSupportTicket,
  type LoginStreak,
  type SellerAnalytics,
  type Hostel,
  type InsertHostel,
  type Event,
  type InsertEvent,
  type EscrowTransaction,
  type InsertEscrowTransaction,
  type Withdrawal,
  type InsertWithdrawal,
  type Follow,
  type CartItem,
  type Game,
  type GameMatch,
  type InsertGameMatch,
  type GameScore,
  type TriviaQuestion,
  type TypingText,
  type PriceGuessProduct,
  type PasswordResetToken,
  type Announcement,
  type CreateAnnouncementInput,
  type UpdateAnnouncementInput,
  type AnnouncementRead,
  type SocialPost,
  type SocialPostLike,
  type SocialPostComment,
  type SocialPostRepost,
  type SocialPostReport,
  type PostBookmark,
  type SquadPayment,
  type InsertSquadPayment,
  type SquadTransfer,
  type InsertSquadTransfer,
  type Negotiation,
  type InsertNegotiation,
  type Order,
  type InsertOrder,
  type OrderStatusHistory,
  type InsertOrderStatusHistory,
  type UserBlock,
  type UserMute,
  type UserReport,
  type InsertUserReport,
  type VtuPlan,
  type InsertVtuPlan,
  type VtuTransaction,
  type InsertVtuTransaction,
  type VtuBeneficiary,
  type InsertVtuBeneficiary,
  type UserSettings,
  type SponsoredAd,
  type InsertSponsoredAd,
  type PlatformSetting,
  type KycVerification,
  type ScheduledVtuPurchase,
  type InsertScheduledVtuPurchase,
  type GiftData,
  type InsertGiftData,
  type BillPayment,
  type InsertBillPayment,
  type Story,
  type StoryView,
  type StoryReaction,
  type StoryReply,
  type MessageReaction,
  type ArchivedConversation,
  type DisappearingMessageSetting,
  type MessageReadReceipt,
  type GameRoom,
  type GameRoomPlayer,
  type GameChatMessage,
  type Confession,
  type ConfessionVote,
  type ConfessionComment,
  type Community,
  type CommunityMember,
  type CommunityPost,
  type CommunityPostComment,
  type CommunityPostLike,
  type SecretMessageLink,
  type SecretMessage,
  type StudyMaterial,
  type InsertStudyMaterial,
  type StudyMaterialPurchase,
  type StudyMaterialRating,
  type ResellerSite,
  type ResellerPricing,
  type ResellerTransaction,
  type ResellerCustomer,
  type ResellerWithdrawal,
  type RewardPoints,
  type RewardTransaction,
  type FlashSale,
  type InsertFlashSale,
  type UpdateFlashSale,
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
  type EmergencySale,
  type InsertEmergencySale,
  type UpdateEmergencySale,
  type SeasonalGuide,
  type InsertSeasonalGuide,
  type UpdateSeasonalGuide,
  type SeasonalGuideItem,
  type InsertSeasonalGuideItem,
  type StudentVerificationRequest,
  type SubmitStudentVerification,
  type UserBadge,
  type BadgeType,
  type ProductAuthentication,
  type SubmitProductAuthentication,
  type UserLocation,
  type InsertUserLocation,
  type InsertCampusPickupPoint,
  type UpdateCampusPickupPoint,
  type ProductLocationOverride,
  type InsertProductLocationOverride,
  type CampusPickupPoint,
} from "../../shared/schema";
import { flashSalesMethods } from "./products/flash-sales.storage";
import { promotionsMethods } from "./promotions/promotions.storage";
import { eq, and, desc, gt, lt, sql } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  private usersStorage = new UsersStorage();
  private emailVerificationStorage = new EmailVerificationStorage();
  private productsStorage = new ProductsStorage();
  private walletStorage = new WalletStorage();
  private messagesStorage = new MessagesStorage();
  private vtuStorage = new VtuStorage();
  private gamesStorage = new GamesStorage();
  private socialStorage = new SocialStorage();
  private storiesStorage = new StoriesStorage();
  private confessionsStorage = new ConfessionsStorage();
  private communitiesStorage = new CommunitiesStorage();
  private secretMessagesStorage = new SecretMessagesStorage();
  private miscStorage = new MiscStorage();
  private adminStorage = new AdminStorage();
  private tokensStorage = new TokensStorage();
  private trustStorage = new TrustStorage();
  private locationStorage = new LocationStorage();
  private giftCardsStorage = new GiftCardsStorage();

  // ==================== USER OPERATIONS ====================
  async getUser(id: string) { return this.usersStorage.getUser(id); }
  async getUserByEmail(email: string) { return this.usersStorage.getUserByEmail(email); }
  async getUserByReferralCode(referralCode: string) { return this.usersStorage.getUserByReferralCode(referralCode); }
  async updateUserProfile(id: string, data: Partial<User>) { return this.usersStorage.updateUserProfile(id, data); }
  async getAllUsers() { return this.usersStorage.getAllUsers(); }
  async verifyUser(id: string) { return this.usersStorage.verifyUser(id); }
  async banUser(id: string, reason: string) { return this.usersStorage.banUser(id, reason); }
  async getUserByUsername(username: string) { return this.usersStorage.getUserByUsername(username); }
  async searchUsers(query: string, limit?: number) { return this.usersStorage.searchUsers(query, limit); }
  async updateUsername(userId: string, username: string) { return this.usersStorage.updateUsername(userId, username); }
  async getSystemAccount(type: string) { return this.usersStorage.getSystemAccount(type); }
  async createSystemAccount(data: { email: string; username: string; firstName: string; lastName: string; type: string; bio?: string; profileImageUrl?: string }) {
    return this.usersStorage.createSystemAccount(data);
  }
  async updateNINVerification(userId: string, ninHash: string, vnin: string) { return this.usersStorage.updateNINVerification(userId, ninHash, vnin); }
  async updateSocialMedia(userId: string, data: { instagramHandle?: string; tiktokHandle?: string; facebookProfile?: string }) {
    return this.usersStorage.updateSocialMedia(userId, data);
  }
  async awardTrustBadge(userId: string) { return this.usersStorage.awardTrustBadge(userId); }
  async revokeTrustBadge(userId: string) { return this.usersStorage.revokeTrustBadge(userId); }
  async updateUserLocation(userId: string, latitude: string, longitude: string, locationName?: string) { return this.usersStorage.updateUserLocation(userId, latitude, longitude, locationName); }
  async updateUserLocationPrivacy(userId: string, privacy: 'exact' | 'area' | 'hidden') { return this.usersStorage.updateUserLocationPrivacy(userId, privacy); }
  async getUserLocation(userId: string) { return this.usersStorage.getUserLocation(userId); }
  
  async getActivePickupPoints() { return this.miscStorage.getActivePickupPoints(); }
  async getPickupPoint(id: string) { return this.locationStorage.getPickupPoint(id); }
  async getAllPickupPoints() { return this.miscStorage.getAllPickupPoints(); }
  async updateUserPassword(userId: string, hashedPassword: string) { return this.usersStorage.updateUserPassword(userId, hashedPassword); }
  async incrementProfileViews(userId: string) { return this.usersStorage.incrementProfileViews(userId); }
  async getProfileStats(userId: string) { return this.usersStorage.getProfileStats(userId); }

  async upsertUser(user: UpsertUser): Promise<User> {
    return this.usersStorage.upsertUser(user, async (userId: string) => {
      await this.getOrCreateWallet(userId);
      await this.getOrCreateLoginStreak(userId);
      const newUser = await this.getUser(userId);
      if (newUser && (newUser.role === 'seller' || newUser.role === 'both')) {
        await this.getOrCreateSellerAnalytics(userId);
      }
      const systemAccount = await this.getSystemAccount('official');
      if (systemAccount) {
        await this.followUser(userId, systemAccount.id);
      }
    });
  }

  async createUser(user: { email: string; password: string; firstName: string; lastName: string; username?: string; phoneNumber?: string; role?: "buyer" | "seller" | "both" | "admin" }): Promise<User> {
    return this.usersStorage.createUser(user, async (userId: string) => {
      await this.getOrCreateWallet(userId);
      await this.getOrCreateLoginStreak(userId);
      if (user.role === 'seller' || user.role === 'both') {
        await this.getOrCreateSellerAnalytics(userId);
      }
      const systemAccount = await this.getSystemAccount('official');
      if (systemAccount) {
        await this.followUser(userId, systemAccount.id);
      }
    });
  }

  // ==================== PRODUCT OPERATIONS ====================
  async createProduct(product: InsertProduct & { sellerId: string }) { return this.productsStorage.createProduct(product); }
  async getProduct(id: string) { return this.productsStorage.getProduct(id); }
  async getProducts(filters?: { search?: string; categoryId?: string; condition?: string; location?: string; sellerId?: string }) {
    return this.productsStorage.getProducts(filters);
  }
  async getSellerProducts(sellerId: string) { return this.productsStorage.getSellerProducts(sellerId); }
  async getSellerProductsWithAnalytics(sellerId: string) { return this.productsStorage.getSellerProductsWithAnalytics(sellerId); }
  async updateProduct(id: string, data: UpdateProduct) { return this.productsStorage.updateProduct(id, data); }
  async deleteProduct(id: string) { return this.productsStorage.deleteProduct(id); }
  async incrementProductViews(id: string) { return this.productsStorage.incrementProductViews(id); }
  async incrementProductInquiries(productId: string) { return this.productsStorage.incrementProductInquiries(productId); }
  async flagProduct(id: string, reason: string) { return this.productsStorage.flagProduct(id, reason); }
  async approveProduct(id: string) { return this.productsStorage.approveProduct(id); }
  async hasViewedProduct(productId: string, viewerId: string) { return this.productsStorage.hasViewedProduct(productId, viewerId); }
  async recordProductView(productId: string, viewerId: string) { return this.productsStorage.recordProductView(productId, viewerId); }
  async recordUniqueProductView(productId: string, viewerId: string) { return this.productsStorage.recordUniqueProductView(productId, viewerId); }
  async getCategories() { return this.productsStorage.getCategories(); }
  async createCategory(category: InsertCategory) { return this.productsStorage.createCategory(category); }

  async saveDraft(sellerId: string, data: any): Promise<DraftProduct> {
    const [draft] = await db.insert(draftProducts).values({ sellerId, data }).returning();
    return draft;
  }
  async getUserDrafts(sellerId: string): Promise<DraftProduct[]> {
    return db.select().from(draftProducts).where(eq(draftProducts.sellerId, sellerId)).orderBy(desc(draftProducts.createdAt));
  }
  async deleteDraft(id: string): Promise<void> {
    await db.delete(draftProducts).where(eq(draftProducts.id, id));
  }
  async createScheduledPost(post: InsertScheduledPost): Promise<ScheduledPost> {
    const [created] = await db.insert(scheduledPosts).values(post).returning();
    return created;
  }
  async getUserScheduledPosts(sellerId: string): Promise<ScheduledPost[]> {
    return db.select().from(scheduledPosts).where(eq(scheduledPosts.sellerId, sellerId)).orderBy(desc(scheduledPosts.scheduledFor));
  }
  async getPendingScheduledPosts(): Promise<ScheduledPost[]> {
    return db.select().from(scheduledPosts).where(and(eq(scheduledPosts.published, false), lt(scheduledPosts.scheduledFor, new Date())));
  }
  async markScheduledPostPublished(id: string, productId: string): Promise<ScheduledPost> {
    const [updated] = await db.update(scheduledPosts).set({ published: true, publishedProductId: productId }).where(eq(scheduledPosts.id, id)).returning();
    return updated;
  }
  async createVoicePost(post: any): Promise<VoicePost> {
    const [created] = await db.insert(voicePosts).values(post).returning();
    return created;
  }
  async getUserVoicePosts(userId: string): Promise<VoicePost[]> {
    return db.select().from(voicePosts).where(eq(voicePosts.sellerId, userId)).orderBy(desc(voicePosts.createdAt));
  }
  async createBoostRequest(request: InsertBoostRequest): Promise<BoostRequest> {
    const [created] = await db.insert(boostRequests).values(request).returning();
    return created;
  }
  async getUserBoostRequests(sellerId: string): Promise<BoostRequest[]> {
    return db.select().from(boostRequests).where(eq(boostRequests.sellerId, sellerId)).orderBy(desc(boostRequests.createdAt));
  }
  async getActiveBoosts(): Promise<BoostRequest[]> {
    return db.select().from(boostRequests).where(and(eq(boostRequests.status, 'active'), gt(boostRequests.expiresAt, new Date())));
  }
  async expireBoost(id: string): Promise<BoostRequest> {
    const [updated] = await db.update(boostRequests).set({ status: 'expired' }).where(eq(boostRequests.id, id)).returning();
    return updated;
  }

  async createNegotiation(negotiation: InsertNegotiation): Promise<Negotiation> { return {} as Negotiation; }
  async getNegotiation(id: string): Promise<Negotiation | undefined> { return undefined; }
  async getProductNegotiations(productId: string): Promise<Negotiation[]> { return []; }
  async getUserNegotiations(userId: string): Promise<Negotiation[]> { return []; }
  async updateNegotiationStatus(id: string, status: string, data?: Partial<Negotiation>): Promise<Negotiation> { return {} as Negotiation; }

  // ==================== WALLET & FINANCIAL OPERATIONS ====================
  async getOrCreateWallet(userId: string) { return this.walletStorage.getOrCreateWallet(userId); }
  async getWallet(userId: string) { return this.walletStorage.getWallet(userId); }
  async updateWalletBalance(userId: string, amount: string, type: 'add' | 'subtract') { return this.walletStorage.updateWalletBalance(userId, amount, type); }
  async createTransaction(transaction: InsertTransaction) { return this.walletStorage.createTransaction(transaction); }
  async updateTransaction(id: string, data: { status: string }) { return this.walletStorage.updateTransaction(id, data); }
  async getUserTransactions(walletId: string) { return this.walletStorage.getUserTransactions(walletId); }
  async getUserOrders(userId: string, role: 'buyer' | 'seller') { return this.walletStorage.getUserOrders(userId, role); }
  async createWelcomeBonus(userId: string, amount: string) { return this.walletStorage.createWelcomeBonus(userId, amount); }
  async getWelcomeBonus(userId: string) { return this.walletStorage.getWelcomeBonus(userId); }
  async createReferral(referrerId: string, referredUserId: string) { return this.walletStorage.createReferral(referrerId, referredUserId); }
  async getUserReferrals(userId: string) { return this.walletStorage.getUserReferrals(userId); }
  async markReferralPaid(referralId: string) { return this.walletStorage.markReferralPaid(referralId); }
  async markReferralPurchase(referredUserId: string, purchaseId: string) { return this.walletStorage.markReferralPurchase(referredUserId, purchaseId); }
  async createEscrowTransaction(transaction: InsertEscrowTransaction & { buyerId: string; sellerId: string }) {
    return this.walletStorage.createEscrowTransaction(transaction);
  }
  async getEscrowTransaction(id: string) { return this.walletStorage.getEscrowTransaction(id); }
  async getEscrowTransactionWithDetails(id: string) { return this.walletStorage.getEscrowTransactionWithDetails(id); }
  async getUserEscrowTransactions(userId: string) { return this.walletStorage.getUserEscrowTransactions(userId); }
  async getUserPurchases(buyerId: string) { return this.walletStorage.getUserPurchases(buyerId); }
  async getUserSales(sellerId: string) { return this.walletStorage.getUserSales(sellerId); }
  async confirmEscrowByBuyer(id: string) { return this.walletStorage.confirmEscrowByBuyer(id); }
  async confirmEscrowBySeller(id: string) { return this.walletStorage.confirmEscrowBySeller(id); }
  async releaseEscrowFunds(id: string) { return this.walletStorage.releaseEscrowFunds(id); }
  async refundEscrow(id: string) { return this.walletStorage.refundEscrow(id); }
  async addToEscrowBalance(sellerId: string, amount: string) { return this.walletStorage.addToEscrowBalance(sellerId, amount); }
  async getSellerCompletedSalesCount(sellerId: string) { return this.walletStorage.getSellerCompletedSalesCount(sellerId); }
  async lockSecurityDeposit(userId: string, amount: string) { return this.walletStorage.lockSecurityDeposit(userId, amount); }
  async createWithdrawal(withdrawal: InsertWithdrawal & { userId: string }) { return this.walletStorage.createWithdrawal(withdrawal); }
  async getUserWithdrawals(userId: string) { return this.walletStorage.getUserWithdrawals(userId); }
  async updateWithdrawal(id: string, data: Partial<Withdrawal>) { return this.walletStorage.updateWithdrawal(id, data); }
  async createOrder(order: InsertOrder) { return this.walletStorage.createOrder(order); }
  async getOrder(id: string) { return this.walletStorage.getOrder(id); }
  async getOrderByNumber(orderNumber: string) { return this.walletStorage.getOrderByNumber(orderNumber); }
  async getBuyerOrders(buyerId: string) { return this.walletStorage.getBuyerOrders(buyerId); }
  async getSellerOrders(sellerId: string) { return this.walletStorage.getSellerOrders(sellerId); }
  async updateOrderStatus(orderId: string, status: string, changedBy: string, notes?: string) {
    return this.walletStorage.updateOrderStatus(orderId, status, changedBy, notes);
  }
  async addOrderStatusHistory(history: InsertOrderStatusHistory) { return this.walletStorage.addOrderStatusHistory(history); }
  async getOrderStatusHistory(orderId: string) { return this.walletStorage.getOrderStatusHistory(orderId); }
  async createSquadPayment(payment: InsertSquadPayment): Promise<SquadPayment> { return {} as SquadPayment; }
  async getSquadPayment(id: string): Promise<SquadPayment | undefined> { return undefined; }
  async getSquadPaymentByReference(transactionReference: string): Promise<SquadPayment | undefined> { return undefined; }
  async updateSquadPaymentStatus(transactionReference: string, status: string, paidAt?: Date): Promise<SquadPayment> {
    return {} as SquadPayment;
  }
  async getUserSquadPayments(userId: string): Promise<SquadPayment[]> { return []; }
  async createSquadTransfer(transfer: InsertSquadTransfer): Promise<SquadTransfer> { return {} as SquadTransfer; }
  async getSquadTransferByReference(transactionReference: string): Promise<SquadTransfer | undefined> { return undefined; }
  async updateSquadTransferStatus(transactionReference: string, status: string, responseMessage?: string, completedAt?: Date): Promise<SquadTransfer> {
    return {} as SquadTransfer;
  }

  // ==================== MESSAGE OPERATIONS ====================
  async getMessageThread(userId1: string, userId2: string) { return this.messagesStorage.getMessageThread(userId1, userId2); }
  async getMessageThreads(userId: string) { return this.messagesStorage.getMessageThreads(userId); }
  async getTotalUnreadMessageCount(userId: string) { return this.messagesStorage.getTotalUnreadMessageCount(userId); }
  async createMessage(message: InsertMessage) { return this.messagesStorage.createMessage(message); }
  async getMessage(id: string) { return this.messagesStorage.getMessage(id); }
  async deleteMessage(id: string, userId: string) { return this.messagesStorage.deleteMessage(id, userId); }
  async markMessagesAsRead(userId: string, fromUserId: string) { return this.messagesStorage.markMessagesAsRead(userId, fromUserId); }
  async addMessageReaction(messageId: string, userId: string, reaction: string) { return this.messagesStorage.addMessageReaction(messageId, userId, reaction); }
  async removeMessageReaction(messageId: string, userId: string) { return this.messagesStorage.removeMessageReaction(messageId, userId); }
  async getMessageReactions(messageId: string) { return this.messagesStorage.getMessageReactions(messageId); }
  async archiveConversation(userId: string, otherUserId: string) { return this.messagesStorage.archiveConversation(userId, otherUserId); }
  async unarchiveConversation(userId: string, otherUserId: string) { return this.messagesStorage.unarchiveConversation(userId, otherUserId); }
  async getArchivedConversations(userId: string) { return this.messagesStorage.getArchivedConversations(userId); }
  async isConversationArchived(userId: string, otherUserId: string) { return this.messagesStorage.isConversationArchived(userId, otherUserId); }
  async setDisappearingMessages(userId: string, otherUserId: string, duration: number) {
    return this.messagesStorage.setDisappearingMessages(userId, otherUserId, duration);
  }
  async getDisappearingMessageSettings(userId: string, otherUserId: string) {
    return this.messagesStorage.getDisappearingMessageSettings(userId, otherUserId);
  }
  async createReadReceipt(messageId: string, readerId: string) { return this.messagesStorage.createReadReceipt(messageId, readerId); }
  async getReadReceipts(messageId: string) { return this.messagesStorage.getReadReceipts(messageId); }
  async createSecretMessageLink(userId: string, data: { title?: string; backgroundColor?: string; prompt?: string }): Promise<SecretMessageLink> { 
    return this.secretMessagesStorage.createSecretMessageLink(userId, data); 
  }
  async getSecretMessageLink(id: string): Promise<SecretMessageLink | undefined> { 
    return this.secretMessagesStorage.getSecretMessageLink(id); 
  }
  async getSecretMessageLinkByCode(code: string) { 
    return this.secretMessagesStorage.getSecretMessageLinkByCode(code); 
  }
  async getUserSecretMessageLinks(userId: string): Promise<SecretMessageLink[]> { 
    return this.secretMessagesStorage.getUserSecretMessageLinks(userId); 
  }
  async updateSecretMessageLink(id: string, data: Partial<SecretMessageLink>): Promise<SecretMessageLink> { 
    return this.secretMessagesStorage.updateSecretMessageLink(id, data); 
  }
  async deleteSecretMessageLink(id: string): Promise<void> { 
    return this.secretMessagesStorage.deleteSecretMessageLink(id); 
  }
  async toggleSecretMessageLink(id: string, isActive: boolean): Promise<SecretMessageLink> { 
    return this.secretMessagesStorage.toggleSecretMessageLink(id, isActive); 
  }
  async createSecretMessage(linkId: string, content: string, mood?: string, senderHint?: string): Promise<SecretMessage> { 
    return this.secretMessagesStorage.createSecretMessage(linkId, content, mood, senderHint); 
  }
  async getSecretMessagesForUser(userId: string) { 
    return this.secretMessagesStorage.getSecretMessagesForUser(userId); 
  }
  async markSecretMessageRead(id: string): Promise<SecretMessage> { 
    return this.secretMessagesStorage.markSecretMessageRead(id); 
  }
  async deleteSecretMessage(id: string): Promise<void> { 
    return this.secretMessagesStorage.deleteSecretMessage(id); 
  }
  async getUnreadSecretMessageCount(userId: string): Promise<number> { 
    return this.secretMessagesStorage.getUnreadSecretMessageCount(userId); 
  }

  // ==================== SOCIAL OPERATIONS ====================
  async getSocialPosts(options?: { authorId?: string; followingOnly?: boolean; userId?: string }) {
    return this.socialStorage.getSocialPosts(options);
  }
  async getSocialPostById(postId: string) { return this.socialStorage.getSocialPostById(postId); }
  async createSocialPost(post: { authorId: string; content: string; images?: string[]; videos?: string[] }) {
    return this.socialStorage.createSocialPost(post);
  }
  async getSocialPost(id: string) { return this.socialStorage.getSocialPost(id); }
  async likeSocialPost(postId: string, userId: string) { return this.socialStorage.likeSocialPost(postId, userId); }
  async unlikeSocialPost(postId: string, userId: string) { return this.socialStorage.unlikeSocialPost(postId, userId); }
  async isPostLiked(postId: string, userId: string) { return this.socialStorage.isPostLiked(postId, userId); }
  async getPostComments(postId: string) { return this.socialStorage.getPostComments(postId); }
  async createPostComment(comment: { postId: string; authorId: string; content: string }) { return this.socialStorage.createPostComment(comment); }
  async deleteSocialPost(postId: string) { return this.socialStorage.deleteSocialPost(postId); }
  async repostSocialPost(postId: string, userId: string, quoteContent?: string) { return this.socialStorage.repostSocialPost(postId, userId, quoteContent); }
  async unrepostSocialPost(postId: string, userId: string) { return this.socialStorage.unrepostSocialPost(postId, userId); }
  async isPostReposted(postId: string, userId: string) { return this.socialStorage.isPostReposted(postId, userId); }
  async getPostReposts(postId: string) { return this.socialStorage.getPostReposts(postId); }
  async bookmarkPost(userId: string, postId: string) { return this.socialStorage.bookmarkPost(userId, postId); }
  async unbookmarkPost(userId: string, postId: string) { return this.socialStorage.unbookmarkPost(userId, postId); }
  async isPostBookmarked(userId: string, postId: string) { return this.socialStorage.isPostBookmarked(userId, postId); }
  async getUserBookmarks(userId: string) { return this.socialStorage.getUserBookmarks(userId); }
  async getSocialPostsWithAlgorithm(options?: { userId?: string; feedType?: 'for_you' | 'following'; userLat?: number; userLng?: number; hashtag?: string }) {
    return this.socialStorage.getSocialPostsWithAlgorithm(options);
  }
  async createSocialPostReport(postId: string, reporterId: string, reason: string, description?: string) {
    return this.socialStorage.reportSocialPost(postId, reporterId, reason, description);
  }
  async getSocialPostReports(postId: string) { return this.socialStorage.getSocialPostReports(postId); }
  async getPostReportCount(postId: string) { return this.socialStorage.getPostReportCount(postId); }
  async hasUserReportedPost(postId: string, userId: string) { return this.socialStorage.hasUserReportedPost(postId, userId); }
  async hideSocialPost(postId: string) { return this.socialStorage.hideSocialPost(postId); }
  async followUser(followerId: string, followingId: string) { return this.socialStorage.followUser(followerId, followingId); }
  async unfollowUser(followerId: string, followingId: string) { return this.socialStorage.unfollowUser(followerId, followingId); }
  async getFollowers(userId: string) { return this.socialStorage.getFollowers(userId); }
  async getFollowing(userId: string) { return this.socialStorage.getFollowing(userId); }
  async getFollowerCount(userId: string) { return this.socialStorage.getFollowerCount(userId); }
  async getFollowingCount(userId: string) { return this.socialStorage.getFollowingCount(userId); }
  async isFollowing(followerId: string, followingId: string) { return this.socialStorage.isFollowing(followerId, followingId); }

  async reactToPost(postId: string, userId: string, reactionType: string) { return this.socialStorage.reactToPost(postId, userId, reactionType); }
  async getPostReaction(postId: string, userId: string) { return this.socialStorage.getPostReaction(postId, userId); }
  async createSocialPostWithPoll(post: { authorId: string; content: string; pollOptions: string[]; pollDuration: number }) {
    return this.socialStorage.createSocialPostWithPoll(post);
  }
  async voteOnPoll(postId: string, userId: string, optionId: string) { return this.socialStorage.voteOnPoll(postId, userId, optionId); }

  async updatePostEngagementScore(postId: string): Promise<void> {
    // engagementScore field doesn't exist in schema - this is a stub
  }

  async incrementPostViews(postId: string): Promise<void> {
    await db.update(socialPosts).set({ viewsCount: sql`COALESCE(${socialPosts.viewsCount}, 0) + 1` }).where(eq(socialPosts.id, postId));
  }

  async incrementPostShares(postId: string): Promise<void> {
    await db.update(socialPosts).set({ sharesCount: sql`COALESCE(${socialPosts.sharesCount}, 0) + 1` }).where(eq(socialPosts.id, postId));
  }

  async hasViewedPost(postId: string, viewerId: string): Promise<boolean> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [existing] = await db.select().from(socialPostViews).where(
      and(eq(socialPostViews.postId, postId), eq(socialPostViews.viewerId, viewerId), gt(socialPostViews.viewedAt, twentyFourHoursAgo))
    );
    return !!existing;
  }

  async recordUniquePostView(postId: string, viewerId: string): Promise<boolean> {
    const hasViewed = await this.hasViewedPost(postId, viewerId);
    if (!hasViewed) {
      await db.insert(socialPostViews).values({ postId, viewerId });
      await this.incrementPostViews(postId);
      return true;
    }
    return false;
  }

  async createSocialPostWithOptions(post: { authorId: string; content: string; images?: string[]; videos?: string[]; replyRestriction?: string; mentionedUserIds?: string[]; hashtags?: string[]; isFromSystemAccount?: boolean }): Promise<SocialPost> {
    const [created] = await db.insert(socialPosts).values({
      authorId: post.authorId,
      content: post.content,
      images: post.images || [],
      videos: post.videos || [],
      replyRestriction: post.replyRestriction || "everyone",
    } as any).returning();
    return created;
  }

  async updateSocialPost(postId: string, data: Partial<SocialPost>): Promise<SocialPost> {
    const [updated] = await db.update(socialPosts).set({ ...data, updatedAt: new Date() }).where(eq(socialPosts.id, postId)).returning();
    return updated;
  }

  async pinSocialPost(postId: string): Promise<void> {
    await db.update(socialPosts).set({ isPinned: true }).where(eq(socialPosts.id, postId));
  }

  async unpinSocialPost(postId: string): Promise<void> {
    await db.update(socialPosts).set({ isPinned: false }).where(eq(socialPosts.id, postId));
  }

  async getUserPinnedPosts(userId: string): Promise<(SocialPost & { author: User })[]> {
    const results = await db.select().from(socialPosts).leftJoin(users, eq(socialPosts.authorId, users.id))
      .where(and(eq(socialPosts.authorId, userId), eq(socialPosts.isPinned, true))).orderBy(desc(socialPosts.createdAt));
    return results.filter(r => r.social_posts && r.users).map(r => ({ ...r.social_posts!, author: r.users! }));
  }

  // ==================== USER RELATIONSHIP OPERATIONS ====================
  async blockUser(blockerId: string, blockedId: string): Promise<UserBlock> {
    const [block] = await db.insert(userBlocks).values({ blockerId, blockedId }).returning();
    return block;
  }
  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    await db.delete(userBlocks).where(and(eq(userBlocks.blockerId, blockerId), eq(userBlocks.blockedId, blockedId)));
  }
  async muteUser(muterId: string, mutedId: string): Promise<UserMute> {
    const [mute] = await db.insert(userMutes).values({ muterId, mutedId }).returning();
    return mute;
  }
  async unmuteUser(muterId: string, mutedId: string): Promise<void> {
    await db.delete(userMutes).where(and(eq(userMutes.muterId, muterId), eq(userMutes.mutedId, mutedId)));
  }
  async isUserBlocked(userId: string, targetId: string): Promise<boolean> {
    const [block] = await db.select().from(userBlocks).where(and(eq(userBlocks.blockerId, userId), eq(userBlocks.blockedId, targetId)));
    return !!block;
  }
  async isUserMuted(userId: string, targetId: string): Promise<boolean> {
    const [mute] = await db.select().from(userMutes).where(and(eq(userMutes.muterId, userId), eq(userMutes.mutedId, targetId)));
    return !!mute;
  }
  async getBlockedUsers(userId: string): Promise<(UserBlock & { blockedUser: User })[]> {
    const results = await db.select().from(userBlocks).leftJoin(users, eq(userBlocks.blockedId, users.id)).where(eq(userBlocks.blockerId, userId));
    return results.filter(r => r.user_blocks && r.users).map(r => ({ ...r.user_blocks!, blockedUser: r.users! }));
  }
  async getMutedUsers(userId: string): Promise<(UserMute & { mutedUser: User })[]> {
    const results = await db.select().from(userMutes).leftJoin(users, eq(userMutes.mutedId, users.id)).where(eq(userMutes.muterId, userId));
    return results.filter(r => r.user_mutes && r.users).map(r => ({ ...r.user_mutes!, mutedUser: r.users! }));
  }
  async createUserReport(data: InsertUserReport): Promise<UserReport> {
    const [report] = await db.insert(userReports).values(data).returning();
    return report;
  }
  async reportUser(reporterId: string, reportedId: string, reason: string, description: string): Promise<UserReport> {
    const [report] = await db.insert(userReports).values({ reporterId, reportedId, reason: reason as any, description }).returning();
    return report;
  }
  async getUserRelationship(userId: string, targetId: string): Promise<{ isBlocked: boolean; isMuted: boolean; isBlockedByTarget: boolean }> {
    const [isBlocked, isMuted, isBlockedByTarget] = await Promise.all([
      this.isUserBlocked(userId, targetId),
      this.isUserMuted(userId, targetId),
      this.isUserBlocked(targetId, userId)
    ]);
    return { isBlocked, isMuted, isBlockedByTarget };
  }

  // ==================== STORY OPERATIONS ====================
  async createStory(data: { authorId: string; type: "image" | "video" | "text"; mediaUrl?: string; textContent?: string; backgroundColor?: string; fontStyle?: string }) {
    return this.storiesStorage.createStory(data);
  }
  async getStory(id: string) { return this.storiesStorage.getStory(id); }
  async getActiveStories(userId: string) { return this.storiesStorage.getActiveStories(userId); }
  async getUserActiveStories(userId: string) { return this.storiesStorage.getUserActiveStories(userId); }
  async deleteStory(id: string) { return this.storiesStorage.deleteStory(id); }
  async viewStory(storyId: string, viewerId: string) { return this.storiesStorage.viewStory(storyId, viewerId); }
  async hasViewedStory(storyId: string, viewerId: string) { return this.storiesStorage.hasViewedStory(storyId, viewerId); }
  async getStoryViews(storyId: string) { return this.storiesStorage.getStoryViews(storyId); }
  async reactToStory(storyId: string, reactorId: string, reaction: string) { return this.storiesStorage.reactToStory(storyId, reactorId, reaction); }
  async getStoryReactions(storyId: string) { return this.storiesStorage.getStoryReactions(storyId); }
  async replyToStory(storyId: string, senderId: string, content: string) { return this.storiesStorage.replyToStory(storyId, senderId, content); }
  async getStoryReplies(storyId: string) { return this.storiesStorage.getStoryReplies(storyId); }
  async getUsersWithActiveStories(currentUserId: string) { return this.storiesStorage.getUsersWithActiveStories(currentUserId); }
  async incrementStoryViews(storyId: string) { return this.storiesStorage.incrementStoryViews(storyId); }
  async incrementStoryLikes(storyId: string) { return this.storiesStorage.incrementStoryLikes(storyId); }
  async decrementStoryLikes(storyId: string) { return this.storiesStorage.decrementStoryLikes(storyId); }

  // ==================== CONFESSION OPERATIONS ====================
  async createConfession(data: { authorId?: string; content: string; category?: string; isAnonymous?: boolean; mood?: string; hasContentWarning?: boolean }) {
    return this.confessionsStorage.createConfession(data);
  }
  async getConfession(id: string) { return this.confessionsStorage.getConfession(id); }
  async getConfessions(options?: { category?: string; status?: string; page?: number; limit?: number }) {
    return this.confessionsStorage.getConfessions(options);
  }
  async getTrendingConfessions(limit?: number) { return this.confessionsStorage.getTrendingConfessions(limit); }
  async deleteConfession(id: string) { return this.confessionsStorage.deleteConfession(id); }
  async approveConfession(id: string, moderatedBy: string) { return this.confessionsStorage.approveConfession(id, moderatedBy); }
  async rejectConfession(id: string, moderatedBy: string) { return this.confessionsStorage.rejectConfession(id, moderatedBy); }
  async flagConfession(id: string) { return this.confessionsStorage.flagConfession(id); }
  async hasViewedConfession(confessionId: string, viewerId: string) { return this.confessionsStorage.hasViewedConfession(confessionId, viewerId); }
  async recordUniqueConfessionView(confessionId: string, viewerId: string) { return this.confessionsStorage.recordUniqueConfessionView(confessionId, viewerId); }
  async incrementConfessionViews(confessionId: string) { return this.confessionsStorage.incrementConfessionViews(confessionId); }
  async voteConfession(confessionId: string, voterId: string, voteType: 'like' | 'dislike') {
    return this.confessionsStorage.voteConfession(confessionId, voterId, voteType);
  }
  async removeVote(confessionId: string, voterId: string) { return this.confessionsStorage.removeVote(confessionId, voterId); }
  async getUserVote(confessionId: string, voterId: string) { return this.confessionsStorage.getUserVote(confessionId, voterId); }
  async getConfessionComments(confessionId: string) { return this.confessionsStorage.getConfessionComments(confessionId); }
  async createConfessionComment(data: { confessionId: string; authorId?: string; content: string; isAnonymous?: boolean; parentId?: string }) {
    return this.confessionsStorage.createConfessionComment(data);
  }
  async deleteConfessionComment(id: string) { return this.confessionsStorage.deleteConfessionComment(id); }
  async createConfessionReport(data: { confessionId: string; reporterId: string; reason: string; description?: string }) {
    return this.confessionsStorage.createConfessionReport(data);
  }
  async getConfessionReports(confessionId: string) { return this.confessionsStorage.getConfessionReports(confessionId); }
  async addConfessionReaction(confessionId: string, userId: string, reactionType: string) { 
    return this.confessionsStorage.addConfessionReaction(confessionId, userId, reactionType); 
  }
  async getUserConfessionReactions(confessionId: string, userId: string) { 
    return this.confessionsStorage.getUserConfessionReactions(confessionId, userId); 
  }
  async getUserMeToo(confessionId: string, userId: string) { 
    return this.confessionsStorage.getUserMeToo(confessionId, userId); 
  }
  async toggleMeToo(confessionId: string, userId: string) { 
    return this.confessionsStorage.toggleMeToo(confessionId, userId); 
  }
  async autoApproveOldConfessions(): Promise<number> { 
    return this.confessionsStorage.autoApproveOldConfessions(); 
  }

  // ==================== COMMUNITY OPERATIONS ====================
  async createCommunity(data: { name: string; slug: string; description?: string; iconUrl?: string; coverUrl?: string; type?: "public" | "private" | "invite_only"; category?: string; rules?: string[]; ownerId: string }) {
    return this.communitiesStorage.createCommunity(data);
  }
  async getCommunity(id: string) { return this.communitiesStorage.getCommunity(id); }
  async getCommunityBySlug(slug: string) { return this.communitiesStorage.getCommunityBySlug(slug); }
  async getPublicCommunities() { return this.communitiesStorage.getPublicCommunities(); }
  async getUserJoinedCommunities(userId: string) { return this.communitiesStorage.getUserJoinedCommunities(userId); }
  async updateCommunity(id: string, data: Partial<Community>) { return this.communitiesStorage.updateCommunity(id, data); }
  async deleteCommunity(id: string) { return this.communitiesStorage.deleteCommunity(id); }
  async joinCommunity(communityId: string, userId: string) { return this.communitiesStorage.joinCommunity(communityId, userId); }
  async leaveCommunity(communityId: string, userId: string) { return this.communitiesStorage.leaveCommunity(communityId, userId); }
  async getCommunityMember(communityId: string, userId: string) { return this.communitiesStorage.getCommunityMember(communityId, userId); }
  async getCommunityMembers(communityId: string) { return this.communitiesStorage.getCommunityMembers(communityId); }
  async updateMemberRole(communityId: string, userId: string, role: "member" | "moderator" | "admin" | "owner") {
    return this.communitiesStorage.updateMemberRole(communityId, userId, role);
  }
  async banMember(communityId: string, userId: string, reason: string, until?: Date) {
    return this.communitiesStorage.banMember(communityId, userId, reason, until);
  }
  async createCommunityPost(data: { communityId: string; authorId: string; title?: string; content: string; images?: string[] }) {
    return this.communitiesStorage.createCommunityPost(data);
  }
  async getCommunityPost(id: string) { return this.communitiesStorage.getCommunityPost(id); }
  async getCommunityPosts(communityId: string) { return this.communitiesStorage.getCommunityPosts(communityId); }
  async updateCommunityPost(id: string, data: Partial<CommunityPost>) { return this.communitiesStorage.updateCommunityPost(id, data); }
  async deleteCommunityPost(id: string) { return this.communitiesStorage.deleteCommunityPost(id); }
  async pinCommunityPost(id: string, isPinned: boolean) { return this.communitiesStorage.pinCommunityPost(id, isPinned); }
  async lockPost(id: string, isLocked: boolean) { return this.communitiesStorage.lockPost(id, isLocked); }
  async likeCommunityPost(postId: string, userId: string) { return this.communitiesStorage.likeCommunityPost(postId, userId); }
  async unlikeCommunityPost(postId: string, userId: string) { return this.communitiesStorage.unlikeCommunityPost(postId, userId); }
  async hasLikedCommunityPost(postId: string, userId: string) { return this.communitiesStorage.hasLikedCommunityPost(postId, userId); }
  async createCommunityPostComment(data: { postId: string; authorId: string; content: string; parentId?: string }) {
    return this.communitiesStorage.createCommunityPostComment(data);
  }
  async getCommunityPostComments(postId: string) { return this.communitiesStorage.getCommunityPostComments(postId); }
  async deleteCommunityPostComment(id: string) { return this.communitiesStorage.deleteCommunityPostComment(id); }

  // ==================== VTU OPERATIONS ====================
  async getVtuPlans(network?: string) { return this.vtuStorage.getVtuPlans(network); }
  async getAllVtuPlans() { return this.vtuStorage.getAllVtuPlans(); }
  async getVtuPlan(id: string) { return this.vtuStorage.getVtuPlan(id); }
  async getVtuPlanByNetworkAndDataAmount(network: string, dataAmount: string) { return this.vtuStorage.getVtuPlanByNetworkAndDataAmount(network, dataAmount); }
  async createVtuPlan(data: InsertVtuPlan) { return this.vtuStorage.createVtuPlan(data); }
  async updateVtuPlan(id: string, data: Partial<VtuPlan>) { return this.vtuStorage.updateVtuPlan(id, data); }
  async upsertVtuPlan(plan: InsertVtuPlan) { return this.vtuStorage.upsertVtuPlan(plan); }
  async deactivateAllVtuPlans() { return this.vtuStorage.deactivateAllVtuPlans(); }
  async createVtuTransaction(data: InsertVtuTransaction) { return this.vtuStorage.createVtuTransaction(data); }
  async updateVtuTransaction(id: string, data: Partial<VtuTransaction>) { return this.vtuStorage.updateVtuTransaction(id, data); }
  async getUserVtuTransactions(userId: string, filters?: { status?: string; network?: string; startDate?: Date; endDate?: Date }) {
    return this.vtuStorage.getUserVtuTransactions(userId, filters);
  }
  async getUserBeneficiaries(userId: string) { return this.vtuStorage.getUserBeneficiaries(userId); }
  async getBeneficiary(id: string) { return this.vtuStorage.getBeneficiary(id); }
  async createBeneficiary(data: InsertVtuBeneficiary) { return this.vtuStorage.createBeneficiary(data); }
  async updateBeneficiary(id: string, data: Partial<VtuBeneficiary>) { return this.vtuStorage.updateBeneficiary(id, data); }
  async deleteBeneficiary(id: string) { return this.vtuStorage.deleteBeneficiary(id); }
  async updateBeneficiaryUsage(id: string) { return this.vtuStorage.updateBeneficiaryUsage(id); }
  async getUserScheduledPurchases(userId: string) { return this.vtuStorage.getScheduledPurchases(userId); }
  async getScheduledPurchase(id: string) { return this.vtuStorage.getScheduledPurchase(id); }
  async createScheduledPurchase(data: InsertScheduledVtuPurchase) { return this.vtuStorage.createScheduledPurchase(data); }
  async updateScheduledPurchase(id: string, data: Partial<ScheduledVtuPurchase>) { return this.vtuStorage.updateScheduledPurchase(id, data); }
  async deleteScheduledPurchase(id: string) { return this.vtuStorage.deleteScheduledPurchase(id); }
  async getActiveScheduledPurchases() { return this.vtuStorage.getActiveScheduledPurchases(); }
  async pauseScheduledPurchase(id: string, reason?: string) { return this.vtuStorage.pauseScheduledPurchase(id, reason); }
  async getGiftsByUser(userId: string) { return this.vtuStorage.getGiftsByUser(userId); }
  async getGiftByCode(code: string) { return this.vtuStorage.getGiftByCode(code); }
  async createGiftData(data: InsertGiftData) { return this.vtuStorage.createGiftData(data); }
  async claimGiftData(giftId: string, claimerId: string) { return this.vtuStorage.claimGiftData(giftId, claimerId); }

  // ==================== GAME OPERATIONS ====================
  async createGame(game: { gameType: string; player1Id: string; stakeAmount: string; mode?: string }) { return this.gamesStorage.createGame(game); }
  async getGame(id: string) { return this.gamesStorage.getGame(id); }
  async getAvailableGames(gameType?: string) { return this.gamesStorage.getAvailableGames(gameType); }
  async getUserGames(userId: string) { return this.gamesStorage.getUserGames(userId); }
  async joinGame(gameId: string, player2Id: string) { return this.gamesStorage.joinGame(gameId, player2Id); }
  async startGame(gameId: string) { return this.gamesStorage.startGame(gameId); }
  async completeGame(gameId: string, winnerId: string) { return this.gamesStorage.completeGame(gameId, winnerId); }
  async cancelGame(gameId: string) { return this.gamesStorage.cancelGame(gameId); }
  async createGameMatch(match: InsertGameMatch) { return this.gamesStorage.createGameMatch(match); }
  async getGameMatches(gameId: string) { return this.gamesStorage.getGameMatches(gameId); }
  async getOrCreateGameScore(userId: string, gameType: string) { return this.gamesStorage.getOrCreateGameScore(userId, gameType); }
  async updateGameScore(userId: string, gameType: string, won: boolean, score: number, earnings?: string) {
    return this.gamesStorage.updateGameScore(userId, gameType, won, score, earnings);
  }
  async getLeaderboard(gameType: string, limit?: number) { return this.gamesStorage.getLeaderboard(gameType, limit); }
  async getGlobalLeaderboard(limit?: number) { return this.gamesStorage.getGlobalLeaderboard(limit); }
  async getTriviaQuestions(limit?: number, category?: string) { return this.gamesStorage.getTriviaQuestions(limit, category); }
  async getRandomTriviaQuestion() { return this.gamesStorage.getRandomTriviaQuestion(); }
  async getTypingTexts(limit?: number) { return this.gamesStorage.getTypingTexts(limit); }
  async getRandomTypingText() { return this.gamesStorage.getRandomTypingText(); }
  async getPriceGuessProducts(limit?: number) { return this.gamesStorage.getPriceGuessProducts(limit); }
  async getRandomPriceGuessProduct() { return this.gamesStorage.getRandomPriceGuessProduct(); }
  async seedGameContent() { return this.gamesStorage.seedGameContent(); }
  async createGameRoom(data: { hostId: string; gameType: string; stakeAmount?: string; maxPlayers?: number; isPrivate?: boolean; password?: string; settings?: any }): Promise<GameRoom> {
    return {} as GameRoom;
  }
  async getGameRoom(id: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] }) | undefined> { return undefined; }
  async getGameRoomByCode(code: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] }) | undefined> { return undefined; }
  async getAvailableGameRooms(gameType?: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] })[]> { return []; }
  async getUserGameRooms(userId: string): Promise<GameRoom[]> { return []; }
  async updateGameRoom(id: string, data: Partial<GameRoom>): Promise<GameRoom> { return {} as GameRoom; }
  async deleteGameRoom(id: string): Promise<void> { }
  async joinGameRoom(roomId: string, userId: string, password?: string): Promise<GameRoomPlayer> { return {} as GameRoomPlayer; }
  async leaveGameRoom(roomId: string, userId: string): Promise<void> { }
  async kickPlayerFromRoom(roomId: string, hostId: string, userId: string): Promise<void> { }
  async togglePlayerReady(roomId: string, userId: string): Promise<GameRoomPlayer> { return {} as GameRoomPlayer; }
  async updatePlayerState(roomId: string, userId: string, playerState: any): Promise<GameRoomPlayer> { return {} as GameRoomPlayer; }
  async getGameRoomPlayer(roomId: string, userId: string): Promise<GameRoomPlayer | undefined> { return undefined; }
  async getGameRoomPlayers(roomId: string): Promise<(GameRoomPlayer & { user: User })[]> { return []; }
  async createGameChatMessage(roomId: string, senderId: string, content: string, type?: string): Promise<GameChatMessage> { return {} as GameChatMessage; }
  async getGameRoomChatMessages(roomId: string, limit?: number): Promise<(GameChatMessage & { sender: User })[]> { return []; }
  async updateGameState(roomId: string, gameState: any): Promise<GameRoom> { return {} as GameRoom; }
  async startGameRoom(roomId: string): Promise<GameRoom> { return {} as GameRoom; }
  async endGameRoom(roomId: string, winnerId?: string, results?: any): Promise<GameRoom> { return {} as GameRoom; }

  // ==================== MISC OPERATIONS ====================
  async createReview(review: any) { return this.miscStorage.createReview(review); }
  async getReview(id: string) { return this.miscStorage.getReview(id); }
  async getUserReviews(userId: string) { return this.miscStorage.getProductReviews(userId); }
  async addToWatchlist(userId: string, productId: string) { return this.miscStorage.addToWatchlist(userId, productId); }
  async getUserWatchlist(userId: string) { return this.miscStorage.getWatchlist(userId); }
  async removeFromWatchlist(userId: string, productId: string) { return this.miscStorage.removeFromWatchlist(userId, productId); }
  async createReport(report: InsertReport) { return this.miscStorage.createProductReport(report as any); }
  async createSavedSearch(search: InsertSavedSearch) { return this.miscStorage.createSavedSearch(search); }
  async getUserSavedSearches(userId: string) { return this.miscStorage.getSavedSearches(userId); }
  async deleteSavedSearch(id: string): Promise<void> { }
  async createHostel(hostel: InsertHostel & { agentId: string }) { return this.miscStorage.createHostel({ ...hostel, ownerId: hostel.agentId }); }
  async getHostel(id: string): Promise<any> { return this.miscStorage.getHostel(id); }
  async getHostels(filters?: { location?: string; minPrice?: number; maxPrice?: number; minBedrooms?: number; bedrooms?: number }) {
    return this.miscStorage.getHostels(filters);
  }
  async getUserHostels(agentId: string) { return this.miscStorage.getUserHostels(agentId); }
  async updateHostel(id: string, data: Partial<Hostel>) { return this.miscStorage.updateHostel(id, data); }
  async deleteHostel(id: string) { return this.miscStorage.deleteHostel(id); }
  async incrementHostelViews(id: string): Promise<void> { }
  async createEvent(event: InsertEvent & { organizerId: string }) { return this.miscStorage.createEvent(event); }
  async getEvent(id: string) { return this.miscStorage.getEvent(id); }
  async getEvents(filters?: { eventType?: string; upcoming?: boolean }) { return this.miscStorage.getUpcomingEvents(); }
  async getUserEvents(organizerId: string) { return this.miscStorage.getUserEvents(organizerId); }
  async updateEvent(id: string, data: Partial<Event>) { return this.miscStorage.updateEvent(id, data); }
  async deleteEvent(id: string): Promise<void> { }
  async incrementEventViews(id: string): Promise<void> { }
  async purchaseTicket(eventId: string, userId: string) { return this.miscStorage.registerForEvent(eventId, userId) as any; }
  async createDispute(dispute: InsertDispute) { return this.miscStorage.createDispute(dispute); }
  async getUserDisputes(userId: string) { return this.miscStorage.getUserDisputes(userId); }
  async getAllDisputes(): Promise<Dispute[]> { return []; }
  async resolveDispute(id: string, resolution: string, resolvedBy: string) { return this.miscStorage.updateDispute(id, { resolution, resolvedBy, status: 'resolved_seller' }) as any; }
  async createSupportTicket(ticket: InsertSupportTicket) { return this.miscStorage.createSupportTicket(ticket); }
  async getUserSupportTickets(userId: string) { return this.miscStorage.getUserSupportTickets(userId); }
  async getAllSupportTickets(): Promise<SupportTicket[]> { return []; }
  async updateSupportTicket(id: string, data: Partial<SupportTicket>) { return this.miscStorage.updateSupportTicket(id, data); }
  async getOrCreateLoginStreak(userId: string) { return this.miscStorage.getOrCreateLoginStreak(userId); }
  async updateLoginStreak(userId: string, ipAddress?: string) {
    const streak = await this.miscStorage.updateLoginStreak(userId);
    return { streak, reward: 0, securityWarning: undefined };
  }
  async getOrCreateSellerAnalytics(sellerId: string) { return this.miscStorage.getOrCreateSellerAnalytics(sellerId); }
  async updateSellerAnalytics(sellerId: string, data: Partial<SellerAnalytics>) { return this.miscStorage.updateSellerAnalytics(sellerId, data); }
  async getOrCreateRewardPoints(userId: string) { return this.miscStorage.getOrCreateRewardPoints(userId); }
  async addRewardPoints(userId: string, points: number, description: string, referenceId?: string, referenceType?: string) {
    await this.miscStorage.addRewardPoints(userId, points, description, { referenceId, referenceType });
    return { id: '', userId, type: 'earned' as const, points, description, createdAt: new Date() } as RewardTransaction;
  }
  async redeemRewardPoints(userId: string, points: number, description: string): Promise<RewardTransaction> {
    return { id: '', userId, type: 'redeemed' as const, points: -points, description, createdAt: new Date() } as RewardTransaction;
  }
  async getRewardTransactions(userId: string, limit?: number): Promise<RewardTransaction[]> { return []; }
  async updateRewardTier(userId: string) { return this.miscStorage.getOrCreateRewardPoints(userId); }
  async createBillPayment(data: InsertBillPayment) { return this.miscStorage.createBillPayment(data as any); }
  async updateBillPayment(id: string, data: Partial<BillPayment>) { return this.miscStorage.updateBillPayment(id, data); }
  async getUserBillPayments(userId: string) { return this.miscStorage.getUserBillPayments(userId); }
  async getCartItems(userId: string) { return this.miscStorage.getCartItems(userId) as any; }
  async addToCart(userId: string, productId: string, quantity?: number) { return this.miscStorage.addToCart({ userId, productId, quantity }); }
  async updateCartItemQuantity(cartItemId: string, quantity: number) { return this.miscStorage.updateCartItemQuantity(cartItemId, quantity); }
  async removeFromCart(cartItemId: string) { return this.miscStorage.removeFromCart(cartItemId); }
  async clearCart(userId: string) { return this.miscStorage.clearCart(userId); }
  async createPasswordResetToken(userId: string, token: string, expiresAt: Date) { return this.miscStorage.createPasswordResetToken(userId, token, expiresAt); }
  async getPasswordResetToken(token: string) { return this.miscStorage.getPasswordResetToken(token); }
  async markPasswordResetTokenUsed(token: string) { return this.miscStorage.markPasswordResetTokenUsed(token); }
  async deleteExpiredPasswordResetTokens(): Promise<void> { }
  async getWishlistWithProducts(userId: string): Promise<(Watchlist & { product: Product & { seller: User } })[]> { return []; }
  async getSellerReviews(sellerId: string) { return this.miscStorage.getSellerReviews(sellerId); }
  async getSellerProductInquiries(sellerId: string, limit?: number) { return this.messagesStorage.getSellerProductInquiries(sellerId, limit); }
  async getTrendingSearches(limit?: number) { return this.miscStorage.getTrendingSearches(limit); }
  async incrementTrendingSearch(query: string) { return this.miscStorage.incrementTrendingSearch(query); }

  // ==================== ADMIN OPERATIONS ====================
  async getAllPlatformSettings() { return this.adminStorage.getAllPlatformSettings(); }
  async getPlatformSetting(key: string) { return this.adminStorage.getPlatformSetting(key); }
  async updatePlatformSetting(key: string, value: string, updatedBy?: string) { return this.adminStorage.updatePlatformSetting(key, value, updatedBy); }
  async createKycVerification(userId: string) { return this.adminStorage.createKycVerification(userId); }
  async getKycVerification(userId: string) { return this.adminStorage.getKycVerification(userId); }
  async getKycVerificationById(id: string) { return this.adminStorage.getKycVerificationById(id); }
  async updateKycVerification(id: string, data: Partial<KycVerification>) { return this.adminStorage.updateKycVerification(id, data); }
  async getPendingKycVerifications() { return this.adminStorage.getPendingKycVerifications(); }
  async getUserKycVerifications(userId: string): Promise<KycVerification[]> {
    return this.adminStorage.getUserKycVerifications(userId);
  }
  async hideAllUserProducts(userId: string): Promise<void> {
    await this.productsStorage.hideAllUserProducts(userId);
  }
  async showAllUserProducts(userId: string): Promise<void> {
    await this.productsStorage.showAllUserProducts(userId);
  }
  async getActiveAnnouncements() { return this.adminStorage.getActiveAnnouncements(); }
  async getAnnouncement(id: string) { return this.adminStorage.getAnnouncement(id) as any; }
  async createAnnouncement(data: CreateAnnouncementInput & { authorId: string }) { return this.adminStorage.createAnnouncement(data as any); }
  async getAnnouncements(includeUnpublished?: boolean): Promise<(Announcement & { author: User })[]> { return []; }
  async updateAnnouncement(id: string, data: UpdateAnnouncementInput) { return this.adminStorage.updateAnnouncement(id, data as any); }
  async deleteAnnouncement(id: string) { return this.adminStorage.deleteAnnouncement(id); }
  async incrementAnnouncementViews(id: string): Promise<void> { }
  async markAnnouncementAsRead(userId: string, announcementId: string) { return this.adminStorage.markAnnouncementAsRead(userId, announcementId); }
  async getUserAnnouncementReads(userId: string) { return this.adminStorage.getUserAnnouncementReads(userId); }
  async isAnnouncementRead(userId: string, announcementId: string) { return this.adminStorage.isAnnouncementRead(userId, announcementId); }
  async getActiveSponsoredAds(type?: string) { return this.adminStorage.getActiveSponsoredAds(type); }
  async createSponsoredAd(data: InsertSponsoredAd) { return this.adminStorage.createSponsoredAd(data); }
  async recordAdImpression(adId: string) { return this.adminStorage.recordAdImpression(adId); }
  async recordAdClick(adId: string) { return this.adminStorage.recordAdClick(adId); }
  async getOrCreateUserSettings(userId: string) { return this.adminStorage.getOrCreateUserSettings(userId); }
  async updateUserSettings(userId: string, data: Partial<UserSettings>) { return this.adminStorage.updateUserSettings(userId, data); }
  async requestAccountDeletion(userId: string) { return this.adminStorage.requestAccountDeletion(userId); }
  async cancelAccountDeletion(userId: string) { return this.adminStorage.cancelAccountDeletion(userId); }

  // ==================== NOTIFICATION OPERATIONS ====================
  async getUserNotifications(userId: string): Promise<any[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50);
  }
  async markNotificationAsRead(id: string, userId: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }
  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
  }
  async deleteNotification(id: string, userId: string): Promise<void> {
    await db.delete(notifications).where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }
  async createNotification(data: { userId: string; type: string; title: string; message: string; link?: string; relatedUserId?: string; relatedProductId?: string }): Promise<any> {
    const [notification] = await db.insert(notifications).values(data as any).returning();
    return notification;
  }

  // ==================== LEADERBOARD OPERATIONS ====================
  async getTopSellers(limit: number = 10): Promise<any[]> {
    return db.select().from(users).where(sql`${users.role} IN ('seller', 'both')`).orderBy(desc(users.createdAt)).limit(limit);
  }
  async getMostTrustedUsers(limit: number = 10): Promise<any[]> {
    return db.select().from(users).orderBy(desc(users.createdAt)).limit(limit);
  }

  // ==================== RAW SQL EXECUTION ====================
  async executeRawSQL<T = any>(query: string, params?: any[]): Promise<T[]> {
    const result = await db.execute(sql.raw(query));
    return result.rows as T[];
  }

  // ==================== TOKEN WALLET OPERATIONS ====================
  async getOrCreateTokenWallet(userId: string) { return this.tokensStorage.getOrCreateTokenWallet(userId); }
  async getTokenWallet(userId: string) { return this.tokensStorage.getTokenWallet(userId); }
  async getTokenWalletById(walletId: string) { return this.tokensStorage.getTokenWalletById(walletId); }
  async updateTokenBalance(userId: string, amount: number, type: 'add' | 'subtract', updateStats?: any) {
    return this.tokensStorage.updateTokenBalance(userId, amount, type, updateStats);
  }
  async depositTokens(userId: string, amount: number, description?: string) {
    return this.tokensStorage.depositTokens(userId, amount, description);
  }
  async createTokenTransaction(transaction: any) { return this.tokensStorage.createTokenTransaction(transaction); }
  async getUserTokenTransactions(walletId: string, limit?: number) {
    return this.tokensStorage.getUserTokenTransactions(walletId, limit);
  }

  // ==================== GIFT OPERATIONS ====================
  async getGiftItems(category?: string) { return this.tokensStorage.getGiftItems(category); }
  async getGiftItem(giftItemId: string) { return this.tokensStorage.getGiftItem(giftItemId); }
  async sendGift(senderId: string, recipientId: string, giftItemId: string, message?: string, isAnonymous?: boolean) {
    return this.tokensStorage.sendGift(senderId, recipientId, giftItemId, message, isAnonymous);
  }
  async getReceivedGifts(userId: string, limit?: number) { return this.tokensStorage.getReceivedGifts(userId, limit); }
  async getSentGifts(userId: string, limit?: number) { return this.tokensStorage.getSentGifts(userId, limit); }

  // ==================== CREATOR CASHOUT OPERATIONS ====================
  async requestCashout(userId: string, tokenAmount: number, bankName: string, accountNumber: string, accountName: string) {
    return this.tokensStorage.requestCashout(userId, tokenAmount, bankName, accountNumber, accountName);
  }
  async getUserCashouts(userId: string) { return this.tokensStorage.getUserCashouts(userId); }
  async getPendingCashouts() { return this.tokensStorage.getPendingCashouts(); }
  async processCashout(cashoutId: string, adminId: string, status: 'completed' | 'rejected', adminNote?: string, paymentReference?: string) {
    return this.tokensStorage.processCashout(cashoutId, adminId, status, adminNote, paymentReference);
  }

  // ==================== GAME TOKEN OPERATIONS ====================
  async gameStake(userId: string, amount: number, gameType: string, gameId: string) {
    return this.tokensStorage.gameStake(userId, amount, gameType, gameId);
  }
  async gameWin(userId: string, amount: number, gameType: string, gameId: string) {
    return this.tokensStorage.gameWin(userId, amount, gameType, gameId);
  }
  async gameLoss(userId: string, amount: number, gameType: string, gameId: string) {
    return this.tokensStorage.gameLoss(userId, amount, gameType, gameId);
  }
  async vtuPurchase(userId: string, amount: number, description: string) {
    return this.tokensStorage.vtuPurchase(userId, amount, description);
  }
  async adminCreditTokens(userId: string, amount: number, adminId: string, reason: string) {
    return this.tokensStorage.adminCreditTokens(userId, amount, adminId, reason);
  }
  async adminDebitTokens(userId: string, amount: number, adminId: string, reason: string) {
    return this.tokensStorage.adminDebitTokens(userId, amount, adminId, reason);
  }
  async bonusTokens(userId: string, amount: number, reason: string) {
    return this.tokensStorage.bonusTokens(userId, amount, reason);
  }

  // ==================== TOKEN ECONOMY OPERATIONS ====================
  async burnTokens(userId: string, amount: number, reason?: string) {
    return this.tokensStorage.burnTokens(userId, amount, reason);
  }
  async getBurnHistory(limit?: number, offset?: number) {
    return this.tokensStorage.getBurnHistory(limit, offset);
  }
  async getUserBurns(userId: string, limit?: number) {
    return this.tokensStorage.getUserBurns(userId, limit);
  }
  async stakeTokens(userId: string, amount: number, durationDays: number) {
    return this.tokensStorage.stakeTokens(userId, amount, durationDays);
  }
  async unstakeTokens(stakeId: string, userId: string) {
    return this.tokensStorage.unstakeTokens(stakeId, userId);
  }
  async getUserStakes(userId: string) {
    return this.tokensStorage.getUserStakes(userId);
  }
  async getActiveStakes(userId: string) {
    return this.tokensStorage.getActiveStakes(userId);
  }
  async getTokenEconomyStats() {
    return this.tokensStorage.getTokenEconomyStats();
  }
  async createSupplySnapshot() {
    return this.tokensStorage.createSupplySnapshot();
  }
  async getSupplySnapshots(days?: number) {
    return this.tokensStorage.getSupplySnapshots(days);
  }
  async getRecentTransactions(limit?: number) {
    return this.tokensStorage.getRecentTransactions(limit);
  }

  // ==================== FLASH SALES OPERATIONS ====================
  async createFlashSale(data: InsertFlashSale): Promise<FlashSale> {
    return flashSalesMethods.createFlashSale(data);
  }
  async getFlashSale(id: string) {
    return flashSalesMethods.getFlashSale(id);
  }
  async getActiveFlashSales() {
    return flashSalesMethods.getActiveFlashSales();
  }
  async getUpcomingFlashSales() {
    return flashSalesMethods.getUpcomingFlashSales();
  }
  async getAllFlashSales() {
    return flashSalesMethods.getAllFlashSales();
  }
  async updateFlashSale(id: string, data: UpdateFlashSale) {
    return flashSalesMethods.updateFlashSale(id, data);
  }
  async deleteFlashSale(id: string): Promise<void> {
    return flashSalesMethods.deleteFlashSale(id);
  }
  async incrementFlashSaleSold(id: string) {
    return flashSalesMethods.incrementFlashSaleSold(id);
  }
  async deactivateExpiredFlashSales(): Promise<void> {
    return flashSalesMethods.deactivateExpiredFlashSales();
  }

  // ==================== PROMOTIONAL FLASH SALES OPERATIONS ====================
  async createPromoFlashSale(data: InsertPromoFlashSale): Promise<PromoFlashSale> {
    return promotionsMethods.createPromoFlashSale(data);
  }
  async getPromoFlashSales(filters?: { status?: string; sellerId?: string }) {
    return promotionsMethods.getPromoFlashSales(filters);
  }
  async getActivePromoFlashSales() {
    return promotionsMethods.getActivePromoFlashSales();
  }
  async getPromoFlashSale(id: string) {
    return promotionsMethods.getPromoFlashSale(id);
  }
  async updatePromoFlashSale(id: string, data: UpdatePromoFlashSale) {
    return promotionsMethods.updatePromoFlashSale(id, data);
  }
  async cancelPromoFlashSale(id: string) {
    return promotionsMethods.cancelPromoFlashSale(id);
  }
  async processPromoFlashSalePurchase(flashSaleId: string, quantity: number) {
    return promotionsMethods.processPromoFlashSalePurchase(flashSaleId, quantity);
  }
  async updateExpiredPromoFlashSales(): Promise<void> {
    return promotionsMethods.updateExpiredPromoFlashSales();
  }

  // ==================== BUNDLE DEALS OPERATIONS ====================
  async createBundleDeal(data: InsertBundleDeal): Promise<BundleDeal> {
    return promotionsMethods.createBundleDeal(data);
  }
  async getBundleDeals(filters?: { status?: string }) {
    return promotionsMethods.getBundleDeals(filters);
  }
  async getSellerBundleDeals(sellerId: string) {
    return promotionsMethods.getSellerBundleDeals(sellerId);
  }
  async getBundleDeal(id: string) {
    return promotionsMethods.getBundleDeal(id);
  }
  async updateBundleDeal(id: string, data: UpdateBundleDeal) {
    return promotionsMethods.updateBundleDeal(id, data);
  }
  async addBundleItem(data: InsertBundleDealItem): Promise<BundleDealItem> {
    return promotionsMethods.addBundleItem(data);
  }
  async removeBundleItem(itemId: string): Promise<void> {
    return promotionsMethods.removeBundleItem(itemId);
  }
  async purchaseBundle(bundleId: string, userId: string) {
    return promotionsMethods.purchaseBundle(bundleId, userId);
  }
  async updateExpiredBundleDeals(): Promise<void> {
    return promotionsMethods.updateExpiredBundleDeals();
  }

  // ==================== GROUP BUYS OPERATIONS ====================
  async createGroupBuy(data: InsertGroupBuy): Promise<GroupBuy> {
    return promotionsMethods.createGroupBuy(data);
  }
  async getGroupBuys(filters?: { status?: string; sellerId?: string }) {
    return promotionsMethods.getGroupBuys(filters);
  }
  async getActiveGroupBuys() {
    return promotionsMethods.getActiveGroupBuys();
  }
  async getGroupBuy(id: string) {
    return promotionsMethods.getGroupBuy(id);
  }
  async joinGroupBuy(groupBuyId: string, userId: string, quantity: number): Promise<GroupBuyParticipant> {
    return promotionsMethods.joinGroupBuy(groupBuyId, userId, quantity);
  }
  async leaveGroupBuy(groupBuyId: string, userId: string): Promise<void> {
    return promotionsMethods.leaveGroupBuy(groupBuyId, userId);
  }
  async closeGroupBuy(groupBuyId: string) {
    return promotionsMethods.closeGroupBuy(groupBuyId);
  }
  async updateExpiredGroupBuys(): Promise<void> {
    return promotionsMethods.updateExpiredGroupBuys();
  }

  // ==================== EMERGENCY SALES OPERATIONS ====================
  async createEmergencySale(data: InsertEmergencySale): Promise<EmergencySale> {
    return promotionsMethods.createEmergencySale(data);
  }
  async getEmergencySales(filters?: { status?: string; urgencyLevel?: string; reason?: string }) {
    return promotionsMethods.getEmergencySales(filters);
  }
  async getActiveEmergencySales() {
    return promotionsMethods.getActiveEmergencySales();
  }
  async getEmergencySale(id: string) {
    return promotionsMethods.getEmergencySale(id);
  }
  async updateEmergencySale(id: string, data: UpdateEmergencySale) {
    return promotionsMethods.updateEmergencySale(id, data);
  }
  async markEmergencySold(id: string) {
    return promotionsMethods.markEmergencySold(id);
  }
  async updateExpiredEmergencySales(): Promise<void> {
    return promotionsMethods.updateExpiredEmergencySales();
  }

  // ==================== SEASONAL GUIDES OPERATIONS ====================
  async createSeasonalGuide(data: InsertSeasonalGuide): Promise<SeasonalGuide> {
    return promotionsMethods.createSeasonalGuide(data);
  }
  async getSeasonalGuides(includeInactive?: boolean) {
    return promotionsMethods.getSeasonalGuides(includeInactive);
  }
  async getActiveSeasonalGuides() {
    return promotionsMethods.getActiveSeasonalGuides();
  }
  async getSeasonalGuide(id: string) {
    return promotionsMethods.getSeasonalGuide(id);
  }
  async updateSeasonalGuide(id: string, data: UpdateSeasonalGuide) {
    return promotionsMethods.updateSeasonalGuide(id, data);
  }
  async addSeasonalGuideItem(data: InsertSeasonalGuideItem): Promise<SeasonalGuideItem> {
    return promotionsMethods.addSeasonalGuideItem(data);
  }
  async removeSeasonalGuideItem(itemId: string): Promise<void> {
    return promotionsMethods.removeSeasonalGuideItem(itemId);
  }

  // ==================== EMAIL VERIFICATION OPERATIONS ====================
  async createEmailVerificationToken(userId: string): Promise<{ token: string; code: string }> {
    return this.emailVerificationStorage.createEmailVerificationToken(userId);
  }
  async verifyEmailToken(token: string): Promise<boolean> {
    return this.emailVerificationStorage.verifyEmailToken(token);
  }
  async verifyEmailCode(userId: string, code: string): Promise<boolean> {
    return this.emailVerificationStorage.verifyEmailCode(userId, code);
  }
  async markUserEmailVerified(userId: string): Promise<void> {
    return this.emailVerificationStorage.markUserEmailVerified(userId);
  }
  async isUserEmailVerified(userId: string): Promise<boolean> {
    return this.emailVerificationStorage.isUserEmailVerified(userId);
  }

  // ==================== STUDY MATERIALS OPERATIONS ====================
  async getStudyMaterials(filters?: { level?: string; faculty?: string; courseCode?: string; materialType?: string; search?: string }): Promise<(StudyMaterial & { uploader: User })[]> { return []; }
  async getStudyMaterial(id: string): Promise<(StudyMaterial & { uploader: User }) | undefined> { return undefined; }
  async createStudyMaterial(data: Partial<InsertStudyMaterial> & { uploaderId: string; fileUrl: string }): Promise<StudyMaterial> { return {} as StudyMaterial; }
  async updateStudyMaterial(id: string, data: Partial<StudyMaterial>): Promise<StudyMaterial> { return {} as StudyMaterial; }
  async deleteStudyMaterial(id: string): Promise<void> { }
  async purchaseStudyMaterial(materialId: string, buyerId: string, amount: string): Promise<StudyMaterialPurchase> { return {} as StudyMaterialPurchase; }
  async hasUserPurchasedMaterial(materialId: string, userId: string): Promise<boolean> { return false; }
  async getUserStudyMaterials(userId: string): Promise<StudyMaterial[]> { return []; }
  async incrementMaterialViews(id: string): Promise<void> { }
  async incrementMaterialDownloads(id: string): Promise<void> { }
  async rateStudyMaterial(materialId: string, userId: string, rating: number, review?: string): Promise<StudyMaterialRating> { return {} as StudyMaterialRating; }
  async getMaterialRatings(materialId: string): Promise<(StudyMaterialRating & { user: User })[]> { return []; }

  // ==================== RESELLER OPERATIONS ====================
  async getResellerSite(userId: string): Promise<ResellerSite | undefined> { return undefined; }
  async getResellerSiteById(id: string): Promise<ResellerSite | undefined> { return undefined; }
  async getResellerSiteBySubdomain(subdomain: string): Promise<ResellerSite | undefined> { return undefined; }
  async createResellerSite(data: { userId: string; tier: "starter" | "business" | "enterprise"; siteName: string; subdomain: string; siteDescription?: string; contactEmail?: string; contactPhone?: string; whatsappNumber?: string; businessName?: string; businessAddress?: string }): Promise<ResellerSite> { return {} as ResellerSite; }
  async updateResellerSite(id: string, data: Partial<ResellerSite>): Promise<ResellerSite> { return {} as ResellerSite; }
  async getResellerStats(resellerId: string): Promise<{ totalRevenue: string; totalProfit: string; totalTransactions: number; activeCustomers: number }> { return { totalRevenue: '0', totalProfit: '0', totalTransactions: 0, activeCustomers: 0 }; }
  async getResellerTransactions(resellerId: string, options?: { limit?: number; offset?: number; status?: string }): Promise<ResellerTransaction[]> { return []; }
  async createResellerTransaction(data: { resellerId: string; customerPhone?: string; customerEmail?: string; serviceType: string; serviceId?: string; amount: string; costPrice: string; resellerProfit: string; platformFee: string; status?: string; reference?: string }): Promise<ResellerTransaction> { return {} as ResellerTransaction; }
  async updateResellerTransaction(id: string, data: Partial<ResellerTransaction>): Promise<ResellerTransaction> { return {} as ResellerTransaction; }
  async getResellerCustomers(resellerId: string): Promise<ResellerCustomer[]> { return []; }
  async getOrCreateResellerCustomer(resellerId: string, phone?: string, email?: string, name?: string): Promise<ResellerCustomer> { return {} as ResellerCustomer; }
  async updateResellerCustomer(id: string, data: Partial<ResellerCustomer>): Promise<ResellerCustomer> { return {} as ResellerCustomer; }
  async getResellerPricing(resellerId: string): Promise<ResellerPricing[]> { return []; }
  async setResellerPricing(data: { resellerId: string; serviceType: string; serviceId: string; costPrice: string; sellingPrice: string; profitMargin: string }): Promise<ResellerPricing> { return {} as ResellerPricing; }
  async deleteResellerPricing(id: string): Promise<void> { }

  // ==================== RESELLER WITHDRAWAL OPERATIONS ====================
  async createResellerWithdrawal(data: { resellerId: string; amount: string; bankName: string; accountNumber: string; accountName: string; status?: "pending" | "processing" }): Promise<ResellerWithdrawal> { return {} as ResellerWithdrawal; }
  async getResellerWithdrawals(resellerId: string): Promise<ResellerWithdrawal[]> { return []; }
  async getAllResellerWithdrawals(): Promise<(ResellerWithdrawal & { reseller: ResellerSite })[]> { return []; }
  async getResellerWithdrawalById(id: string): Promise<ResellerWithdrawal | undefined> { return undefined; }
  async updateResellerWithdrawalStatus(id: string, status: "pending" | "processing" | "completed" | "failed" | "rejected", adminNote?: string, processedBy?: string): Promise<ResellerWithdrawal> { return {} as ResellerWithdrawal; }
  async getResellerWithdrawnAmount(resellerId: string): Promise<string> { return '0'; }

  // ==================== TRANSACTION PIN OPERATIONS ====================
  async setTransactionPin(userId: string, hashedPin: string): Promise<User> { return {} as User; }
  async getTransactionPin(userId: string): Promise<{ transactionPin: string | null; transactionPinSet: boolean | null; pinAttempts: number | null; pinLockUntil: Date | null } | undefined> { return undefined; }
  async incrementPinAttempts(userId: string): Promise<number> { return 0; }
  async resetPinAttempts(userId: string): Promise<void> { }
  async lockPin(userId: string, lockUntil: Date): Promise<void> { }
  async isUserPinLocked(userId: string): Promise<boolean> { return false; }

  // ==================== TRUST & VERIFICATION OPERATIONS ====================
  async submitStudentVerification(userId: string, data: SubmitStudentVerification): Promise<StudentVerificationRequest> {
    return this.trustStorage.submitStudentVerification(userId, data);
  }
  async getStudentVerification(userId: string): Promise<StudentVerificationRequest | undefined> {
    return this.trustStorage.getStudentVerification(userId);
  }
  async getStudentVerificationById(id: string): Promise<(StudentVerificationRequest & { user: User }) | undefined> {
    return this.trustStorage.getStudentVerificationById(id);
  }
  async getPendingStudentVerifications(): Promise<(StudentVerificationRequest & { user: User })[]> {
    return this.trustStorage.getPendingStudentVerifications();
  }
  async approveStudentVerification(id: string, adminId: string, note?: string): Promise<StudentVerificationRequest> {
    return this.trustStorage.approveStudentVerification(id, adminId, note);
  }
  async rejectStudentVerification(id: string, adminId: string, reason: string): Promise<StudentVerificationRequest> {
    return this.trustStorage.rejectStudentVerification(id, adminId, reason);
  }

  // User badges operations
  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return this.trustStorage.getUserBadges(userId);
  }
  async awardBadge(userId: string, badgeType: BadgeType, expiresAt?: Date): Promise<UserBadge> {
    return this.trustStorage.awardBadge(userId, badgeType, expiresAt);
  }
  async revokeBadge(userId: string, badgeType: BadgeType): Promise<void> {
    return this.trustStorage.revokeBadge(userId, badgeType);
  }
  async hasBadge(userId: string, badgeType: BadgeType): Promise<boolean> {
    return this.trustStorage.hasBadge(userId, badgeType);
  }

  // Tier calculation operations
  async recalculateSellerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }> {
    return this.trustStorage.recalculateSellerTier(userId);
  }
  async recalculateBuyerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }> {
    return this.trustStorage.recalculateBuyerTier(userId);
  }

  // Product authentication operations
  async submitProductAuthentication(productId: string, requesterId: string, data?: SubmitProductAuthentication): Promise<ProductAuthentication> {
    return this.trustStorage.submitProductAuthentication(productId, requesterId, data);
  }
  async getProductAuthentication(productId: string): Promise<ProductAuthentication | undefined> {
    return this.trustStorage.getProductAuthentication(productId);
  }
  async getProductAuthenticationById(id: string): Promise<(ProductAuthentication & { product: Product; requester: User }) | undefined> {
    return this.trustStorage.getProductAuthenticationById(id);
  }
  async getPendingProductAuthentications(): Promise<(ProductAuthentication & { product: Product; requester: User })[]> {
    return this.trustStorage.getPendingProductAuthentications();
  }
  async updateProductAuthentication(id: string, status: "pending" | "verified" | "rejected", verifierId: string, notes?: string): Promise<ProductAuthentication> {
    return this.trustStorage.updateProductAuthentication(id, status, verifierId, notes);
  }

  // ==================== LOCATION OPERATIONS ====================
  async saveUserLocation(userId: string, data: InsertUserLocation): Promise<UserLocation> {
    return this.locationStorage.saveUserLocation(userId, data);
  }
  async getUserLocations(userId: string): Promise<UserLocation[]> {
    return this.locationStorage.getUserLocations(userId);
  }
  async getDefaultUserLocation(userId: string): Promise<UserLocation | undefined> {
    return this.locationStorage.getDefaultUserLocation(userId);
  }
  async deleteUserLocation(id: string, userId: string): Promise<void> {
    return this.locationStorage.deleteUserLocation(id, userId);
  }
  async setDefaultUserLocation(id: string, userId: string): Promise<UserLocation> {
    return this.locationStorage.setDefaultUserLocation(id, userId);
  }
  async updateLocationPrivacy(userId: string, enabled: boolean): Promise<User> {
    return this.locationStorage.updateLocationPrivacy(userId, enabled);
  }
  async createPickupPoint(data: InsertCampusPickupPoint): Promise<CampusPickupPoint> {
    return this.locationStorage.createPickupPoint(data);
  }
  async getPickupPoints(campusZone?: string): Promise<CampusPickupPoint[]> {
    return this.locationStorage.getPickupPoints(campusZone);
  }
  async updatePickupPoint(id: string, data: UpdateCampusPickupPoint): Promise<CampusPickupPoint> {
    return this.locationStorage.updatePickupPoint(id, data);
  }
  async deletePickupPoint(id: string): Promise<void> {
    return this.locationStorage.deletePickupPoint(id);
  }
  async setProductLocationOverride(productId: string, data: InsertProductLocationOverride): Promise<ProductLocationOverride> {
    return this.locationStorage.setProductLocationOverride(productId, data);
  }
  async getProductLocation(productId: string): Promise<ProductLocationOverride | undefined> {
    return this.locationStorage.getProductLocation(productId);
  }
  async getProductsByDistance(lat: number, lon: number, radiusKm: number, limit: number): Promise<(Product & { seller: User; distanceKm?: number })[]> {
    return this.locationStorage.getProductsByDistance(lat, lon, radiusKm, limit);
  }

  // ==================== GIFT CARDS OPERATIONS ====================
  async createGiftCard(senderId: string, amount: number, design: string, message?: string, recipientId?: string) {
    return this.giftCardsStorage.createGiftCard(senderId, amount, design, message, recipientId);
  }
  async getGiftCardByCode(code: string) {
    return this.giftCardsStorage.getGiftCardByCode(code);
  }
  async redeemGiftCard(code: string, userId: string) {
    return this.giftCardsStorage.redeemGiftCard(code, userId);
  }
  async getUserSentGiftCards(userId: string) {
    return this.giftCardsStorage.getUserSentGiftCards(userId);
  }
  async getUserReceivedGiftCards(userId: string) {
    return this.giftCardsStorage.getUserReceivedGiftCards(userId);
  }
  async getGiftCard(id: string) {
    return this.giftCardsStorage.getGiftCard(id);
  }
  async expireOldGiftCards() {
    return this.giftCardsStorage.expireOldGiftCards();
  }

  // ==================== MEDIA/ENTERTAINMENT OPERATIONS ====================
  async getAllMedia(): Promise<any[]> {
    const { media, users } = await import("@shared/schema");
    const { eq, desc } = await import("drizzle-orm");
    
    const results = await db.select({
      id: media.id,
      uploaderId: media.uploaderId,
      title: media.title,
      slug: media.slug,
      description: media.description,
      type: media.type,
      coverUrl: media.coverUrl,
      bannerUrl: media.bannerUrl,
      trailerUrl: media.trailerUrl,
      genres: media.genres,
      language: media.language,
      subtitleLanguages: media.subtitleLanguages,
      releaseYear: media.releaseYear,
      duration: media.duration,
      rating: media.rating,
      imdbRating: media.imdbRating,
      status: media.status,
      quality: media.quality,
      viewsCount: media.viewsCount,
      downloadsCount: media.downloadsCount,
      likesCount: media.likesCount,
      commentsCount: media.commentsCount,
      isFeatured: media.isFeatured,
      createdAt: media.createdAt,
      updatedAt: media.updatedAt,
      uploader: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      },
    })
    .from(media)
    .leftJoin(users, eq(media.uploaderId, users.id))
    .orderBy(desc(media.createdAt));
    
    return results;
  }

  async getMediaById(id: string): Promise<any | undefined> {
    const { media, users } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const [result] = await db.select({
      id: media.id,
      uploaderId: media.uploaderId,
      title: media.title,
      slug: media.slug,
      description: media.description,
      type: media.type,
      coverUrl: media.coverUrl,
      bannerUrl: media.bannerUrl,
      trailerUrl: media.trailerUrl,
      genres: media.genres,
      language: media.language,
      subtitleLanguages: media.subtitleLanguages,
      releaseYear: media.releaseYear,
      duration: media.duration,
      rating: media.rating,
      imdbRating: media.imdbRating,
      status: media.status,
      quality: media.quality,
      viewsCount: media.viewsCount,
      downloadsCount: media.downloadsCount,
      likesCount: media.likesCount,
      commentsCount: media.commentsCount,
      isFeatured: media.isFeatured,
      createdAt: media.createdAt,
      updatedAt: media.updatedAt,
      uploader: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      },
    })
    .from(media)
    .leftJoin(users, eq(media.uploaderId, users.id))
    .where(eq(media.id, id))
    .limit(1);
    
    return result;
  }

  async getMediaBySlug(slug: string): Promise<any | undefined> {
    const { media, users } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const [result] = await db.select({
      id: media.id,
      uploaderId: media.uploaderId,
      title: media.title,
      slug: media.slug,
      description: media.description,
      type: media.type,
      coverUrl: media.coverUrl,
      bannerUrl: media.bannerUrl,
      trailerUrl: media.trailerUrl,
      genres: media.genres,
      language: media.language,
      subtitleLanguages: media.subtitleLanguages,
      releaseYear: media.releaseYear,
      duration: media.duration,
      rating: media.rating,
      imdbRating: media.imdbRating,
      status: media.status,
      quality: media.quality,
      viewsCount: media.viewsCount,
      downloadsCount: media.downloadsCount,
      likesCount: media.likesCount,
      commentsCount: media.commentsCount,
      isFeatured: media.isFeatured,
      createdAt: media.createdAt,
      updatedAt: media.updatedAt,
      uploader: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
      },
    })
    .from(media)
    .leftJoin(users, eq(media.uploaderId, users.id))
    .where(eq(media.slug, slug))
    .limit(1);
    
    return result;
  }

  async createMedia(data: any): Promise<any> {
    const { media } = await import("@shared/schema");
    
    const [result] = await db.insert(media)
      .values(data)
      .returning();
    
    return result;
  }

  async updateMedia(id: string, data: any): Promise<any | undefined> {
    const { media } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    const [result] = await db.update(media)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(media.id, id))
      .returning();
    
    return result;
  }

  async deleteMedia(id: string): Promise<void> {
    const { media } = await import("@shared/schema");
    const { eq } = await import("drizzle-orm");
    
    await db.delete(media).where(eq(media.id, id));
  }
}

export const storage = new DatabaseStorage();
