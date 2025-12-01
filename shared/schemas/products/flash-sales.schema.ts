import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  decimal,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { products } from './products.schema';

export const flashSales = pgTable("flash_sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  salePrice: decimal("sale_price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }).notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  quantity: integer("quantity").notNull().default(10),
  sold: integer("sold").notNull().default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_flash_sales_start_time").on(table.startTime),
  index("idx_flash_sales_end_time").on(table.endTime),
  index("idx_flash_sales_is_active").on(table.isActive),
  index("idx_flash_sales_product").on(table.productId),
]);

export const insertFlashSaleSchema = createInsertSchema(flashSales, {
  productId: z.string().min(1, "Product ID is required"),
  salePrice: z.string().min(1, "Sale price is required").refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    "Please enter a valid sale price"
  ),
  originalPrice: z.string().min(1, "Original price is required").refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    "Please enter a valid original price"
  ),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  quantity: z.number().int().min(1, "Quantity must be at least 1").default(10),
  sold: z.number().int().min(0).default(0),
  isActive: z.boolean().optional().default(true),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateFlashSaleSchema = insertFlashSaleSchema.partial();

export type InsertFlashSale = z.infer<typeof insertFlashSaleSchema>;
export type UpdateFlashSale = z.infer<typeof updateFlashSaleSchema>;
export type FlashSale = typeof flashSales.$inferSelect;
