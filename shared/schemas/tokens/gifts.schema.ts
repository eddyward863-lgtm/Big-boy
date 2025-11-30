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
import { users } from '../auth/users.schema';
import { tokenWallets } from './tokens.schema';

export const giftCategoryEnum = pgEnum("gift_category", [
  "love",
  "celebration",
  "support",
  "fun",
  "premium",
]);

export const giftItems = pgTable("gift_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  category: giftCategoryEnum("category").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_gift_items_category").on(table.category),
  index("idx_gift_items_active").on(table.isActive),
  index("idx_gift_items_sort").on(table.sortOrder),
]);

export const giftTransactions = pgTable("gift_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  giftItemId: varchar("gift_item_id").notNull().references(() => giftItems.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  senderWalletId: varchar("sender_wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  recipientId: varchar("recipient_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientWalletId: varchar("recipient_wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  tokenAmount: integer("token_amount").notNull(),
  creatorShare: integer("creator_share").notNull(),
  platformFee: integer("platform_fee").notNull(),
  message: text("message"),
  isAnonymous: boolean("is_anonymous").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_gift_transactions_sender").on(table.senderId),
  index("idx_gift_transactions_recipient").on(table.recipientId),
  index("idx_gift_transactions_gift_item").on(table.giftItemId),
  index("idx_gift_transactions_created_at").on(table.createdAt),
]);

export const insertGiftItemSchema = createInsertSchema(giftItems).omit({
  id: true,
  createdAt: true,
});

export const insertGiftTransactionSchema = createInsertSchema(giftTransactions).omit({
  id: true,
  createdAt: true,
});

export type GiftItem = typeof giftItems.$inferSelect;
export type InsertGiftItem = z.infer<typeof insertGiftItemSchema>;
export type GiftTransaction = typeof giftTransactions.$inferSelect;
export type InsertGiftTransaction = z.infer<typeof insertGiftTransactionSchema>;
