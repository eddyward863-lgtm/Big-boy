import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';

export const confessionStatusEnum = pgEnum("confession_status", ["pending", "approved", "rejected", "flagged"]);

export const CONFESSION_CATEGORIES = ["Love", "Rants", "Secrets", "School", "Relationships", "Career", "Fun", "Other", "campus_life", "academic", "funny", "serious", "venting", "questions"] as const;
export const CONFESSION_MOODS = ["happy", "sad", "angry", "confused", "excited", "anxious", "grateful"] as const;
export const REACTION_TYPES = ["heart", "fire", "laugh", "cry", "mindblown", "clap"] as const;

export type ConfessionCategory = typeof CONFESSION_CATEGORIES[number];
export type ConfessionMood = typeof CONFESSION_MOODS[number];
export type ReactionType = typeof REACTION_TYPES[number];

export interface ConfessionReactions {
  heart: number;
  fire: number;
  laugh: number;
  cry: number;
  mindblown: number;
  clap: number;
}

export const confessions = pgTable("confessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").references(() => users.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(true),
  displayName: varchar("display_name", { length: 100 }),
  category: varchar("category", { length: 50 }),
  mood: varchar("mood", { length: 20 }),
  hasContentWarning: boolean("has_content_warning").default(false),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  commentsCount: integer("comments_count").default(0),
  viewsCount: integer("views_count").default(0),
  meTooCount: integer("me_too_count").default(0),
  confessionNumber: integer("confession_number"),
  status: confessionStatusEnum("status").default("approved"),
  isFeatured: boolean("is_featured").default(false),
  isApproved: boolean("is_approved").default(true),
  reactions: jsonb("reactions").$type<ConfessionReactions>().default({ heart: 0, fire: 0, laugh: 0, cry: 0, mindblown: 0, clap: 0 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confessions_author").on(table.authorId),
  index("idx_confessions_status").on(table.status),
  index("idx_confessions_created").on(table.createdAt),
  index("idx_confessions_category").on(table.category),
]);

export const confessionVotes = pgTable("confession_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  voteType: varchar("vote_type", { length: 10 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confession_votes_confession").on(table.confessionId),
  index("idx_confession_votes_user").on(table.userId),
]);

export const confessionComments = pgTable("confession_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").references(() => users.id, { onDelete: "set null" }),
  parentId: varchar("parent_id"),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(true),
  displayName: varchar("display_name", { length: 100 }),
  likesCount: integer("likes_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confession_comments_confession").on(table.confessionId),
  index("idx_confession_comments_author").on(table.authorId),
]);

export const confessionReports = pgTable("confession_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").references(() => confessions.id, { onDelete: "cascade" }),
  commentId: varchar("comment_id").references(() => confessionComments.id, { onDelete: "cascade" }),
  reporterId: varchar("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: varchar("reason", { length: 100 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confession_reports_confession").on(table.confessionId),
  index("idx_confession_reports_status").on(table.status),
]);

export const confessionViews = pgTable("confession_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id, { onDelete: "cascade" }),
  viewerId: varchar("viewer_id").references(() => users.id, { onDelete: "set null" }),
  viewedAt: timestamp("viewed_at").defaultNow(),
}, (table) => [
  index("idx_confession_views_confession").on(table.confessionId),
]);

export const confessionMeToos = pgTable("confession_me_toos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confession_me_toos_confession").on(table.confessionId),
  index("idx_confession_me_toos_user").on(table.userId),
]);

export const confessionUserReactions = pgTable("confession_user_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reactionType: varchar("reaction_type", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_confession_user_reactions_confession").on(table.confessionId),
  index("idx_confession_user_reactions_user").on(table.userId),
]);

export const insertConfessionSchema = createInsertSchema(confessions).omit({
  id: true,
  upvotes: true,
  downvotes: true,
  commentsCount: true,
  viewsCount: true,
  meTooCount: true,
  confessionNumber: true,
  reactions: true,
  isApproved: true,
  createdAt: true,
});

export const createConfessionSchema = z.object({
  content: z.string().min(10, "Confession must be at least 10 characters").max(500),
  isAnonymous: z.boolean().optional().default(true),
  displayName: z.string().max(100).optional(),
  category: z.enum(CONFESSION_CATEGORIES).optional(),
  mood: z.enum(CONFESSION_MOODS).optional(),
  hasContentWarning: z.boolean().optional().default(false),
});

export const addReactionSchema = z.object({
  reactionType: z.enum(REACTION_TYPES),
});

export type Confession = typeof confessions.$inferSelect;
export type InsertConfession = z.infer<typeof insertConfessionSchema>;
export type ConfessionVote = typeof confessionVotes.$inferSelect;
export type ConfessionComment = typeof confessionComments.$inferSelect;
export type ConfessionReport = typeof confessionReports.$inferSelect;
export type ConfessionView = typeof confessionViews.$inferSelect;
export type ConfessionMeToo = typeof confessionMeToos.$inferSelect;
export type ConfessionUserReaction = typeof confessionUserReactions.$inferSelect;
