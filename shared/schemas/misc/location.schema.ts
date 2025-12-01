import { sql } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const locationPrivacyEnum = pgEnum("location_privacy", ["exact", "area", "hidden"]);

export const campusPickupPoints = pgTable("campus_pickup_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCampusPickupPointSchema = createInsertSchema(campusPickupPoints).omit({
  id: true,
  createdAt: true,
});

export const updateLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationName: z.string().max(100).optional(),
});

export const updateLocationPrivacySchema = z.object({
  privacy: z.enum(["exact", "area", "hidden"]),
});

export type CampusPickupPoint = typeof campusPickupPoints.$inferSelect;
export type InsertCampusPickupPoint = z.infer<typeof insertCampusPickupPointSchema>;
export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
export type UpdateLocationPrivacyInput = z.infer<typeof updateLocationPrivacySchema>;
export type LocationPrivacy = "exact" | "area" | "hidden";
