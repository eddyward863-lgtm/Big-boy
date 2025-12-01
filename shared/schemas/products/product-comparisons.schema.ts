import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';

export const productComparisons = pgTable("product_comparisons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productIds: text("product_ids").array().notNull(),
  name: varchar("name", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_product_comparisons_user").on(table.userId),
]);

export const insertProductComparisonSchema = createInsertSchema(productComparisons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const createProductComparisonSchema = z.object({
  productIds: z.array(z.string()).min(2, "At least 2 products required").max(4, "Maximum 4 products allowed"),
  name: z.string().max(100).optional(),
});

export type ProductComparison = typeof productComparisons.$inferSelect;
export type InsertProductComparison = z.infer<typeof insertProductComparisonSchema>;
