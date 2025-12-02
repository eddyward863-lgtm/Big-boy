import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';

export const novelStatusEnum = pgEnum("novel_status", ["draft", "ongoing", "completed", "hiatus"]);
export const novelVisibilityEnum = pgEnum("novel_visibility", ["public", "private", "followers_only"]);

export const novels = pgTable("novels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).unique().notNull(),
  description: text("description"),
  coverUrl: text("cover_url"),
  genres: text("genres").array().default(sql`ARRAY[]::text[]`),
  status: novelStatusEnum("status").notNull().default("draft"),
  visibility: novelVisibilityEnum("visibility").notNull().default("public"),
  isAdult: boolean("is_adult").default(false),
  language: varchar("language", { length: 50 }).default("English"),
  price: decimal("price", { precision: 10, scale: 2 }),
  isFree: boolean("is_free").default(true),
  currency: varchar("currency", { length: 10 }).default("NGN"),
  wordCount: integer("word_count").default(0),
  viewsCount: integer("views_count").default(0),
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  bookmarksCount: integer("bookmarks_count").default(0),
  chaptersCount: integer("chapters_count").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  ratingsCount: integer("ratings_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  publishedAt: timestamp("published_at"),
}, (table) => [
  index("idx_novels_author").on(table.authorId),
  index("idx_novels_slug").on(table.slug),
  index("idx_novels_status").on(table.status),
  index("idx_novels_visibility").on(table.visibility),
  index("idx_novels_created").on(table.createdAt),
  index("idx_novels_rating").on(table.rating),
  index("idx_novels_views").on(table.viewsCount),
]);

export const insertNovelSchema = createInsertSchema(novels, {
  title: z.string().min(1, "Title is required").max(255, "Title must be less than 255 characters"),
  slug: z.string().min(1, "Slug is required").max(255).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  description: z.string().max(5000, "Description must be less than 5000 characters").optional(),
  coverUrl: z.string().url("Invalid cover URL").optional().nullable(),
  genres: z.array(z.string()).max(5, "Maximum 5 genres allowed").optional(),
  status: z.enum(["draft", "ongoing", "completed", "hiatus"]).optional(),
  visibility: z.enum(["public", "private", "followers_only"]).optional(),
  isAdult: z.boolean().optional(),
  language: z.string().max(50).optional(),
  price: z.string().optional().nullable(),
  isFree: z.boolean().optional(),
  currency: z.string().max(10).optional(),
}).omit({
  id: true,
  authorId: true,
  wordCount: true,
  viewsCount: true,
  likesCount: true,
  commentsCount: true,
  bookmarksCount: true,
  chaptersCount: true,
  rating: true,
  ratingsCount: true,
  createdAt: true,
  updatedAt: true,
});

export const updateNovelSchema = insertNovelSchema.partial();

export const createNovelSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  slug: z.string().min(1, "Slug is required").max(255).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  description: z.string().max(5000).optional(),
  coverUrl: z.string().url("Please provide a valid book cover image URL").min(1, "Book cover is required for novel submission"),
  genres: z.array(z.string()).max(5).optional().default([]),
  status: z.enum(["draft", "ongoing", "completed", "hiatus"]).optional().default("draft"),
  visibility: z.enum(["public", "private", "followers_only"]).optional().default("public"),
  isAdult: z.boolean().optional().default(false),
  language: z.string().max(50).optional().default("English"),
  price: z.string().optional().nullable(),
  isFree: z.boolean().optional().default(true),
  currency: z.string().max(10).optional().default("NGN"),
});

export type Novel = typeof novels.$inferSelect;
export type InsertNovel = z.infer<typeof insertNovelSchema>;
export type UpdateNovel = z.infer<typeof updateNovelSchema>;
export type CreateNovelInput = z.infer<typeof createNovelSchema>;
