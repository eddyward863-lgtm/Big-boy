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
import { novels } from './novels.schema';

export const chapterStatusEnum = pgEnum("chapter_status", ["draft", "published", "scheduled"]);

export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  novelId: varchar("novel_id").notNull().references(() => novels.id, { onDelete: "cascade" }),
  chapterNumber: integer("chapter_number").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  wordCount: integer("word_count").default(0),
  status: chapterStatusEnum("status").notNull().default("draft"),
  isLocked: boolean("is_locked").default(false),
  unlockPrice: integer("unlock_price").default(0),
  viewsCount: integer("views_count").default(0),
  commentsCount: integer("comments_count").default(0),
  publishedAt: timestamp("published_at"),
  scheduledAt: timestamp("scheduled_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_chapters_novel").on(table.novelId),
  index("idx_chapters_novel_number").on(table.novelId, table.chapterNumber),
  index("idx_chapters_status").on(table.status),
  index("idx_chapters_published").on(table.publishedAt),
  index("idx_chapters_scheduled").on(table.scheduledAt),
]);

export const insertChapterSchema = createInsertSchema(chapters, {
  title: z.string().min(1, "Title is required").max(255, "Title must be less than 255 characters"),
  content: z.string().min(1, "Content is required"),
  chapterNumber: z.number().int().min(1, "Chapter number must be at least 1"),
  status: z.enum(["draft", "published", "scheduled"]).optional(),
  isLocked: z.boolean().optional(),
  unlockPrice: z.number().int().min(0, "Unlock price must be non-negative").optional(),
  scheduledAt: z.date().optional().nullable(),
}).omit({
  id: true,
  novelId: true,
  wordCount: true,
  viewsCount: true,
  commentsCount: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const updateChapterSchema = insertChapterSchema.partial();

export const createChapterSchema = z.object({
  novelId: z.string().min(1, "Novel ID is required"),
  chapterNumber: z.number().int().min(1),
  title: z.string().min(1, "Title is required").max(255),
  content: z.string().min(1, "Content is required"),
  status: z.enum(["draft", "published", "scheduled"]).optional().default("draft"),
  isLocked: z.boolean().optional().default(false),
  unlockPrice: z.number().int().min(0).optional().default(0),
  scheduledAt: z.date().optional().nullable(),
});

export type Chapter = typeof chapters.$inferSelect;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type UpdateChapter = z.infer<typeof updateChapterSchema>;
export type CreateChapterInput = z.infer<typeof createChapterSchema>;
