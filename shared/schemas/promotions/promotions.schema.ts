import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  pgEnum,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { products } from '../products/products.schema';

export const flashSaleStatusEnum = pgEnum("flash_sale_status", [
  "scheduled",
  "active",
  "ended",
  "cancelled",
]);

export const bundleDealStatusEnum = pgEnum("bundle_deal_status", [
  "active",
  "inactive",
  "expired",
]);

export const groupBuyStatusEnum = pgEnum("group_buy_status", [
  "open",
  "reached",
  "closed",
  "cancelled",
]);

export const emergencySaleReasonEnum = pgEnum("emergency_sale_reason", [
  "urgent_sale",
  "moving_out",
  "graduation",
  "emergency",
]);

export const urgencyLevelEnum = pgEnum("urgency_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const emergencySaleStatusEnum = pgEnum("emergency_sale_status", [
  "active",
  "sold",
  "expired",
  "cancelled",
]);

export const seasonEnum = pgEnum("season_type", [
  "back_to_school",
  "semester_start",
  "exam_period",
  "graduation",
  "holiday",
]);

export const promotedContentTypeEnum = pgEnum("promoted_content_type", [
  "product",
  "novel",
  "entertainment",
  "hostel",
  "study_material",
  "post",
]);

export const promotionTypeEnum = pgEnum("promotion_type", [
  "featured",
  "spotlight",
  "banner",
  "boosted",
]);

export const promotionStatusEnum = pgEnum("promotion_status", [
  "pending",
  "active",
  "paused",
  "completed",
  "cancelled",
]);

export const promotionEventTypeEnum = pgEnum("promotion_event_type", [
  "impression",
  "click",
  "conversion",
]);

export const promoFlashSales = pgTable("promo_flash_sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  discountPercent: integer("discount_percent").notNull(),
  originalPrice: decimal("original_price", { precision: 12, scale: 2 }).notNull(),
  flashPrice: decimal("flash_price", { precision: 12, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  quantitySold: integer("quantity_sold").notNull().default(0),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  status: flashSaleStatusEnum("status").notNull().default("scheduled"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_promo_flash_sales_seller").on(table.sellerId),
  index("idx_promo_flash_sales_product").on(table.productId),
  index("idx_promo_flash_sales_status").on(table.status),
  index("idx_promo_flash_sales_starts_at").on(table.startsAt),
  index("idx_promo_flash_sales_ends_at").on(table.endsAt),
]);

export const bundleDeals = pgTable("bundle_deals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  bundlePrice: decimal("bundle_price", { precision: 12, scale: 2 }).notNull(),
  originalTotalPrice: decimal("original_total_price", { precision: 12, scale: 2 }).notNull(),
  status: bundleDealStatusEnum("status").notNull().default("active"),
  validFrom: timestamp("valid_from").notNull(),
  validUntil: timestamp("valid_until").notNull(),
  maxRedemptions: integer("max_redemptions"),
  currentRedemptions: integer("current_redemptions").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_bundle_deals_seller").on(table.sellerId),
  index("idx_bundle_deals_status").on(table.status),
  index("idx_bundle_deals_valid_from").on(table.validFrom),
  index("idx_bundle_deals_valid_until").on(table.validUntil),
]);

export const bundleDealItems = pgTable("bundle_deal_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bundleId: varchar("bundle_id").notNull().references(() => bundleDeals.id, { onDelete: "cascade" }),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
}, (table) => [
  index("idx_bundle_deal_items_bundle").on(table.bundleId),
  index("idx_bundle_deal_items_product").on(table.productId),
]);

export const groupBuys = pgTable("group_buys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetQuantity: integer("target_quantity").notNull(),
  currentQuantity: integer("current_quantity").notNull().default(0),
  discountPercent: integer("discount_percent").notNull(),
  originalPrice: decimal("original_price", { precision: 12, scale: 2 }).notNull(),
  groupPrice: decimal("group_price", { precision: 12, scale: 2 }).notNull(),
  status: groupBuyStatusEnum("status").notNull().default("open"),
  endsAt: timestamp("ends_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_group_buys_product").on(table.productId),
  index("idx_group_buys_seller").on(table.sellerId),
  index("idx_group_buys_status").on(table.status),
  index("idx_group_buys_ends_at").on(table.endsAt),
]);

export const groupBuyParticipants = pgTable("group_buy_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupBuyId: varchar("group_buy_id").notNull().references(() => groupBuys.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
}, (table) => [
  index("idx_group_buy_participants_group").on(table.groupBuyId),
  index("idx_group_buy_participants_user").on(table.userId),
]);

export const emergencySales = pgTable("emergency_sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: emergencySaleReasonEnum("reason").notNull(),
  urgencyLevel: urgencyLevelEnum("urgency_level").notNull(),
  discountPercent: integer("discount_percent").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  status: emergencySaleStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_emergency_sales_product").on(table.productId),
  index("idx_emergency_sales_seller").on(table.sellerId),
  index("idx_emergency_sales_status").on(table.status),
  index("idx_emergency_sales_expires_at").on(table.expiresAt),
  index("idx_emergency_sales_urgency").on(table.urgencyLevel),
]);

export const seasonalGuides = pgTable("seasonal_guides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coverImageUrl: varchar("cover_image_url", { length: 500 }),
  season: seasonEnum("season").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_seasonal_guides_season").on(table.season),
  index("idx_seasonal_guides_is_active").on(table.isActive),
  index("idx_seasonal_guides_sort_order").on(table.sortOrder),
]);

export const seasonalGuideItems = pgTable("seasonal_guide_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guideId: varchar("guide_id").notNull().references(() => seasonalGuides.id, { onDelete: "cascade" }),
  productId: varchar("product_id").references(() => products.id, { onDelete: "set null" }),
  category: varchar("category", { length: 100 }),
  recommendation: text("recommendation"),
  sortOrder: integer("sort_order").notNull().default(0),
}, (table) => [
  index("idx_seasonal_guide_items_guide").on(table.guideId),
  index("idx_seasonal_guide_items_product").on(table.productId),
  index("idx_seasonal_guide_items_sort_order").on(table.sortOrder),
]);

export const promotedContent = pgTable("promoted_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contentType: promotedContentTypeEnum("content_type").notNull(),
  contentId: varchar("content_id", { length: 255 }).notNull(),
  promotedBy: varchar("promoted_by").notNull().references(() => users.id, { onDelete: "cascade" }),
  promotionType: promotionTypeEnum("promotion_type").notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }).notNull(),
  spent: decimal("spent", { precision: 12, scale: 2 }).notNull().default("0"),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  startsAt: timestamp("starts_at").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  targetLocation: varchar("target_location", { length: 255 }),
  targetDepartments: text("target_departments").array(),
  status: promotionStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_promoted_content_content_type").on(table.contentType),
  index("idx_promoted_content_promoted_by").on(table.promotedBy),
  index("idx_promoted_content_status").on(table.status),
  index("idx_promoted_content_starts_at").on(table.startsAt),
  index("idx_promoted_content_expires_at").on(table.expiresAt),
  index("idx_promoted_content_promotion_type").on(table.promotionType),
]);

export const promotionAnalytics = pgTable("promotion_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  promotionId: varchar("promotion_id").notNull().references(() => promotedContent.id, { onDelete: "cascade" }),
  eventType: promotionEventTypeEnum("event_type").notNull(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_promotion_analytics_promotion").on(table.promotionId),
  index("idx_promotion_analytics_event_type").on(table.eventType),
  index("idx_promotion_analytics_user").on(table.userId),
  index("idx_promotion_analytics_created_at").on(table.createdAt),
]);

export const insertPromoFlashSaleSchema = createInsertSchema(promoFlashSales, {
  sellerId: z.string().min(1, "Seller ID is required"),
  productId: z.string().min(1, "Product ID is required"),
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  discountPercent: z.number().int().min(1).max(99, "Discount must be between 1-99%"),
  originalPrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid original price"),
  flashPrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid flash price"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  status: z.enum(["scheduled", "active", "ended", "cancelled"]).optional(),
}).omit({ id: true, quantitySold: true, createdAt: true });

export const updatePromoFlashSaleSchema = insertPromoFlashSaleSchema.partial();

export const insertBundleDealSchema = createInsertSchema(bundleDeals, {
  sellerId: z.string().min(1, "Seller ID is required"),
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  bundlePrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid bundle price"),
  originalTotalPrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid original total price"),
  validFrom: z.coerce.date(),
  validUntil: z.coerce.date(),
  maxRedemptions: z.number().int().min(1).optional(),
  status: z.enum(["active", "inactive", "expired"]).optional(),
}).omit({ id: true, currentRedemptions: true, createdAt: true });

export const updateBundleDealSchema = insertBundleDealSchema.partial();

export const insertBundleDealItemSchema = createInsertSchema(bundleDealItems, {
  bundleId: z.string().min(1, "Bundle ID is required"),
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().int().min(1).optional(),
}).omit({ id: true });

export const insertGroupBuySchema = createInsertSchema(groupBuys, {
  productId: z.string().min(1, "Product ID is required"),
  sellerId: z.string().min(1, "Seller ID is required"),
  targetQuantity: z.number().int().min(2, "Target quantity must be at least 2"),
  discountPercent: z.number().int().min(1).max(99, "Discount must be between 1-99%"),
  originalPrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid original price"),
  groupPrice: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid group price"),
  endsAt: z.coerce.date(),
  status: z.enum(["open", "reached", "closed", "cancelled"]).optional(),
}).omit({ id: true, currentQuantity: true, createdAt: true });

export const updateGroupBuySchema = insertGroupBuySchema.partial();

export const insertGroupBuyParticipantSchema = createInsertSchema(groupBuyParticipants, {
  groupBuyId: z.string().min(1, "Group buy ID is required"),
  userId: z.string().min(1, "User ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
}).omit({ id: true, joinedAt: true });

export const insertEmergencySaleSchema = createInsertSchema(emergencySales, {
  productId: z.string().min(1, "Product ID is required"),
  sellerId: z.string().min(1, "Seller ID is required"),
  reason: z.enum(["urgent_sale", "moving_out", "graduation", "emergency"]),
  urgencyLevel: z.enum(["low", "medium", "high", "critical"]),
  discountPercent: z.number().int().min(1).max(99, "Discount must be between 1-99%"),
  expiresAt: z.coerce.date(),
  status: z.enum(["active", "sold", "expired", "cancelled"]).optional(),
}).omit({ id: true, createdAt: true });

export const updateEmergencySaleSchema = insertEmergencySaleSchema.partial();

export const insertSeasonalGuideSchema = createInsertSchema(seasonalGuides, {
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  season: z.enum(["back_to_school", "semester_start", "exam_period", "graduation", "holiday"]),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
}).omit({ id: true, createdAt: true, updatedAt: true });

export const updateSeasonalGuideSchema = insertSeasonalGuideSchema.partial();

export const insertSeasonalGuideItemSchema = createInsertSchema(seasonalGuideItems, {
  guideId: z.string().min(1, "Guide ID is required"),
  productId: z.string().optional(),
  category: z.string().max(100).optional(),
  recommendation: z.string().optional(),
  sortOrder: z.number().int().optional(),
}).omit({ id: true });

export type PromoFlashSale = typeof promoFlashSales.$inferSelect;
export type InsertPromoFlashSale = z.infer<typeof insertPromoFlashSaleSchema>;
export type UpdatePromoFlashSale = z.infer<typeof updatePromoFlashSaleSchema>;

export type BundleDeal = typeof bundleDeals.$inferSelect;
export type InsertBundleDeal = z.infer<typeof insertBundleDealSchema>;
export type UpdateBundleDeal = z.infer<typeof updateBundleDealSchema>;

export type BundleDealItem = typeof bundleDealItems.$inferSelect;
export type InsertBundleDealItem = z.infer<typeof insertBundleDealItemSchema>;

export type GroupBuy = typeof groupBuys.$inferSelect;
export type InsertGroupBuy = z.infer<typeof insertGroupBuySchema>;
export type UpdateGroupBuy = z.infer<typeof updateGroupBuySchema>;

export type GroupBuyParticipant = typeof groupBuyParticipants.$inferSelect;
export type InsertGroupBuyParticipant = z.infer<typeof insertGroupBuyParticipantSchema>;

export type EmergencySale = typeof emergencySales.$inferSelect;
export type InsertEmergencySale = z.infer<typeof insertEmergencySaleSchema>;
export type UpdateEmergencySale = z.infer<typeof updateEmergencySaleSchema>;

export type SeasonalGuide = typeof seasonalGuides.$inferSelect;
export type InsertSeasonalGuide = z.infer<typeof insertSeasonalGuideSchema>;
export type UpdateSeasonalGuide = z.infer<typeof updateSeasonalGuideSchema>;

export type SeasonalGuideItem = typeof seasonalGuideItems.$inferSelect;
export type InsertSeasonalGuideItem = z.infer<typeof insertSeasonalGuideItemSchema>;

export const insertPromotedContentSchema = createInsertSchema(promotedContent, {
  contentType: z.enum(["product", "novel", "entertainment", "hostel", "study_material", "post"]),
  contentId: z.string().min(1, "Content ID is required"),
  promotedBy: z.string().min(1, "Promoted by user ID is required"),
  promotionType: z.enum(["featured", "spotlight", "banner", "boosted"]),
  budget: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Budget must be a positive number"),
  startsAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  targetLocation: z.string().max(255).optional(),
  targetDepartments: z.array(z.string()).optional(),
  status: z.enum(["pending", "active", "paused", "completed", "cancelled"]).optional(),
}).omit({ id: true, spent: true, impressions: true, clicks: true, createdAt: true });

export const updatePromotedContentSchema = insertPromotedContentSchema.partial();

export const insertPromotionAnalyticsSchema = createInsertSchema(promotionAnalytics, {
  promotionId: z.string().min(1, "Promotion ID is required"),
  eventType: z.enum(["impression", "click", "conversion"]),
  userId: z.string().optional(),
}).omit({ id: true, createdAt: true });

export type PromotedContent = typeof promotedContent.$inferSelect;
export type InsertPromotedContent = z.infer<typeof insertPromotedContentSchema>;
export type UpdatePromotedContent = z.infer<typeof updatePromotedContentSchema>;

export type PromotionAnalytics = typeof promotionAnalytics.$inferSelect;
export type InsertPromotionAnalytics = z.infer<typeof insertPromotionAnalyticsSchema>;
