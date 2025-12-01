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

export const mediaTypeEnum = pgEnum("media_type", ["movie", "anime", "series", "documentary"]);
export const mediaStatusEnum = pgEnum("media_status", ["pending", "approved", "rejected"]);
export const mediaQualityEnum = pgEnum("media_quality", ["480p", "720p", "1080p", "4K"]);

export const media = pgTable("media", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uploaderId: varchar("uploader_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 300 }).notNull(),
  slug: varchar("slug", { length: 350 }).unique().notNull(),
  description: text("description"),
  type: mediaTypeEnum("type").notNull().default("movie"),
  coverUrl: text("cover_url"),
  bannerUrl: text("banner_url"),
  trailerUrl: text("trailer_url"),
  genres: text("genres").array().default(sql`ARRAY[]::text[]`),
  language: varchar("language", { length: 50 }).default("English"),
  subtitleLanguages: text("subtitle_languages").array().default(sql`ARRAY[]::text[]`),
  releaseYear: integer("release_year"),
  duration: integer("duration"),
  rating: decimal("rating", { precision: 3, scale: 1 }).default("0.0"),
  imdbRating: decimal("imdb_rating", { precision: 3, scale: 1 }),
  status: mediaStatusEnum("status").default("pending"),
  quality: mediaQualityEnum("quality").default("720p"),
  viewsCount: integer("views_count").default(0),
  downloadsCount: integer("downloads_count").default(0),
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_media_uploader").on(table.uploaderId),
  index("idx_media_slug").on(table.slug),
  index("idx_media_type").on(table.type),
  index("idx_media_status").on(table.status),
  index("idx_media_featured").on(table.isFeatured),
  index("idx_media_created_at").on(table.createdAt),
  index("idx_media_release_year").on(table.releaseYear),
]);

export const insertMediaSchema = createInsertSchema(media).omit({
  id: true,
  viewsCount: true,
  downloadsCount: true,
  likesCount: true,
  commentsCount: true,
  createdAt: true,
  updatedAt: true,
});

export const createMediaSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  slug: z.string().min(1).max(350).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  description: z.string().max(5000).optional(),
  type: z.enum(["movie", "anime", "series", "documentary"]),
  coverUrl: z.string().url().optional(),
  bannerUrl: z.string().url().optional(),
  trailerUrl: z.string().url().optional(),
  genres: z.array(z.string()).optional().default([]),
  language: z.string().max(50).optional().default("English"),
  subtitleLanguages: z.array(z.string()).optional().default([]),
  releaseYear: z.number().int().min(1900).max(2100).optional(),
  duration: z.number().int().min(1).optional(),
  imdbRating: z.string().optional(),
  quality: z.enum(["480p", "720p", "1080p", "4K"]).optional().default("720p"),
  isFeatured: z.boolean().optional().default(false),
});

export const updateMediaSchema = createMediaSchema.partial();

export type Media = typeof media.$inferSelect;
export type InsertMedia = z.infer<typeof insertMediaSchema>;
export type CreateMediaInput = z.infer<typeof createMediaSchema>;
export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;
