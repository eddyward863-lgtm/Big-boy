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

export const giftCardDesignEnum = pgEnum("gift_card_design", [
  "birthday",
  "christmas",
  "graduation",
  "love",
  "thank-you",
  "celebration",
  "support",
  "premium",
]);

export const giftCardStatusEnum = pgEnum("gift_card_status", [
  "pending",
  "redeemed",
  "expired",
]);

export const giftCards = pgTable("gift_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientId: varchar("recipient_id").references(() => users.id, { onDelete: "set null" }),
  amount: integer("amount").notNull(),
  message: text("message"),
  design: giftCardDesignEnum("design").notNull().default("celebration"),
  status: giftCardStatusEnum("status").notNull().default("pending"),
  code: varchar("code", { length: 20 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
  redeemedAt: timestamp("redeemed_at"),
  expiresAt: timestamp("expires_at").notNull(),
}, (table) => [
  index("idx_gift_cards_sender").on(table.senderId),
  index("idx_gift_cards_recipient").on(table.recipientId),
  index("idx_gift_cards_code").on(table.code),
  index("idx_gift_cards_status").on(table.status),
  index("idx_gift_cards_created_at").on(table.createdAt),
  index("idx_gift_cards_expires_at").on(table.expiresAt),
]);

export const insertGiftCardSchema = createInsertSchema(giftCards).omit({
  id: true,
  createdAt: true,
  redeemedAt: true,
});

export const createGiftCardSchema = z.object({
  recipientId: z.string().optional(),
  amount: z.number().min(10000, "Minimum gift card amount is 10,000 tokens"),
  message: z.string().max(500).optional(),
  design: z.enum(["birthday", "christmas", "graduation", "love", "thank-you", "celebration", "support", "premium"]).default("celebration"),
});

export const redeemGiftCardSchema = z.object({
  code: z.string().min(1, "Gift card code is required"),
});

export type GiftCard = typeof giftCards.$inferSelect;
export type InsertGiftCard = z.infer<typeof insertGiftCardSchema>;
export type CreateGiftCardInput = z.infer<typeof createGiftCardSchema>;
export type RedeemGiftCardInput = z.infer<typeof redeemGiftCardSchema>;

export const GIFT_CARD_AMOUNTS = [10000, 25000, 50000, 100000] as const;
export const GIFT_CARD_VALIDITY_DAYS = 90;
