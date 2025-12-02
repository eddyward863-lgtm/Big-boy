// IStorage interface definition
import type {
  User,
  UpsertUser,
  Product,
  InsertProduct,
  UpdateProduct,
  Category,
  InsertCategory,
  Message,
  InsertMessage,
  Review,
  InsertReport,
  Watchlist,
  Wallet,
  Transaction,
  InsertTransaction,
  Referral,
  WelcomeBonus,
  SavedSearch,
  InsertSavedSearch,
  DraftProduct,
  ScheduledPost,
  InsertScheduledPost,
  VoicePost,
  BoostRequest,
  InsertBoostRequest,
  Dispute,
  InsertDispute,
  SupportTicket,
  InsertSupportTicket,
  LoginStreak,
  SellerAnalytics,
  Hostel,
  InsertHostel,
  Event,
  InsertEvent,
  EscrowTransaction,
  InsertEscrowTransaction,
  Withdrawal,
  InsertWithdrawal,
  Follow,
  CartItem,
  Game,
  GameMatch,
  InsertGameMatch,
  GameScore,
  TriviaQuestion,
  TypingText,
  PriceGuessProduct,
  PasswordResetToken,
  Announcement,
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
  AnnouncementRead,
  SocialPost,
  SocialPostLike,
  SocialPostComment,
  SocialPostRepost,
  SocialPostReport,
  PostBookmark,
  SquadPayment,
  InsertSquadPayment,
  SquadTransfer,
  InsertSquadTransfer,
  Negotiation,
  InsertNegotiation,
  Order,
  InsertOrder,
  OrderStatusHistory,
  InsertOrderStatusHistory,
  UserBlock,
  UserMute,
  UserReport,
  InsertUserReport,
  VtuPlan,
  InsertVtuPlan,
  VtuTransaction,
  InsertVtuTransaction,
  VtuBeneficiary,
  InsertVtuBeneficiary,
  UserSettings,
  SponsoredAd,
  InsertSponsoredAd,
  PlatformSetting,
  KycVerification,
  ScheduledVtuPurchase,
  InsertScheduledVtuPurchase,
  GiftData,
  InsertGiftData,
  BillPayment,
  InsertBillPayment,
  Story,
  StoryView,
  StoryReaction,
  StoryReply,
  MessageReaction,
  ArchivedConversation,
  DisappearingMessageSetting,
  MessageReadReceipt,
  GameRoom,
  GameRoomPlayer,
  GameChatMessage,
  Confession,
  ConfessionVote,
  ConfessionComment,
  Community,
  CommunityMember,
  CommunityPost,
  CommunityPostComment,
  CommunityPostLike,
  SecretMessageLink,
  SecretMessage,
  StudyMaterial,
  InsertStudyMaterial,
  StudyMaterialPurchase,
  StudyMaterialRating,
  ResellerSite,
  ResellerPricing,
  ResellerTransaction,
  ResellerCustomer,
  ResellerWithdrawal,
  RewardPoints,
  RewardTransaction,
  FlashSale,
  InsertFlashSale,
  UpdateFlashSale,
  PromoFlashSale,
  InsertPromoFlashSale,
  UpdatePromoFlashSale,
  BundleDeal,
  InsertBundleDeal,
  UpdateBundleDeal,
  BundleDealItem,
  InsertBundleDealItem,
  GroupBuy,
  InsertGroupBuy,
  UpdateGroupBuy,
  GroupBuyParticipant,
  InsertGroupBuyParticipant,
  EmergencySale,
  InsertEmergencySale,
  UpdateEmergencySale,
  SeasonalGuide,
  InsertSeasonalGuide,
  UpdateSeasonalGuide,
  SeasonalGuideItem,
  InsertSeasonalGuideItem,
  CampusPickupPoint,
  StudentVerificationRequest,
  SubmitStudentVerification,
  UserBadge,
  BadgeType,
  ProductAuthentication,
  SubmitProductAuthentication,
  UserLocation,
  InsertUserLocation,
  InsertCampusPickupPoint,
  UpdateCampusPickupPoint,
  ProductLocationOverride,
  InsertProductLocationOverride,
} from "../../shared/schema";

export interface IStorage {
  // User operations (authentication & profiles)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByReferralCode(referralCode: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: { email: string; password: string; firstName: string; lastName: string; username?: string; phoneNumber?: string; role?: "buyer" | "seller" | "both" | "admin" }): Promise<User>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  verifyUser(id: string): Promise<User>;
  banUser(id: string, reason: string): Promise<User>;
  
  // Product operations
  createProduct(product: InsertProduct & { sellerId: string }): Promise<Product>;
  getProduct(id: string): Promise<(Product & { seller: User }) | undefined>;
  getProducts(filters?: { search?: string; categoryId?: string; condition?: string; location?: string; sellerId?: string }): Promise<(Product & { seller: User })[]>;
  getSellerProducts(sellerId: string): Promise<Product[]>;
  getSellerProductsWithAnalytics(sellerId: string): Promise<(Product & { inquiryCount: number })[]>;
  updateProduct(id: string, data: UpdateProduct): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  incrementProductViews(id: string): Promise<void>;
  incrementProductInquiries(productId: string): Promise<void>;
  flagProduct(id: string, reason: string): Promise<Product>;
  approveProduct(id: string): Promise<Product>;
  
  // Unique product view tracking
  hasViewedProduct(productId: string, viewerId: string): Promise<boolean>;
  recordProductView(productId: string, viewerId: string): Promise<void>;
  recordUniqueProductView(productId: string, viewerId: string): Promise<boolean>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Message operations
  getMessageThread(userId1: string, userId2: string): Promise<Message[]>;
  getMessageThreads(userId: string): Promise<any[]>;
  getTotalUnreadMessageCount(userId: string): Promise<number>;
  createMessage(message: InsertMessage): Promise<Message>;
  getMessage(id: string): Promise<Message | undefined>;
  deleteMessage(id: string, userId: string): Promise<void>;
  markMessagesAsRead(userId: string, fromUserId: string): Promise<void>;
  
  // Enhanced messaging operations
  addMessageReaction(messageId: string, userId: string, reaction: string): Promise<MessageReaction>;
  removeMessageReaction(messageId: string, userId: string): Promise<void>;
  getMessageReactions(messageId: string): Promise<(MessageReaction & { user: User })[]>;
  archiveConversation(userId: string, otherUserId: string): Promise<ArchivedConversation>;
  unarchiveConversation(userId: string, otherUserId: string): Promise<void>;
  getArchivedConversations(userId: string): Promise<(ArchivedConversation & { otherUser: User })[]>;
  isConversationArchived(userId: string, otherUserId: string): Promise<boolean>;
  setDisappearingMessages(userId: string, otherUserId: string, duration: number): Promise<DisappearingMessageSetting>;
  getDisappearingMessageSettings(userId: string, otherUserId: string): Promise<DisappearingMessageSetting | undefined>;
  createReadReceipt(messageId: string, readerId: string): Promise<MessageReadReceipt>;
  getReadReceipts(messageId: string): Promise<(MessageReadReceipt & { reader: User })[]>;
  
  // Review operations
  getUserReviews(userId: string): Promise<Review[]>;
  createReview(review: any): Promise<Review>;
  
  // Watchlist operations
  addToWatchlist(userId: string, productId: string): Promise<Watchlist>;
  getUserWatchlist(userId: string): Promise<Watchlist[]>;
  getWishlistWithProducts(userId: string): Promise<(Watchlist & { product: Product & { seller: User } })[]>;
  removeFromWatchlist(userId: string, productId: string): Promise<void>;
  
  // Report operations
  createReport(report: InsertReport): Promise<any>;
  
  // Wallet operations
  getOrCreateWallet(userId: string): Promise<Wallet>;
  getWallet(userId: string): Promise<Wallet | undefined>;
  updateWalletBalance(userId: string, amount: string, type: 'add' | 'subtract'): Promise<Wallet>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, data: { status: string }): Promise<Transaction>;
  getUserTransactions(walletId: string): Promise<Transaction[]>;
  getUserOrders(userId: string, role: 'buyer' | 'seller'): Promise<Order[]>;
  
  // Welcome bonus operations
  createWelcomeBonus(userId: string, amount: string): Promise<WelcomeBonus>;
  getWelcomeBonus(userId: string): Promise<WelcomeBonus | undefined>;
  
  // Referral operations
  createReferral(referrerId: string, referredUserId: string): Promise<Referral>;
  getUserReferrals(userId: string): Promise<(Referral & { referredUser?: { firstName: string | null; lastName: string | null; email: string; profileImageUrl: string | null } })[]>;
  markReferralPaid(referralId: string): Promise<Referral>;
  
  // Saved search operations
  createSavedSearch(search: InsertSavedSearch): Promise<SavedSearch>;
  getUserSavedSearches(userId: string): Promise<SavedSearch[]>;
  deleteSavedSearch(id: string): Promise<void>;
  
  // Draft product operations
  saveDraft(sellerId: string, data: any): Promise<DraftProduct>;
  getUserDrafts(sellerId: string): Promise<DraftProduct[]>;
  deleteDraft(id: string): Promise<void>;
  
  // Scheduled post operations
  createScheduledPost(post: InsertScheduledPost): Promise<ScheduledPost>;
  getUserScheduledPosts(sellerId: string): Promise<ScheduledPost[]>;
  getPendingScheduledPosts(): Promise<ScheduledPost[]>;
  markScheduledPostPublished(id: string, productId: string): Promise<ScheduledPost>;
  
  // Voice post operations
  createVoicePost(post: any): Promise<VoicePost>;
  getUserVoicePosts(userId: string): Promise<VoicePost[]>;
  
  // Boost request operations
  createBoostRequest(request: InsertBoostRequest): Promise<BoostRequest>;
  getUserBoostRequests(sellerId: string): Promise<BoostRequest[]>;
  getActiveBoosts(): Promise<BoostRequest[]>;
  expireBoost(id: string): Promise<BoostRequest>;
  
  // Dispute operations
  createDispute(dispute: InsertDispute): Promise<Dispute>;
  getUserDisputes(userId: string): Promise<Dispute[]>;
  getAllDisputes(): Promise<Dispute[]>;
  resolveDispute(id: string, resolution: string, resolvedBy: string): Promise<Dispute>;
  
  // Support ticket operations
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  getUserSupportTickets(userId: string): Promise<SupportTicket[]>;
  getAllSupportTickets(): Promise<SupportTicket[]>;
  updateSupportTicket(id: string, data: Partial<SupportTicket>): Promise<SupportTicket>;
  
  // Login streak operations
  getOrCreateLoginStreak(userId: string): Promise<LoginStreak>;
  updateLoginStreak(userId: string, ipAddress?: string): Promise<{ streak: LoginStreak; reward: number; securityWarning?: string }>;
  
  // Seller analytics operations
  getOrCreateSellerAnalytics(sellerId: string): Promise<SellerAnalytics>;
  updateSellerAnalytics(sellerId: string, data: Partial<SellerAnalytics>): Promise<SellerAnalytics>;
  
  // Follow operations
  followUser(followerId: string, followingId: string): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  getFollowers(userId: string): Promise<(Follow & { follower: User })[]>;
  getFollowing(userId: string): Promise<(Follow & { following: User })[]>;
  getFollowerCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  incrementProfileViews(userId: string): Promise<number>;
  getProfileStats(userId: string): Promise<{ likesReceivedCount: number; profileViewsCount: number }>;
  
  // Hostel operations
  createHostel(hostel: InsertHostel & { agentId: string }): Promise<Hostel>;
  getHostel(id: string): Promise<(Hostel & { agent: User }) | undefined>;
  getHostels(filters?: { location?: string; minPrice?: number; maxPrice?: number; minBedrooms?: number; bedrooms?: number }): Promise<Hostel[]>;
  getUserHostels(agentId: string): Promise<Hostel[]>;
  updateHostel(id: string, data: Partial<Hostel>): Promise<Hostel>;
  deleteHostel(id: string): Promise<void>;
  incrementHostelViews(id: string): Promise<void>;
  
  // Event operations
  createEvent(event: InsertEvent & { organizerId: string }): Promise<Event>;
  getEvent(id: string): Promise<(Event & { organizer: User }) | undefined>;
  getEvents(filters?: { eventType?: string; upcoming?: boolean }): Promise<Event[]>;
  getUserEvents(organizerId: string): Promise<Event[]>;
  updateEvent(id: string, data: Partial<Event>): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  incrementEventViews(id: string): Promise<void>;
  purchaseTicket(eventId: string, userId: string): Promise<Event>;
  
  // Escrow operations
  createEscrowTransaction(transaction: InsertEscrowTransaction & { buyerId: string; sellerId: string }): Promise<EscrowTransaction>;
  getEscrowTransaction(id: string): Promise<EscrowTransaction | undefined>;
  getEscrowTransactionWithDetails(id: string): Promise<(EscrowTransaction & { product?: Product; buyer: User; seller: User }) | undefined>;
  getUserEscrowTransactions(userId: string): Promise<EscrowTransaction[]>;
  getUserPurchases(buyerId: string): Promise<(EscrowTransaction & { product?: Product; seller: User })[]>;
  getUserSales(sellerId: string): Promise<(EscrowTransaction & { product?: Product; buyer: User })[]>;
  confirmEscrowByBuyer(id: string): Promise<EscrowTransaction>;
  confirmEscrowBySeller(id: string): Promise<EscrowTransaction>;
  releaseEscrowFunds(id: string): Promise<EscrowTransaction>;
  refundEscrow(id: string): Promise<EscrowTransaction>;
  addToEscrowBalance(sellerId: string, amount: string): Promise<Wallet>;
  getSellerCompletedSalesCount(sellerId: string): Promise<number>;
  lockSecurityDeposit(userId: string, amount: string): Promise<Wallet>;
  
  // Withdrawal operations
  createWithdrawal(withdrawal: InsertWithdrawal & { userId: string }): Promise<Withdrawal>;
  getUserWithdrawals(userId: string): Promise<Withdrawal[]>;
  updateWithdrawal(id: string, data: Partial<Withdrawal>): Promise<Withdrawal>;
  
  // NIN verification operations
  updateNINVerification(userId: string, ninHash: string, vnin: string): Promise<User>;
  
  // Social media update operations
  updateSocialMedia(userId: string, data: { instagramHandle?: string; tiktokHandle?: string; facebookProfile?: string }): Promise<User>;
  
  // Trust badge operations
  awardTrustBadge(userId: string): Promise<User>;
  revokeTrustBadge(userId: string): Promise<User>;
  
  // Referral update operations
  markReferralPurchase(referredUserId: string, purchaseId: string): Promise<void>;
  
  // Leaderboard operations
  getTopSellers(limit?: number): Promise<any[]>;
  getMostTrustedUsers(limit?: number): Promise<any[]>;
  
  // Notification operations
  getUserNotifications(userId: string): Promise<any[]>;
  markNotificationAsRead(id: string, userId: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  deleteNotification(id: string, userId: string): Promise<void>;
  createNotification(data: { userId: string; type: string; title: string; message: string; link?: string; relatedUserId?: string; relatedProductId?: string }): Promise<any>;
  
  // Raw SQL execution for admin metrics
  executeRawSQL<T = any>(query: string, params?: any[]): Promise<T[]>;
  
  // Cart operations
  getCartItems(userId: string): Promise<(CartItem & { product: Product })[]>;
  addToCart(userId: string, productId: string, quantity?: number): Promise<CartItem>;
  updateCartItemQuantity(cartItemId: string, quantity: number): Promise<CartItem>;
  removeFromCart(cartItemId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;
  
  // Game operations
  createGame(game: { gameType: string; player1Id: string; stakeAmount: string; mode?: string }): Promise<Game>;
  getGame(id: string): Promise<(Game & { player1: User; player2: User | null }) | undefined>;
  getAvailableGames(gameType?: string): Promise<(Game & { player1: User })[]>;
  getUserGames(userId: string): Promise<Game[]>;
  joinGame(gameId: string, player2Id: string): Promise<Game>;
  startGame(gameId: string): Promise<Game>;
  completeGame(gameId: string, winnerId: string): Promise<Game>;
  cancelGame(gameId: string): Promise<Game>;
  createGameMatch(match: InsertGameMatch): Promise<GameMatch>;
  getGameMatches(gameId: string): Promise<GameMatch[]>;
  
  // Game score/leaderboard operations
  getOrCreateGameScore(userId: string, gameType: string): Promise<GameScore>;
  updateGameScore(userId: string, gameType: string, won: boolean, score: number, earnings?: string): Promise<GameScore>;
  getLeaderboard(gameType: string, limit?: number): Promise<(GameScore & { user: User })[]>;
  getGlobalLeaderboard(limit?: number): Promise<any[]>;
  
  // Game content operations
  getTriviaQuestions(limit?: number, category?: string): Promise<TriviaQuestion[]>;
  getRandomTriviaQuestion(): Promise<TriviaQuestion | undefined>;
  getTypingTexts(limit?: number): Promise<TypingText[]>;
  getRandomTypingText(): Promise<TypingText | undefined>;
  getPriceGuessProducts(limit?: number): Promise<PriceGuessProduct[]>;
  getRandomPriceGuessProduct(): Promise<PriceGuessProduct | undefined>;
  seedGameContent(): Promise<void>;
  
  // Password reset token operations
  createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenUsed(token: string): Promise<void>;
  deleteExpiredPasswordResetTokens(): Promise<void>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<User>;
  
  // Announcement operations
  createAnnouncement(data: CreateAnnouncementInput & { authorId: string }): Promise<Announcement>;
  getAnnouncement(id: string): Promise<(Announcement & { author: User }) | undefined>;
  getAnnouncements(includeUnpublished?: boolean): Promise<(Announcement & { author: User })[]>;
  updateAnnouncement(id: string, data: UpdateAnnouncementInput): Promise<Announcement>;
  deleteAnnouncement(id: string): Promise<void>;
  incrementAnnouncementViews(id: string): Promise<void>;
  markAnnouncementAsRead(userId: string, announcementId: string): Promise<AnnouncementRead>;
  getUserAnnouncementReads(userId: string): Promise<AnnouncementRead[]>;
  isAnnouncementRead(userId: string, announcementId: string): Promise<boolean>;
  
  // Social post operations ("The Plug")
  getSocialPosts(options?: { authorId?: string; followingOnly?: boolean; userId?: string }): Promise<(SocialPost & { author: User; isLiked?: boolean; isFollowingAuthor?: boolean; isReposted?: boolean })[]>;
  getSocialPostById(postId: string): Promise<SocialPost | undefined>;
  createSocialPost(post: { authorId: string; content: string; images?: string[]; videos?: string[] }): Promise<SocialPost>;
  getSocialPost(id: string): Promise<(SocialPost & { author: User }) | undefined>;
  likeSocialPost(postId: string, userId: string): Promise<SocialPostLike>;
  unlikeSocialPost(postId: string, userId: string): Promise<void>;
  isPostLiked(postId: string, userId: string): Promise<boolean>;
  getPostComments(postId: string): Promise<(SocialPostComment & { author: User })[]>;
  createPostComment(comment: { postId: string; authorId: string; content: string }): Promise<SocialPostComment>;
  deleteSocialPost(postId: string): Promise<void>;
  repostSocialPost(postId: string, userId: string, quoteContent?: string): Promise<SocialPostRepost>;
  unrepostSocialPost(postId: string, userId: string): Promise<void>;
  isPostReposted(postId: string, userId: string): Promise<boolean>;
  getPostReposts(postId: string): Promise<(SocialPostRepost & { reposter: User })[]>;
  
  // Post bookmark operations
  bookmarkPost(userId: string, postId: string): Promise<PostBookmark>;
  unbookmarkPost(userId: string, postId: string): Promise<void>;
  isPostBookmarked(userId: string, postId: string): Promise<boolean>;
  getUserBookmarks(userId: string): Promise<(PostBookmark & { post: SocialPost; author: User })[]>;
  
  // Smart feed algorithm operations  
  getSocialPostsWithAlgorithm(options?: { userId?: string; feedType?: 'for_you' | 'following'; userLat?: number; userLng?: number; hashtag?: string }): Promise<(SocialPost & { author: User; isLiked?: boolean; isFollowingAuthor?: boolean; isReposted?: boolean; engagementScore?: string; authorDistance?: number | null })[]>;
  updatePostEngagementScore(postId: string): Promise<void>;
  incrementPostViews(postId: string): Promise<void>;
  incrementPostShares(postId: string): Promise<void>;
  
  // Unique post view tracking (1 view per user per 24 hours)
  hasViewedPost(postId: string, viewerId: string): Promise<boolean>;
  recordUniquePostView(postId: string, viewerId: string): Promise<boolean>;
  
  // User location operations
  updateUserLocation(userId: string, latitude: string, longitude: string, locationName?: string): Promise<User>;
  updateUserLocationPrivacy(userId: string, privacy: 'exact' | 'area' | 'hidden'): Promise<User>;
  getUserLocation(userId: string): Promise<{ latitude: string | null; longitude: string | null; location: string | null; lastLocationUpdate: Date | null; locationPrivacy: string | null } | undefined>;
  
  // Campus pickup points operations
  getActivePickupPoints(): Promise<CampusPickupPoint[]>;
  getPickupPoint(id: string): Promise<CampusPickupPoint | undefined>;
  getAllPickupPoints(): Promise<CampusPickupPoint[]>;
  
  // Username and system account operations
  getUserByUsername(username: string): Promise<User | undefined>;
  searchUsers(query: string, limit?: number): Promise<Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'username' | 'profileImageUrl'>[]>;
  updateUsername(userId: string, username: string): Promise<User>;
  getSystemAccount(type: string): Promise<User | undefined>;
  createSystemAccount(data: { email: string; username: string; firstName: string; lastName: string; type: string; bio?: string; profileImageUrl?: string }): Promise<User>;
  
  // Enhanced social post operations
  createSocialPostWithOptions(post: { authorId: string; content: string; images?: string[]; videos?: string[]; replyRestriction?: string; mentionedUserIds?: string[]; hashtags?: string[]; isFromSystemAccount?: boolean }): Promise<SocialPost>;
  updateSocialPost(postId: string, data: Partial<SocialPost>): Promise<SocialPost>;
  pinSocialPost(postId: string): Promise<void>;
  unpinSocialPost(postId: string): Promise<void>;
  getUserPinnedPosts(userId: string): Promise<(SocialPost & { author: User })[]>;
  
  // Squad payment operations
  createSquadPayment(payment: InsertSquadPayment): Promise<SquadPayment>;
  getSquadPayment(id: string): Promise<SquadPayment | undefined>;
  getSquadPaymentByReference(transactionReference: string): Promise<SquadPayment | undefined>;
  updateSquadPaymentStatus(transactionReference: string, status: string, paidAt?: Date): Promise<SquadPayment | undefined>;
  getUserSquadPayments(userId: string): Promise<SquadPayment[]>;
  
  // Squad transfer operations
  createSquadTransfer(transfer: InsertSquadTransfer): Promise<SquadTransfer>;
  getSquadTransferByReference(transactionReference: string): Promise<SquadTransfer | undefined>;
  updateSquadTransferStatus(transactionReference: string, status: string, responseMessage?: string, completedAt?: Date): Promise<SquadTransfer | undefined>;
  
  // Negotiation operations
  createNegotiation(negotiation: InsertNegotiation): Promise<Negotiation>;
  getNegotiation(id: string): Promise<Negotiation | undefined>;
  getProductNegotiations(productId: string): Promise<Negotiation[]>;
  getUserNegotiations(userId: string): Promise<Negotiation[]>;
  updateNegotiationStatus(id: string, status: string, data?: Partial<Negotiation>): Promise<Negotiation | undefined>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  getBuyerOrders(buyerId: string): Promise<Order[]>;
  getSellerOrders(sellerId: string): Promise<Order[]>;
  updateOrderStatus(orderId: string, status: string, changedBy: string, notes?: string): Promise<Order>;
  addOrderStatusHistory(history: InsertOrderStatusHistory): Promise<OrderStatusHistory>;
  getOrderStatusHistory(orderId: string): Promise<OrderStatusHistory[]>;
  
  // User relationship operations (block/mute/report)
  blockUser(blockerId: string, blockedId: string): Promise<UserBlock>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  muteUser(muterId: string, mutedId: string): Promise<UserMute>;
  unmuteUser(muterId: string, mutedId: string): Promise<void>;
  isUserBlocked(userId: string, targetId: string): Promise<boolean>;
  isUserMuted(userId: string, targetId: string): Promise<boolean>;
  getBlockedUsers(userId: string): Promise<(UserBlock & { blockedUser: User })[]>;
  getMutedUsers(userId: string): Promise<(UserMute & { mutedUser: User })[]>;
  createUserReport(data: InsertUserReport): Promise<UserReport>;
  reportUser(reporterId: string, reportedId: string, reason: string, description: string): Promise<UserReport>;
  getUserRelationship(userId: string, targetId: string): Promise<{ isBlocked: boolean; isMuted: boolean; isBlockedByTarget: boolean }>;
  
  // Social post report operations
  createSocialPostReport(postId: string, reporterId: string, reason: string, description?: string): Promise<SocialPostReport>;
  getSocialPostReports(postId: string): Promise<SocialPostReport[]>;
  getPostReportCount(postId: string): Promise<number>;
  hasUserReportedPost(postId: string, userId: string): Promise<boolean>;
  hideSocialPost(postId: string): Promise<void>;
  
  // Social post reaction operations
  reactToPost(postId: string, userId: string, reactionType: string): Promise<{ action: 'added' | 'updated' | 'removed' }>;
  getPostReaction(postId: string, userId: string): Promise<string | undefined>;
  
  // Poll operations
  createSocialPostWithPoll(post: { authorId: string; content: string; pollOptions: string[]; pollDuration: number }): Promise<SocialPost>;
  voteOnPoll(postId: string, userId: string, optionId: string): Promise<{ error?: string }>;
  
  // VTU (Virtual Top-Up) operations
  getVtuPlans(network?: string): Promise<VtuPlan[]>;
  getAllVtuPlans(): Promise<VtuPlan[]>;
  getVtuPlan(id: string): Promise<VtuPlan | undefined>;
  getVtuPlanByNetworkAndDataAmount(network: string, dataAmount: string): Promise<VtuPlan | undefined>;
  createVtuPlan(data: InsertVtuPlan): Promise<VtuPlan>;
  updateVtuPlan(id: string, data: Partial<VtuPlan>): Promise<VtuPlan>;
  upsertVtuPlan(plan: InsertVtuPlan): Promise<VtuPlan>;
  deactivateAllVtuPlans(): Promise<void>;
  createVtuTransaction(data: InsertVtuTransaction): Promise<VtuTransaction>;
  updateVtuTransaction(id: string, data: Partial<VtuTransaction>): Promise<VtuTransaction>;
  getUserVtuTransactions(userId: string, filters?: { status?: string; network?: string; startDate?: Date; endDate?: Date }): Promise<VtuTransaction[]>;
  
  // VTU Beneficiaries operations
  getUserBeneficiaries(userId: string): Promise<VtuBeneficiary[]>;
  getBeneficiary(id: string): Promise<VtuBeneficiary | undefined>;
  createBeneficiary(data: InsertVtuBeneficiary): Promise<VtuBeneficiary>;
  updateBeneficiary(id: string, data: Partial<VtuBeneficiary>): Promise<VtuBeneficiary>;
  deleteBeneficiary(id: string): Promise<void>;
  updateBeneficiaryUsage(id: string): Promise<void>;
  
  // User Settings operations
  getOrCreateUserSettings(userId: string): Promise<UserSettings>;
  updateUserSettings(userId: string, data: Partial<UserSettings>): Promise<UserSettings>;
  requestAccountDeletion(userId: string): Promise<UserSettings>;
  cancelAccountDeletion(userId: string): Promise<UserSettings>;
  
  // Sponsored Ads operations
  getActiveSponsoredAds(type?: string): Promise<SponsoredAd[]>;
  createSponsoredAd(data: InsertSponsoredAd): Promise<SponsoredAd>;
  recordAdImpression(adId: string): Promise<void>;
  recordAdClick(adId: string): Promise<void>;
  
  // Platform Settings operations
  getAllPlatformSettings(): Promise<PlatformSetting[]>;
  getPlatformSetting(key: string): Promise<PlatformSetting | undefined>;
  updatePlatformSetting(key: string, value: string, updatedBy?: string): Promise<PlatformSetting>;
  
  // KYC Verification operations
  createKycVerification(userId: string): Promise<KycVerification>;
  getKycVerification(userId: string): Promise<KycVerification | undefined>;
  getKycVerificationById(id: string): Promise<KycVerification | undefined>;
  updateKycVerification(id: string, data: Partial<KycVerification>): Promise<KycVerification>;
  getPendingKycVerifications(): Promise<KycVerification[]>;
  getUserKycVerifications(userId: string): Promise<KycVerification[]>;
  
  // Vacation mode operations
  hideAllUserProducts(userId: string): Promise<void>;
  showAllUserProducts(userId: string): Promise<void>;
  
  // Scheduled VTU Purchase operations
  getUserScheduledPurchases(userId: string): Promise<ScheduledVtuPurchase[]>;
  getScheduledPurchase(id: string): Promise<ScheduledVtuPurchase | undefined>;
  createScheduledPurchase(data: InsertScheduledVtuPurchase): Promise<ScheduledVtuPurchase>;
  updateScheduledPurchase(id: string, data: Partial<ScheduledVtuPurchase>): Promise<ScheduledVtuPurchase>;
  deleteScheduledPurchase(id: string): Promise<void>;
  getActiveScheduledPurchases(): Promise<(ScheduledVtuPurchase & { user: User })[]>;
  pauseScheduledPurchase(id: string, reason?: string): Promise<ScheduledVtuPurchase>;
  
  // Gift Data operations
  getGiftsByUser(userId: string): Promise<GiftData[]>;
  getGiftByCode(code: string): Promise<GiftData | undefined>;
  createGiftData(data: InsertGiftData): Promise<GiftData>;
  claimGiftData(giftId: string, claimerId: string): Promise<GiftData>;
  
  // Reward Points operations
  getOrCreateRewardPoints(userId: string): Promise<RewardPoints>;
  addRewardPoints(userId: string, points: number, description: string, referenceId?: string, referenceType?: string): Promise<RewardTransaction>;
  redeemRewardPoints(userId: string, points: number, description: string): Promise<RewardTransaction>;
  getRewardTransactions(userId: string, limit?: number): Promise<RewardTransaction[]>;
  updateRewardTier(userId: string): Promise<RewardPoints>;
  
  // Bill Payment operations
  createBillPayment(data: InsertBillPayment): Promise<BillPayment>;
  updateBillPayment(id: string, data: Partial<BillPayment>): Promise<BillPayment>;
  getUserBillPayments(userId: string): Promise<BillPayment[]>;
  
  // Story operations
  createStory(data: { authorId: string; type: "image" | "video" | "text"; mediaUrl?: string; textContent?: string; backgroundColor?: string; fontStyle?: string }): Promise<Story>;
  getStory(id: string): Promise<(Story & { author: User }) | undefined>;
  getActiveStories(userId: string): Promise<(Story & { author: User; hasViewed: boolean })[]>;
  getUserActiveStories(userId: string): Promise<(Story & { author: User })[]>;
  deleteStory(id: string): Promise<void>;
  viewStory(storyId: string, viewerId: string): Promise<StoryView>;
  hasViewedStory(storyId: string, viewerId: string): Promise<boolean>;
  getStoryViews(storyId: string): Promise<(StoryView & { viewer: User })[]>;
  reactToStory(storyId: string, reactorId: string, reaction: string): Promise<StoryReaction>;
  getStoryReactions(storyId: string): Promise<(StoryReaction & { reactor: User })[]>;
  replyToStory(storyId: string, senderId: string, content: string): Promise<StoryReply>;
  getStoryReplies(storyId: string): Promise<(StoryReply & { sender: User })[]>;
  getUsersWithActiveStories(currentUserId: string): Promise<{ user: User; storyCount: number; hasUnviewed: boolean; latestStoryAt: Date }[]>;
  incrementStoryViews(storyId: string): Promise<void>;
  incrementStoryLikes(storyId: string): Promise<void>;
  decrementStoryLikes(storyId: string): Promise<void>;
  
  // Confession operations
  createConfession(data: { authorId?: string; content: string; category?: string; isAnonymous?: boolean; mood?: string; hasContentWarning?: boolean }): Promise<Confession>;
  getConfession(id: string): Promise<(Confession & { author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null }) | undefined>;
  getConfessions(options?: { category?: string; status?: string; page?: number; limit?: number }): Promise<{ confessions: Confession[]; total: number }>;
  getTrendingConfessions(limit?: number): Promise<Confession[]>;
  deleteConfession(id: string): Promise<void>;
  approveConfession(id: string, moderatedBy: string): Promise<Confession>;
  rejectConfession(id: string, moderatedBy: string): Promise<Confession>;
  flagConfession(id: string): Promise<Confession>;
  autoApproveOldConfessions(): Promise<number>;
  
  // Unique confession view tracking (1 view per user per 24 hours)
  hasViewedConfession(confessionId: string, viewerId: string): Promise<boolean>;
  recordUniqueConfessionView(confessionId: string, viewerId: string): Promise<boolean>;
  incrementConfessionViews(confessionId: string): Promise<void>;
  
  // Confession vote operations
  voteConfession(confessionId: string, voterId: string, voteType: 'like' | 'dislike'): Promise<ConfessionVote>;
  removeVote(confessionId: string, voterId: string): Promise<void>;
  getUserVote(confessionId: string, voterId: string): Promise<ConfessionVote | undefined>;
  
  // Confession comment operations
  getConfessionComments(confessionId: string): Promise<(ConfessionComment & { author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null })[]>;
  createConfessionComment(data: { confessionId: string; authorId?: string; content: string; isAnonymous?: boolean; parentId?: string }): Promise<ConfessionComment>;
  deleteConfessionComment(id: string): Promise<void>;
  
  // Confession report operations
  createConfessionReport(data: { confessionId: string; reporterId: string; reason: string; description?: string }): Promise<any>;
  getConfessionReports(confessionId: string): Promise<any[]>;
  
  // Confession reaction operations
  addConfessionReaction(confessionId: string, userId: string, reactionType: string): Promise<{ added: boolean; removed: boolean; reactions: any }>;
  getUserConfessionReactions(confessionId: string, userId: string): Promise<string[]>;
  
  // Me Too operations
  getUserMeToo(confessionId: string, userId: string): Promise<{ id: string } | undefined>;
  toggleMeToo(confessionId: string, userId: string): Promise<{ meTooCount: number; userMeToo: boolean }>;

  // Community operations
  createCommunity(data: { name: string; slug: string; description?: string; iconUrl?: string; coverUrl?: string; type?: "public" | "private" | "invite_only"; category?: string; rules?: string[]; ownerId: string }): Promise<Community>;
  getCommunity(id: string): Promise<(Community & { owner: User }) | undefined>;
  getCommunityBySlug(slug: string): Promise<(Community & { owner: User }) | undefined>;
  getPublicCommunities(): Promise<(Community & { owner: User })[]>;
  getUserJoinedCommunities(userId: string): Promise<(Community & { owner: User; membership: CommunityMember })[]>;
  updateCommunity(id: string, data: Partial<Community>): Promise<Community>;
  deleteCommunity(id: string): Promise<void>;
  
  // Community member operations
  joinCommunity(communityId: string, userId: string): Promise<CommunityMember>;
  leaveCommunity(communityId: string, userId: string): Promise<void>;
  getCommunityMember(communityId: string, userId: string): Promise<CommunityMember | undefined>;
  getCommunityMembers(communityId: string): Promise<(CommunityMember & { user: User })[]>;
  updateMemberRole(communityId: string, userId: string, role: "member" | "moderator" | "admin" | "owner"): Promise<CommunityMember>;
  banMember(communityId: string, userId: string, reason: string, until?: Date): Promise<CommunityMember>;
  
  // Community post operations
  createCommunityPost(data: { communityId: string; authorId: string; title?: string; content: string; images?: string[] }): Promise<CommunityPost>;
  getCommunityPost(id: string): Promise<(CommunityPost & { author: User; community: Community }) | undefined>;
  getCommunityPosts(communityId: string): Promise<(CommunityPost & { author: User; isLiked?: boolean })[]>;
  updateCommunityPost(id: string, data: Partial<CommunityPost>): Promise<CommunityPost>;
  deleteCommunityPost(id: string): Promise<void>;
  pinCommunityPost(id: string, isPinned: boolean): Promise<CommunityPost>;
  lockPost(id: string, isLocked: boolean): Promise<CommunityPost>;
  
  // Community post like operations
  likeCommunityPost(postId: string, userId: string): Promise<CommunityPostLike>;
  unlikeCommunityPost(postId: string, userId: string): Promise<void>;
  hasLikedCommunityPost(postId: string, userId: string): Promise<boolean>;
  
  // Community post comment operations
  createCommunityPostComment(data: { postId: string; authorId: string; content: string; parentId?: string }): Promise<CommunityPostComment>;
  getCommunityPostComments(postId: string): Promise<(CommunityPostComment & { author: User })[]>;
  deleteCommunityPostComment(id: string): Promise<void>;

  // Game Room operations
  createGameRoom(data: { hostId: string; gameType: string; stakeAmount?: string; maxPlayers?: number; isPrivate?: boolean; password?: string; settings?: any }): Promise<GameRoom>;
  getGameRoom(id: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] }) | undefined>;
  getGameRoomByCode(code: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] }) | undefined>;
  getAvailableGameRooms(gameType?: string): Promise<(GameRoom & { host: User; players: (GameRoomPlayer & { user: User })[] })[]>;
  getUserGameRooms(userId: string): Promise<GameRoom[]>;
  updateGameRoom(id: string, data: Partial<GameRoom>): Promise<GameRoom>;
  deleteGameRoom(id: string): Promise<void>;
  
  // Game Room Player operations
  joinGameRoom(roomId: string, userId: string, password?: string): Promise<GameRoomPlayer>;
  leaveGameRoom(roomId: string, userId: string): Promise<void>;
  kickPlayerFromRoom(roomId: string, hostId: string, userId: string): Promise<void>;
  togglePlayerReady(roomId: string, userId: string): Promise<GameRoomPlayer>;
  updatePlayerState(roomId: string, userId: string, playerState: any): Promise<GameRoomPlayer>;
  getGameRoomPlayer(roomId: string, userId: string): Promise<GameRoomPlayer | undefined>;
  getGameRoomPlayers(roomId: string): Promise<(GameRoomPlayer & { user: User })[]>;
  
  // Game Room Chat operations
  createGameChatMessage(roomId: string, senderId: string, content: string, type?: string): Promise<GameChatMessage>;
  getGameRoomChatMessages(roomId: string, limit?: number): Promise<(GameChatMessage & { sender: User })[]>;
  
  // Game State operations
  updateGameState(roomId: string, gameState: any): Promise<GameRoom>;
  startGameRoom(roomId: string): Promise<GameRoom>;
  endGameRoom(roomId: string, winnerId?: string, results?: any): Promise<GameRoom>;

  // Secret Message Link operations
  createSecretMessageLink(userId: string, data: { title?: string; backgroundColor?: string }): Promise<SecretMessageLink>;
  getUserSecretMessageLinks(userId: string): Promise<SecretMessageLink[]>;
  getSecretMessageLinkByCode(code: string): Promise<SecretMessageLink | undefined>;
  getSecretMessageLink(id: string): Promise<SecretMessageLink | undefined>;
  deleteSecretMessageLink(id: string): Promise<void>;
  toggleSecretMessageLink(id: string, isActive: boolean): Promise<SecretMessageLink>;
  
  // Secret Message operations
  createSecretMessage(linkId: string, content: string, mood?: string, senderHint?: string): Promise<SecretMessage>;
  getSecretMessagesForUser(userId: string): Promise<(SecretMessage & { link: SecretMessageLink })[]>;
  markSecretMessageRead(id: string): Promise<SecretMessage>;
  deleteSecretMessage(id: string): Promise<void>;
  getUnreadSecretMessageCount(userId: string): Promise<number>;

  // Email verification operations
  createEmailVerificationToken(userId: string): Promise<{ token: string; code: string }>;
  verifyEmailToken(token: string): Promise<boolean>;
  verifyEmailCode(userId: string, code: string): Promise<boolean>;
  markUserEmailVerified(userId: string): Promise<void>;
  isUserEmailVerified(userId: string): Promise<boolean>;

  // Study Materials operations
  getStudyMaterials(filters?: { level?: string; faculty?: string; courseCode?: string; materialType?: string; search?: string }): Promise<(StudyMaterial & { uploader: User })[]>;
  getStudyMaterial(id: string): Promise<(StudyMaterial & { uploader: User }) | undefined>;
  createStudyMaterial(data: Partial<InsertStudyMaterial> & { uploaderId: string; fileUrl: string }): Promise<StudyMaterial>;
  updateStudyMaterial(id: string, data: Partial<StudyMaterial>): Promise<StudyMaterial>;
  deleteStudyMaterial(id: string): Promise<void>;
  purchaseStudyMaterial(materialId: string, buyerId: string, amount: string): Promise<StudyMaterialPurchase>;
  hasUserPurchasedMaterial(materialId: string, userId: string): Promise<boolean>;
  getUserStudyMaterials(userId: string): Promise<StudyMaterial[]>;
  incrementMaterialViews(id: string): Promise<void>;
  incrementMaterialDownloads(id: string): Promise<void>;
  rateStudyMaterial(materialId: string, userId: string, rating: number, review?: string): Promise<StudyMaterialRating>;
  getMaterialRatings(materialId: string): Promise<(StudyMaterialRating & { user: User })[]>;

  // Reseller operations
  getResellerSite(userId: string): Promise<ResellerSite | undefined>;
  getResellerSiteById(id: string): Promise<ResellerSite | undefined>;
  getResellerSiteBySubdomain(subdomain: string): Promise<ResellerSite | undefined>;
  createResellerSite(data: { userId: string; tier: "starter" | "business" | "enterprise"; siteName: string; subdomain: string; siteDescription?: string; contactEmail?: string; contactPhone?: string; whatsappNumber?: string; businessName?: string; businessAddress?: string }): Promise<ResellerSite>;
  updateResellerSite(id: string, data: Partial<ResellerSite>): Promise<ResellerSite>;
  getResellerStats(resellerId: string): Promise<{ totalRevenue: string; totalProfit: string; totalTransactions: number; activeCustomers: number }>;
  getResellerTransactions(resellerId: string, options?: { limit?: number; offset?: number; status?: string }): Promise<ResellerTransaction[]>;
  createResellerTransaction(data: { resellerId: string; customerPhone?: string; customerEmail?: string; serviceType: string; serviceId?: string; amount: string; costPrice: string; resellerProfit: string; platformFee: string; status?: string; reference?: string }): Promise<ResellerTransaction>;
  updateResellerTransaction(id: string, data: Partial<ResellerTransaction>): Promise<ResellerTransaction>;
  getResellerCustomers(resellerId: string): Promise<ResellerCustomer[]>;
  getOrCreateResellerCustomer(resellerId: string, phone?: string, email?: string, name?: string): Promise<ResellerCustomer>;
  updateResellerCustomer(id: string, data: Partial<ResellerCustomer>): Promise<ResellerCustomer>;
  getResellerPricing(resellerId: string): Promise<ResellerPricing[]>;
  setResellerPricing(data: { resellerId: string; serviceType: string; serviceId: string; costPrice: string; sellingPrice: string; profitMargin: string }): Promise<ResellerPricing>;
  deleteResellerPricing(id: string): Promise<void>;

  // Reseller withdrawal operations
  createResellerWithdrawal(data: { resellerId: string; amount: string; bankName: string; accountNumber: string; accountName: string; status?: "pending" | "processing" }): Promise<ResellerWithdrawal>;
  getResellerWithdrawals(resellerId: string): Promise<ResellerWithdrawal[]>;
  getAllResellerWithdrawals(): Promise<(ResellerWithdrawal & { reseller: ResellerSite })[]>;
  getResellerWithdrawalById(id: string): Promise<ResellerWithdrawal | undefined>;
  updateResellerWithdrawalStatus(id: string, status: "pending" | "processing" | "completed" | "failed" | "rejected", adminNote?: string, processedBy?: string): Promise<ResellerWithdrawal>;
  getResellerWithdrawnAmount(resellerId: string): Promise<string>;

  // Transaction PIN operations
  setTransactionPin(userId: string, hashedPin: string): Promise<User>;
  getTransactionPin(userId: string): Promise<{ transactionPin: string | null; transactionPinSet: boolean | null; pinAttempts: number | null; pinLockUntil: Date | null } | undefined>;
  incrementPinAttempts(userId: string): Promise<number>;
  resetPinAttempts(userId: string): Promise<void>;
  lockPin(userId: string, lockUntil: Date): Promise<void>;
  isUserPinLocked(userId: string): Promise<boolean>;

  // Flash Sales operations
  createFlashSale(data: InsertFlashSale): Promise<FlashSale>;
  getFlashSale(id: string): Promise<(FlashSale & { product: Product & { seller: User } }) | undefined>;
  getActiveFlashSales(): Promise<(FlashSale & { product: Product & { seller: User } })[]>;
  getUpcomingFlashSales(): Promise<(FlashSale & { product: Product & { seller: User } })[]>;
  getAllFlashSales(): Promise<(FlashSale & { product: Product & { seller: User } })[]>;
  updateFlashSale(id: string, data: UpdateFlashSale): Promise<FlashSale | undefined>;
  deleteFlashSale(id: string): Promise<void>;
  incrementFlashSaleSold(id: string): Promise<FlashSale | undefined>;
  deactivateExpiredFlashSales(): Promise<void>;

  // Trust & Verification operations
  submitStudentVerification(userId: string, data: SubmitStudentVerification): Promise<StudentVerificationRequest>;
  getStudentVerification(userId: string): Promise<StudentVerificationRequest | undefined>;
  getStudentVerificationById(id: string): Promise<(StudentVerificationRequest & { user: User }) | undefined>;
  getPendingStudentVerifications(): Promise<(StudentVerificationRequest & { user: User })[]>;
  approveStudentVerification(id: string, adminId: string, note?: string): Promise<StudentVerificationRequest>;
  rejectStudentVerification(id: string, adminId: string, reason: string): Promise<StudentVerificationRequest>;
  
  // User badges operations
  getUserBadges(userId: string): Promise<UserBadge[]>;
  awardBadge(userId: string, badgeType: BadgeType, expiresAt?: Date): Promise<UserBadge>;
  revokeBadge(userId: string, badgeType: BadgeType): Promise<void>;
  hasBadge(userId: string, badgeType: BadgeType): Promise<boolean>;
  
  // Tier calculation operations
  recalculateSellerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }>;
  recalculateBuyerTier(userId: string): Promise<{ tier: string; badgeAwarded?: BadgeType }>;
  
  // Product authentication operations
  submitProductAuthentication(productId: string, requesterId: string, data?: SubmitProductAuthentication): Promise<ProductAuthentication>;
  getProductAuthentication(productId: string): Promise<ProductAuthentication | undefined>;
  getProductAuthenticationById(id: string): Promise<(ProductAuthentication & { product: Product; requester: User }) | undefined>;
  getPendingProductAuthentications(): Promise<(ProductAuthentication & { product: Product; requester: User })[]>;
  updateProductAuthentication(id: string, status: "pending" | "verified" | "rejected", verifierId: string, notes?: string): Promise<ProductAuthentication>;

  // Location operations - User Locations
  saveUserLocation(userId: string, data: InsertUserLocation): Promise<UserLocation>;
  getUserLocations(userId: string): Promise<UserLocation[]>;
  getDefaultUserLocation(userId: string): Promise<UserLocation | undefined>;
  deleteUserLocation(id: string, userId: string): Promise<void>;
  setDefaultUserLocation(id: string, userId: string): Promise<UserLocation>;
  updateLocationPrivacy(userId: string, enabled: boolean): Promise<User>;

  // Location operations - Campus Pickup Points
  createPickupPoint(data: InsertCampusPickupPoint): Promise<CampusPickupPoint>;
  getPickupPoints(campusZone?: string): Promise<CampusPickupPoint[]>;
  getPickupPoint(id: string): Promise<CampusPickupPoint | undefined>;
  updatePickupPoint(id: string, data: UpdateCampusPickupPoint): Promise<CampusPickupPoint>;
  deletePickupPoint(id: string): Promise<void>;

  // Location operations - Product Location
  setProductLocationOverride(productId: string, data: InsertProductLocationOverride): Promise<ProductLocationOverride>;
  getProductLocation(productId: string): Promise<ProductLocationOverride | undefined>;
  getProductsByDistance(lat: number, lon: number, radiusKm: number, limit: number): Promise<(Product & { seller: User; distanceKm?: number })[]>;

  // Promotional Flash Sales operations
  createPromoFlashSale(data: InsertPromoFlashSale): Promise<PromoFlashSale>;
  getPromoFlashSales(filters?: { status?: string; sellerId?: string }): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number })[]>;
  getActivePromoFlashSales(): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number })[]>;
  getPromoFlashSale(id: string): Promise<(PromoFlashSale & { product: Product; seller: User; timeRemaining?: number }) | undefined>;
  updatePromoFlashSale(id: string, data: UpdatePromoFlashSale): Promise<PromoFlashSale | undefined>;
  cancelPromoFlashSale(id: string): Promise<PromoFlashSale | undefined>;
  processPromoFlashSalePurchase(flashSaleId: string, quantity: number): Promise<PromoFlashSale | undefined>;
  updateExpiredPromoFlashSales(): Promise<void>;

  // Bundle Deals operations
  createBundleDeal(data: InsertBundleDeal): Promise<BundleDeal>;
  getBundleDeals(filters?: { status?: string }): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[]; seller: User })[]>;
  getSellerBundleDeals(sellerId: string): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[] })[]>;
  getBundleDeal(id: string): Promise<(BundleDeal & { items: (BundleDealItem & { product: Product })[]; seller: User }) | undefined>;
  updateBundleDeal(id: string, data: UpdateBundleDeal): Promise<BundleDeal | undefined>;
  addBundleItem(data: InsertBundleDealItem): Promise<BundleDealItem>;
  removeBundleItem(itemId: string): Promise<void>;
  purchaseBundle(bundleId: string, userId: string): Promise<BundleDeal | undefined>;
  updateExpiredBundleDeals(): Promise<void>;

  // Group Buys operations
  createGroupBuy(data: InsertGroupBuy): Promise<GroupBuy>;
  getGroupBuys(filters?: { status?: string; sellerId?: string }): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number })[]>;
  getActiveGroupBuys(): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number })[]>;
  getGroupBuy(id: string): Promise<(GroupBuy & { product: Product; seller: User; participants: (GroupBuyParticipant & { user: User })[]; timeRemaining?: number }) | undefined>;
  joinGroupBuy(groupBuyId: string, userId: string, quantity: number): Promise<GroupBuyParticipant>;
  leaveGroupBuy(groupBuyId: string, userId: string): Promise<void>;
  closeGroupBuy(groupBuyId: string): Promise<GroupBuy | undefined>;
  updateExpiredGroupBuys(): Promise<void>;

  // Emergency Sales operations
  createEmergencySale(data: InsertEmergencySale): Promise<EmergencySale>;
  getEmergencySales(filters?: { status?: string; urgencyLevel?: string; reason?: string }): Promise<(EmergencySale & { product: Product; seller: User })[]>;
  getActiveEmergencySales(): Promise<(EmergencySale & { product: Product; seller: User })[]>;
  getEmergencySale(id: string): Promise<(EmergencySale & { product: Product; seller: User }) | undefined>;
  updateEmergencySale(id: string, data: UpdateEmergencySale): Promise<EmergencySale | undefined>;
  markEmergencySold(id: string): Promise<EmergencySale | undefined>;
  updateExpiredEmergencySales(): Promise<void>;

  // Seasonal Guides operations
  createSeasonalGuide(data: InsertSeasonalGuide): Promise<SeasonalGuide>;
  getSeasonalGuides(includeInactive?: boolean): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] })[]>;
  getActiveSeasonalGuides(): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] })[]>;
  getSeasonalGuide(id: string): Promise<(SeasonalGuide & { items: (SeasonalGuideItem & { product?: Product })[] }) | undefined>;
  updateSeasonalGuide(id: string, data: UpdateSeasonalGuide): Promise<SeasonalGuide | undefined>;
  addSeasonalGuideItem(data: InsertSeasonalGuideItem): Promise<SeasonalGuideItem>;
  removeSeasonalGuideItem(itemId: string): Promise<void>;

  // Media/Entertainment operations
  getAllMedia(): Promise<any[]>;
  getMediaById(id: string): Promise<any | undefined>;
  getMediaBySlug(slug: string): Promise<any | undefined>;
  createMedia(data: any): Promise<any>;
  updateMedia(id: string, data: any): Promise<any | undefined>;
  deleteMedia(id: string): Promise<void>;
}
