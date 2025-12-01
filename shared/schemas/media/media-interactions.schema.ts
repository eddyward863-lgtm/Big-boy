import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { media } from './media.schema';
import { episodes } from './episodes.schema';

export const mediaFavorites = pgTable("media_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_media_favorites_user").on(table.userId),
  index("idx_media_favorites_media").on(table.mediaId),
]);

export const mediaLikes = pgTable("media_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_media_likes_user").on(table.userId),
  index("idx_media_likes_media").on(table.mediaId),
]);

export const mediaComments = pgTable("media_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  parentId: varchar("parent_id"),
  likesCount: integer("likes_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_media_comments_media").on(table.mediaId),
  index("idx_media_comments_user").on(table.userId),
  index("idx_media_comments_parent").on(table.parentId),
  index("idx_media_comments_created").on(table.createdAt),
]);

export const mediaWatchHistory = pgTable("media_watch_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  episodeId: varchar("episode_id").references(() => episodes.id, { onDelete: "cascade" }),
  watchedAt: timestamp("watched_at").defaultNow(),
  progress: decimal("progress", { precision: 5, scale: 2 }).default("0.00"),
}, (table) => [
  index("idx_media_watch_history_user").on(table.userId),
  index("idx_media_watch_history_media").on(table.mediaId),
  index("idx_media_watch_history_episode").on(table.episodeId),
  index("idx_media_watch_history_watched").on(table.watchedAt),
]);

export const insertMediaFavoriteSchema = createInsertSchema(mediaFavorites).omit({
  id: true,
  createdAt: true,
});

export const insertMediaLikeSchema = createInsertSchema(mediaLikes).omit({
  id: true,
  createdAt: true,
});

export const insertMediaCommentSchema = createInsertSchema(mediaComments).omit({
  id: true,
  likesCount: true,
  createdAt: true,
});

export const insertMediaWatchHistorySchema = createInsertSchema(mediaWatchHistory).omit({
  id: true,
  watchedAt: true,
});

export const createMediaCommentSchema = z.object({
  mediaId: z.string().min(1, "Media ID is required"),
  content: z.string().min(1, "Comment content is required").max(2000),
  parentId: z.string().optional().nullable(),
});

export const updateWatchProgressSchema = z.object({
  mediaId: z.string().min(1, "Media ID is required"),
  episodeId: z.string().optional().nullable(),
  progress: z.number().min(0).max(100),
});

export type MediaFavorite = typeof mediaFavorites.$inferSelect;
export type InsertMediaFavorite = z.infer<typeof insertMediaFavoriteSchema>;
export type MediaLike = typeof mediaLikes.$inferSelect;
export type InsertMediaLike = z.infer<typeof insertMediaLikeSchema>;
export type MediaComment = typeof mediaComments.$inferSelect;
export type InsertMediaComment = z.infer<typeof insertMediaCommentSchema>;
export type CreateMediaCommentInput = z.infer<typeof createMediaCommentSchema>;
export type MediaWatchHistory = typeof mediaWatchHistory.$inferSelect;
export type InsertMediaWatchHistory = z.infer<typeof insertMediaWatchHistorySchema>;
export type UpdateWatchProgressInput = z.infer<typeof updateWatchProgressSchema>;
