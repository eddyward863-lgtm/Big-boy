import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  decimal,
  boolean,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { novels } from './novels.schema';
import { chapters } from './chapters.schema';

export const readingProgress = pgTable("reading_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  novelId: varchar("novel_id").notNull().references(() => novels.id, { onDelete: "cascade" }),
  currentChapterId: varchar("current_chapter_id").references(() => chapters.id, { onDelete: "set null" }),
  progress: decimal("progress", { precision: 5, scale: 2 }).default("0.00"),
  lastReadAt: timestamp("last_read_at").defaultNow(),
  startedAt: timestamp("started_at").defaultNow(),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("idx_reading_progress_user").on(table.userId),
  index("idx_reading_progress_novel").on(table.novelId),
  index("idx_reading_progress_user_novel").on(table.userId, table.novelId),
  index("idx_reading_progress_last_read").on(table.lastReadAt),
  unique("uq_reading_progress_user_novel").on(table.userId, table.novelId),
]);

export const insertReadingProgressSchema = createInsertSchema(readingProgress, {
  progress: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0 && parseFloat(val) <= 100,
    "Progress must be between 0 and 100"
  ).optional(),
}).omit({
  id: true,
  lastReadAt: true,
  startedAt: true,
  completedAt: true,
});

export const updateReadingProgressSchema = z.object({
  currentChapterId: z.string().optional().nullable(),
  progress: z.number().min(0).max(100).optional(),
  isCompleted: z.boolean().optional(),
});

export type ReadingProgress = typeof readingProgress.$inferSelect;
export type InsertReadingProgress = z.infer<typeof insertReadingProgressSchema>;
export type UpdateReadingProgress = z.infer<typeof updateReadingProgressSchema>;
