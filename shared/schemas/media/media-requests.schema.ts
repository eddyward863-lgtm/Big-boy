import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { media } from './media.schema';

export const mediaRequestTypeEnum = pgEnum("media_request_type", ["movie", "anime", "series"]);
export const mediaRequestStatusEnum = pgEnum("media_request_status", ["pending", "fulfilled", "rejected"]);

export const mediaRequests = pgTable("media_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  type: mediaRequestTypeEnum("type").notNull().default("movie"),
  imdbUrl: text("imdb_url"),
  status: mediaRequestStatusEnum("status").default("pending"),
  upvotesCount: integer("upvotes_count").default(0),
  fulfilledById: varchar("fulfilled_by_id").references(() => users.id, { onDelete: "set null" }),
  fulfilledMediaId: varchar("fulfilled_media_id").references(() => media.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_media_requests_requester").on(table.requesterId),
  index("idx_media_requests_status").on(table.status),
  index("idx_media_requests_type").on(table.type),
  index("idx_media_requests_upvotes").on(table.upvotesCount),
  index("idx_media_requests_created").on(table.createdAt),
]);

export const mediaRequestVotes = pgTable("media_request_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  requestId: varchar("request_id").notNull().references(() => mediaRequests.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_media_request_votes_user").on(table.userId),
  index("idx_media_request_votes_request").on(table.requestId),
]);

export const insertMediaRequestSchema = createInsertSchema(mediaRequests).omit({
  id: true,
  upvotesCount: true,
  fulfilledById: true,
  fulfilledMediaId: true,
  createdAt: true,
  updatedAt: true,
});

export const createMediaRequestSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  description: z.string().max(2000).optional(),
  type: z.enum(["movie", "anime", "series"]),
  imdbUrl: z.string().url().optional().nullable(),
});

export const updateMediaRequestSchema = createMediaRequestSchema.partial();

export const fulfillMediaRequestSchema = z.object({
  requestId: z.string().min(1, "Request ID is required"),
  mediaId: z.string().min(1, "Media ID is required"),
});

export type MediaRequest = typeof mediaRequests.$inferSelect;
export type InsertMediaRequest = z.infer<typeof insertMediaRequestSchema>;
export type CreateMediaRequestInput = z.infer<typeof createMediaRequestSchema>;
export type UpdateMediaRequestInput = z.infer<typeof updateMediaRequestSchema>;
export type MediaRequestVote = typeof mediaRequestVotes.$inferSelect;
