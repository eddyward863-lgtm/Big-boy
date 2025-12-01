import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { media } from './media.schema';

export const episodes = pgTable("episodes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mediaId: varchar("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
  seasonNumber: integer("season_number").notNull().default(1),
  episodeNumber: integer("episode_number").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  duration: integer("duration"),
  thumbnailUrl: text("thumbnail_url"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_episodes_media").on(table.mediaId),
  index("idx_episodes_season").on(table.mediaId, table.seasonNumber),
  index("idx_episodes_order").on(table.mediaId, table.seasonNumber, table.episodeNumber),
]);

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  id: true,
  createdAt: true,
});

export const createEpisodeSchema = z.object({
  mediaId: z.string().min(1, "Media ID is required"),
  seasonNumber: z.number().int().min(1).default(1),
  episodeNumber: z.number().int().min(1),
  title: z.string().min(1, "Title is required").max(300),
  description: z.string().max(2000).optional(),
  duration: z.number().int().min(1).optional(),
  thumbnailUrl: z.string().url().optional(),
});

export const updateEpisodeSchema = createEpisodeSchema.partial().omit({ mediaId: true });

export type Episode = typeof episodes.$inferSelect;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type CreateEpisodeInput = z.infer<typeof createEpisodeSchema>;
export type UpdateEpisodeInput = z.infer<typeof updateEpisodeSchema>;
