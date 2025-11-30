import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { tokenWallets } from './tokens.schema';

export const cashoutStatusEnum = pgEnum("cashout_status", [
  "pending",
  "processing",
  "completed",
  "rejected",
  "cancelled",
]);

export const creatorCashouts = pgTable("creator_cashouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletId: varchar("wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  tokenAmount: integer("token_amount").notNull(),
  nairaAmount: decimal("naira_amount", { precision: 12, scale: 2 }).notNull(),
  conversionRate: decimal("conversion_rate", { precision: 10, scale: 4 }).notNull(),
  bankName: varchar("bank_name", { length: 100 }).notNull(),
  accountNumber: varchar("account_number", { length: 20 }).notNull(),
  accountName: varchar("account_name", { length: 200 }).notNull(),
  status: cashoutStatusEnum("status").default("pending").notNull(),
  adminNote: text("admin_note"),
  processedBy: varchar("processed_by").references(() => users.id, { onDelete: "set null" }),
  processedAt: timestamp("processed_at"),
  paymentReference: varchar("payment_reference", { length: 100 }),
  requestedAt: timestamp("requested_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_creator_cashouts_user").on(table.userId),
  index("idx_creator_cashouts_status").on(table.status),
  index("idx_creator_cashouts_requested_at").on(table.requestedAt),
]);

export const MINIMUM_CASHOUT_TOKENS = 50000;
export const TOKEN_TO_NAIRA_RATE = 0.5;

export const insertCreatorCashoutSchema = createInsertSchema(creatorCashouts).omit({
  id: true,
  processedBy: true,
  processedAt: true,
  paymentReference: true,
  createdAt: true,
});

export type CreatorCashout = typeof creatorCashouts.$inferSelect;
export type InsertCreatorCashout = z.infer<typeof insertCreatorCashoutSchema>;
