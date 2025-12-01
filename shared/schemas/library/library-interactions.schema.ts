import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { novels } from './novels.schema';
import { chapters } from './chapters.schema';

export const novelBookmarks = pgTable("novel_bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  novelId: varchar("novel_id").notNull().references(() => novels.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_novel_bookmarks_user").on(table.userId),
  index("idx_novel_bookmarks_novel").on(table.novelId),
  unique("uq_novel_bookmarks_user_novel").on(table.userId, table.novelId),
]);

export const novelLikes = pgTable("novel_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  novelId: varchar("novel_id").notNull().references(() => novels.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_novel_likes_user").on(table.userId),
  index("idx_novel_likes_novel").on(table.novelId),
  unique("uq_novel_likes_user_novel").on(table.userId, table.novelId),
]);

export const novelRatings = pgTable("novel_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  novelId: varchar("novel_id").notNull().references(() => novels.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_novel_ratings_user").on(table.userId),
  index("idx_novel_ratings_novel").on(table.novelId),
  index("idx_novel_ratings_rating").on(table.rating),
  unique("uq_novel_ratings_user_novel").on(table.userId, table.novelId),
]);

export const chapterComments = pgTable("chapter_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull().references(() => chapters.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  parentId: varchar("parent_id"),
  likesCount: integer("likes_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_chapter_comments_chapter").on(table.chapterId),
  index("idx_chapter_comments_user").on(table.userId),
  index("idx_chapter_comments_parent").on(table.parentId),
  index("idx_chapter_comments_created").on(table.createdAt),
]);

export const chapterCommentLikes = pgTable("chapter_comment_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commentId: varchar("comment_id").notNull().references(() => chapterComments.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_chapter_comment_likes_comment").on(table.commentId),
  index("idx_chapter_comment_likes_user").on(table.userId),
  unique("uq_chapter_comment_likes_user_comment").on(table.userId, table.commentId),
]);

export const chapterUnlocks = pgTable("chapter_unlocks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  chapterId: varchar("chapter_id").notNull().references(() => chapters.id, { onDelete: "cascade" }),
  tokensPaid: integer("tokens_paid").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
}, (table) => [
  index("idx_chapter_unlocks_user").on(table.userId),
  index("idx_chapter_unlocks_chapter").on(table.chapterId),
  unique("uq_chapter_unlocks_user_chapter").on(table.userId, table.chapterId),
]);

export const insertNovelBookmarkSchema = createInsertSchema(novelBookmarks).omit({
  id: true,
  createdAt: true,
});

export const insertNovelLikeSchema = createInsertSchema(novelLikes).omit({
  id: true,
  createdAt: true,
});

export const insertNovelRatingSchema = createInsertSchema(novelRatings, {
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  review: z.string().max(2000, "Review must be less than 2000 characters").optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateNovelRatingSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  review: z.string().max(2000).optional().nullable(),
});

export const insertChapterCommentSchema = createInsertSchema(chapterComments, {
  content: z.string().min(1, "Comment content is required").max(2000, "Comment must be less than 2000 characters"),
  parentId: z.string().optional().nullable(),
}).omit({
  id: true,
  likesCount: true,
  createdAt: true,
  updatedAt: true,
});

export const updateChapterCommentSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const createNovelRatingSchema = z.object({
  novelId: z.string().min(1, "Novel ID is required"),
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating must be at most 5"),
  review: z.string().max(2000).optional(),
});

export const createChapterCommentSchema = z.object({
  chapterId: z.string().min(1, "Chapter ID is required"),
  content: z.string().min(1, "Comment content is required").max(2000),
  parentId: z.string().optional().nullable(),
});

export type NovelBookmark = typeof novelBookmarks.$inferSelect;
export type InsertNovelBookmark = z.infer<typeof insertNovelBookmarkSchema>;

export type NovelLike = typeof novelLikes.$inferSelect;
export type InsertNovelLike = z.infer<typeof insertNovelLikeSchema>;

export type NovelRating = typeof novelRatings.$inferSelect;
export type InsertNovelRating = z.infer<typeof insertNovelRatingSchema>;
export type UpdateNovelRating = z.infer<typeof updateNovelRatingSchema>;
export type CreateNovelRatingInput = z.infer<typeof createNovelRatingSchema>;

export type ChapterComment = typeof chapterComments.$inferSelect;
export type InsertChapterComment = z.infer<typeof insertChapterCommentSchema>;
export type UpdateChapterComment = z.infer<typeof updateChapterCommentSchema>;
export type CreateChapterCommentInput = z.infer<typeof createChapterCommentSchema>;

export type ChapterCommentLike = typeof chapterCommentLikes.$inferSelect;
export type ChapterUnlock = typeof chapterUnlocks.$inferSelect;
