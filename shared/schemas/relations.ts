import { relations } from "drizzle-orm";
import {
  users,
  wallets,
  transactions,
  referrals,
  welcomeBonuses,
  products,
  productViews,
  categories,
  reviews,
  watchlist,
  draftProducts,
  boostRequests,
  supportTickets,
  loginStreaks,
  messages,
  novels,
  chapters,
  readingProgress,
  novelBookmarks,
  novelLikes,
  novelRatings,
  chapterComments,
  chapterCommentLikes,
  chapterUnlocks,
} from './tables';

export const usersRelations = relations(users, ({ one, many }) => ({
  products: many(products),
  givenReviews: many(reviews, { relationName: "givenReviews" }),
  receivedReviews: many(reviews, { relationName: "receivedReviews" }),
  watchlist: many(watchlist),
  wallet: one(wallets),
  loginStreak: one(loginStreaks),
  welcomeBonus: one(welcomeBonuses),
  referralsMade: many(referrals, { relationName: "referralsMade" }),
  referralsReceived: many(referrals, { relationName: "referralsReceived" }),
  draftProducts: many(draftProducts),
  boostRequests: many(boostRequests),
  supportTickets: many(supportTickets),
  sentMessages: many(messages, { relationName: "sentMessages" }),
  receivedMessages: many(messages, { relationName: "receivedMessages" }),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(users, {
    fields: [products.sellerId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  productMessages: many(messages),
  reviews: many(reviews),
  watchlist: many(watchlist),
  views: many(productViews),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
    relationName: "givenReviews",
  }),
  reviewedUser: one(users, {
    fields: [reviews.reviewedUserId],
    references: [users.id],
    relationName: "receivedReviews",
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));

export const watchlistRelations = relations(watchlist, ({ one }) => ({
  user: one(users, {
    fields: [watchlist.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [watchlist.productId],
    references: [products.id],
  }),
}));

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, {
    fields: [wallets.userId],
    references: [users.id],
  }),
  transactions: many(transactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  wallet: one(wallets, {
    fields: [transactions.walletId],
    references: [wallets.id],
  }),
}));

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
    relationName: "referralsMade",
  }),
  referredUser: one(users, {
    fields: [referrals.referredId],
    references: [users.id],
    relationName: "referralsReceived",
  }),
}));

export const welcomeBonusesRelations = relations(welcomeBonuses, ({ one }) => ({
  user: one(users, {
    fields: [welcomeBonuses.userId],
    references: [users.id],
  }),
}));

export const draftProductsRelations = relations(draftProducts, ({ one }) => ({
  seller: one(users, {
    fields: [draftProducts.sellerId],
    references: [users.id],
  }),
}));

export const boostRequestsRelations = relations(boostRequests, ({ one }) => ({
  product: one(products, {
    fields: [boostRequests.productId],
    references: [products.id],
  }),
  seller: one(users, {
    fields: [boostRequests.sellerId],
    references: [users.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
}));

export const loginStreaksRelations = relations(loginStreaks, ({ one }) => ({
  user: one(users, {
    fields: [loginStreaks.userId],
    references: [users.id],
  }),
}));

// Library domain relations
export const novelsRelations = relations(novels, ({ one, many }) => ({
  author: one(users, {
    fields: [novels.authorId],
    references: [users.id],
  }),
  chapters: many(chapters),
  bookmarks: many(novelBookmarks),
  likes: many(novelLikes),
  ratings: many(novelRatings),
  readingProgress: many(readingProgress),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  novel: one(novels, {
    fields: [chapters.novelId],
    references: [novels.id],
  }),
  comments: many(chapterComments),
  unlocks: many(chapterUnlocks),
  readingProgress: many(readingProgress),
}));

export const readingProgressRelations = relations(readingProgress, ({ one }) => ({
  user: one(users, {
    fields: [readingProgress.userId],
    references: [users.id],
  }),
  novel: one(novels, {
    fields: [readingProgress.novelId],
    references: [novels.id],
  }),
  currentChapter: one(chapters, {
    fields: [readingProgress.currentChapterId],
    references: [chapters.id],
  }),
}));

export const novelBookmarksRelations = relations(novelBookmarks, ({ one }) => ({
  user: one(users, {
    fields: [novelBookmarks.userId],
    references: [users.id],
  }),
  novel: one(novels, {
    fields: [novelBookmarks.novelId],
    references: [novels.id],
  }),
}));

export const novelLikesRelations = relations(novelLikes, ({ one }) => ({
  user: one(users, {
    fields: [novelLikes.userId],
    references: [users.id],
  }),
  novel: one(novels, {
    fields: [novelLikes.novelId],
    references: [novels.id],
  }),
}));

export const novelRatingsRelations = relations(novelRatings, ({ one }) => ({
  user: one(users, {
    fields: [novelRatings.userId],
    references: [users.id],
  }),
  novel: one(novels, {
    fields: [novelRatings.novelId],
    references: [novels.id],
  }),
}));

export const chapterCommentsRelations = relations(chapterComments, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [chapterComments.chapterId],
    references: [chapters.id],
  }),
  user: one(users, {
    fields: [chapterComments.userId],
    references: [users.id],
  }),
  parent: one(chapterComments, {
    fields: [chapterComments.parentId],
    references: [chapterComments.id],
    relationName: "commentReplies",
  }),
  replies: many(chapterComments, { relationName: "commentReplies" }),
  likes: many(chapterCommentLikes),
}));

export const chapterCommentLikesRelations = relations(chapterCommentLikes, ({ one }) => ({
  comment: one(chapterComments, {
    fields: [chapterCommentLikes.commentId],
    references: [chapterComments.id],
  }),
  user: one(users, {
    fields: [chapterCommentLikes.userId],
    references: [users.id],
  }),
}));

export const chapterUnlocksRelations = relations(chapterUnlocks, ({ one }) => ({
  user: one(users, {
    fields: [chapterUnlocks.userId],
    references: [users.id],
  }),
  chapter: one(chapters, {
    fields: [chapterUnlocks.chapterId],
    references: [chapters.id],
  }),
}));
