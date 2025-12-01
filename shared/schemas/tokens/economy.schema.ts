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

export const stakeStatusEnum = pgEnum("stake_status", [
  "active",
  "completed",
  "cancelled",
]);

export const tokenSupplySnapshots = pgTable("token_supply_snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalSupply: integer("total_supply").notNull().default(0),
  burnedTokens: integer("burned_tokens").notNull().default(0),
  stakedTokens: integer("staked_tokens").notNull().default(0),
  circulatingSupply: integer("circulating_supply").notNull().default(0),
  snapshotAt: timestamp("snapshot_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_token_supply_snapshots_snapshot_at").on(table.snapshotAt),
]);

export const tokenBurns = pgTable("token_burns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletId: varchar("wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  reason: text("reason"),
  burnedAt: timestamp("burned_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_token_burns_user").on(table.userId),
  index("idx_token_burns_burned_at").on(table.burnedAt),
]);

export const tokenStakes = pgTable("token_stakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletId: varchar("wallet_id").notNull().references(() => tokenWallets.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  apy: decimal("apy", { precision: 5, scale: 2 }).notNull(),
  durationDays: integer("duration_days").notNull(),
  expectedReward: integer("expected_reward").notNull().default(0),
  actualReward: integer("actual_reward").default(0),
  status: stakeStatusEnum("status").default("active").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endsAt: timestamp("ends_at").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_token_stakes_user").on(table.userId),
  index("idx_token_stakes_status").on(table.status),
  index("idx_token_stakes_ends_at").on(table.endsAt),
]);

export const insertTokenSupplySnapshotSchema = createInsertSchema(tokenSupplySnapshots).omit({
  id: true,
  createdAt: true,
});

export const insertTokenBurnSchema = createInsertSchema(tokenBurns).omit({
  id: true,
  createdAt: true,
});

export const insertTokenStakeSchema = createInsertSchema(tokenStakes).omit({
  id: true,
  actualReward: true,
  completedAt: true,
  createdAt: true,
});

export type TokenSupplySnapshot = typeof tokenSupplySnapshots.$inferSelect;
export type InsertTokenSupplySnapshot = z.infer<typeof insertTokenSupplySnapshotSchema>;

export type TokenBurn = typeof tokenBurns.$inferSelect;
export type InsertTokenBurn = z.infer<typeof insertTokenBurnSchema>;

export type TokenStake = typeof tokenStakes.$inferSelect;
export type InsertTokenStake = z.infer<typeof insertTokenStakeSchema>;

export const STAKING_OPTIONS = [
  { durationDays: 30, apy: 5.0, label: '30 Days' },
  { durationDays: 60, apy: 10.0, label: '60 Days' },
  { durationDays: 90, apy: 15.0, label: '90 Days' },
] as const;

export const EARLY_UNSTAKE_PENALTY_PERCENT = 20;
