import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';

export const tokenWallets = pgTable("token_wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  balance: integer("balance").default(0).notNull(),
  totalEarned: integer("total_earned").default(0).notNull(),
  totalSpent: integer("total_spent").default(0).notNull(),
  totalGifted: integer("total_gifted").default(0).notNull(),
  totalReceived: integer("total_received").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_token_wallets_user").on(table.userId),
  index("idx_token_wallets_balance").on(table.balance),
]);

export const insertTokenWalletSchema = createInsertSchema(tokenWallets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TokenWallet = typeof tokenWallets.$inferSelect;
export type InsertTokenWallet = z.infer<typeof insertTokenWalletSchema>;
