import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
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

export const tokenPurchaseStatusEnum = pgEnum("token_purchase_status", [
  "pending",
  "completed",
  "failed",
  "refunded",
]);

export const withdrawalRequestStatusEnum = pgEnum("withdrawal_request_status", [
  "pending",
  "processing",
  "completed",
  "rejected",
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

export const tokenPurchases = pgTable("token_purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  packageId: varchar("package_id", { length: 50 }).notNull(),
  baseTokens: integer("base_tokens").notNull(),
  bonusTokens: integer("bonus_tokens").default(0).notNull(),
  totalTokens: integer("total_tokens").notNull(),
  amountNaira: integer("amount_naira").notNull(),
  bonusPercent: integer("bonus_percent").default(0),
  paymentReference: varchar("payment_reference", { length: 100 }),
  paymentMethod: varchar("payment_method", { length: 50 }),
  status: tokenPurchaseStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("idx_token_purchases_user").on(table.userId),
  index("idx_token_purchases_status").on(table.status),
  index("idx_token_purchases_created_at").on(table.createdAt),
  index("idx_token_purchases_reference").on(table.paymentReference),
]);

export const withdrawalRequests = pgTable("token_withdrawal_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amountTokens: integer("amount_tokens").notNull(),
  amountNaira: integer("amount_naira").notNull(),
  bankName: varchar("bank_name", { length: 100 }).notNull(),
  accountNumber: varchar("account_number", { length: 20 }).notNull(),
  accountName: varchar("account_name", { length: 200 }).notNull(),
  status: withdrawalRequestStatusEnum("status").default("pending").notNull(),
  processedBy: varchar("processed_by").references(() => users.id, { onDelete: "set null" }),
  rejectionReason: text("rejection_reason"),
  kycVerified: boolean("kyc_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  processedAt: timestamp("processed_at"),
}, (table) => [
  index("idx_withdrawal_requests_user").on(table.userId),
  index("idx_withdrawal_requests_status").on(table.status),
  index("idx_withdrawal_requests_created_at").on(table.createdAt),
]);

export const creatorEarnings = pgTable("creator_earnings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  totalEarned: integer("total_earned").default(0).notNull(),
  totalWithdrawn: integer("total_withdrawn").default(0).notNull(),
  availableBalance: integer("available_balance").default(0).notNull(),
  pendingBalance: integer("pending_balance").default(0).notNull(),
  lifetimeGiftsReceived: integer("lifetime_gifts_received").default(0).notNull(),
  lifetimeTipsReceived: integer("lifetime_tips_received").default(0).notNull(),
  lifetimeProductSales: integer("lifetime_product_sales").default(0).notNull(),
  lifetimeNovelSales: integer("lifetime_novel_sales").default(0).notNull(),
  topSupporterCount: integer("top_supporter_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_creator_earnings_creator").on(table.creatorId),
  index("idx_creator_earnings_balance").on(table.availableBalance),
]);

export const platformRevenue = pgTable("platform_revenue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type", { length: 50 }).notNull(),
  amount: integer("amount").notNull(),
  sourceType: varchar("source_type", { length: 50 }),
  sourceId: varchar("source_id"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_platform_revenue_type").on(table.type),
  index("idx_platform_revenue_created_at").on(table.createdAt),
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

export const insertTokenPurchaseSchema = createInsertSchema(tokenPurchases).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertWithdrawalRequestSchema = createInsertSchema(withdrawalRequests).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const purchaseTokensSchema = z.object({
  packageId: z.enum(["starter", "basic", "standard", "premium", "ultimate", "mega"]),
});

export const requestWithdrawalSchema = z.object({
  amountTokens: z.number().min(5000, "Minimum withdrawal is 5,000 tokens"),
  bankName: z.string().min(1, "Bank name is required"),
  accountNumber: z.string().min(10).max(10, "Account number must be 10 digits"),
  accountName: z.string().min(1, "Account name is required"),
});

export type TokenSupplySnapshot = typeof tokenSupplySnapshots.$inferSelect;
export type InsertTokenSupplySnapshot = z.infer<typeof insertTokenSupplySnapshotSchema>;

export type TokenBurn = typeof tokenBurns.$inferSelect;
export type InsertTokenBurn = z.infer<typeof insertTokenBurnSchema>;

export type TokenStake = typeof tokenStakes.$inferSelect;
export type InsertTokenStake = z.infer<typeof insertTokenStakeSchema>;

export type TokenPurchase = typeof tokenPurchases.$inferSelect;
export type InsertTokenPurchase = z.infer<typeof insertTokenPurchaseSchema>;

export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = z.infer<typeof insertWithdrawalRequestSchema>;

export type CreatorEarnings = typeof creatorEarnings.$inferSelect;
export type PlatformRevenue = typeof platformRevenue.$inferSelect;

export type PurchaseTokensInput = z.infer<typeof purchaseTokensSchema>;
export type RequestWithdrawalInput = z.infer<typeof requestWithdrawalSchema>;

export const STAKING_OPTIONS = [
  { durationDays: 30, apy: 5.0, label: '30 Days' },
  { durationDays: 60, apy: 10.0, label: '60 Days' },
  { durationDays: 90, apy: 15.0, label: '90 Days' },
] as const;

export const EARLY_UNSTAKE_PENALTY_PERCENT = 20;

export const TOKEN_PACKAGES = [
  { id: "starter", tokens: 5000, price: 500, bonusPercent: 0, description: "Starter pack - no bonus" },
  { id: "basic", tokens: 10000, price: 900, bonusPercent: 10, description: "10% bonus tokens" },
  { id: "standard", tokens: 25000, price: 2000, bonusPercent: 15, description: "15% bonus tokens" },
  { id: "premium", tokens: 50000, price: 3750, bonusPercent: 20, description: "20% bonus tokens" },
  { id: "ultimate", tokens: 100000, price: 7000, bonusPercent: 25, description: "25% bonus tokens" },
  { id: "mega", tokens: 500000, price: 32500, bonusPercent: 30, description: "30% bonus tokens" },
] as const;

export const WITHDRAWAL_RULES = {
  minimumAmount: 5000,
  processingTimeHours: 48,
  kycRequiredAmount: 50000,
  maxDailyWithdrawal: 500000,
} as const;
