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
import { tokenWallets } from './tokens.schema';

export const tokenTransactionTypeEnum = pgEnum("token_transaction_type", [
  "deposit",
  "game_stake",
  "game_win",
  "game_loss",
  "gift_sent",
  "gift_received",
  "vtu_purchase",
  "cashout",
  "bonus",
  "refund",
  "admin_credit",
  "admin_debit",
  "burn",
  "stake",
  "unstake",
  "staking_reward",
]);

export const tokenTransactions = pgTable("token_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletId: varchar("wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  type: tokenTransactionTypeEnum("type").notNull(),
  amount: integer("amount").notNull(),
  balanceAfter: integer("balance_after").notNull(),
  description: text("description"),
  referenceId: varchar("reference_id"),
  relatedUserId: varchar("related_user_id").references(() => users.id, { onDelete: "set null" }),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_token_transactions_wallet").on(table.walletId),
  index("idx_token_transactions_type").on(table.type),
  index("idx_token_transactions_created_at").on(table.createdAt),
  index("idx_token_transactions_related_user").on(table.relatedUserId),
]);

export const insertTokenTransactionSchema = createInsertSchema(tokenTransactions).omit({
  id: true,
  createdAt: true,
});

export type TokenTransaction = typeof tokenTransactions.$inferSelect;
export type InsertTokenTransaction = z.infer<typeof insertTokenTransactionSchema>;
