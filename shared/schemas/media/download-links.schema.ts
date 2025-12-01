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
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { media } from './media.schema';
import { episodes } from './episodes.schema';

export const downloadQualityEnum = pgEnum("download_quality", ["480p", "720p", "1080p", "4K"]);
export const downloadFormatEnum = pgEnum("download_format", ["mp4", "mkv", "avi", "webm"]);

export const downloadLinks = pgTable("download_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  episodeId: varchar("episode_id").references(() => episodes.id, { onDelete: "cascade" }),
  quality: downloadQualityEnum("quality").notNull().default("720p"),
  format: downloadFormatEnum("format").notNull().default("mp4"),
  fileSize: varchar("file_size", { length: 50 }),
  downloadUrl: text("download_url").notNull(),
  mirrorUrls: text("mirror_urls").array().default(sql`ARRAY[]::text[]`),
  isActive: boolean("is_active").default(true),
  downloadCount: integer("download_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_download_links_media").on(table.mediaId),
  index("idx_download_links_episode").on(table.episodeId),
  index("idx_download_links_quality").on(table.quality),
  index("idx_download_links_active").on(table.isActive),
]);

export const insertDownloadLinkSchema = createInsertSchema(downloadLinks).omit({
  id: true,
  downloadCount: true,
  createdAt: true,
});

export const createDownloadLinkSchema = z.object({
  mediaId: z.string().min(1, "Media ID is required"),
  episodeId: z.string().optional().nullable(),
  quality: z.enum(["480p", "720p", "1080p", "4K"]).default("720p"),
  format: z.enum(["mp4", "mkv", "avi", "webm"]).default("mp4"),
  fileSize: z.string().max(50).optional(),
  downloadUrl: z.string().url("Valid download URL is required"),
  mirrorUrls: z.array(z.string().url()).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

export const updateDownloadLinkSchema = createDownloadLinkSchema.partial().omit({ mediaId: true });

export type DownloadLink = typeof downloadLinks.$inferSelect;
export type InsertDownloadLink = z.infer<typeof insertDownloadLinkSchema>;
export type CreateDownloadLinkInput = z.infer<typeof createDownloadLinkSchema>;
export type UpdateDownloadLinkInput = z.infer<typeof updateDownloadLinkSchema>;
