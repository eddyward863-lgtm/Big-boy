import { sql } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  decimal,
  integer,
  jsonb,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "../auth/users.schema";
import { products } from "../products/products.schema";

export const locationPrivacyEnum = pgEnum("location_privacy", ["exact", "area", "hidden"]);
export const campusZoneEnum = pgEnum("campus_zone", ["main", "north", "south", "east", "west"]);

export const userLocations = pgTable("user_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  address: text("address"),
  campus: varchar("campus", { length: 100 }),
  building: varchar("building", { length: 100 }),
  accuracyMeters: integer("accuracy_meters"),
  isDefault: boolean("is_default").default(false),
  label: varchar("label", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_locations_user").on(table.userId),
  index("idx_user_locations_default").on(table.userId, table.isDefault),
]);

export const campusPickupPoints = pgTable("campus_pickup_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  description: text("description"),
  buildingName: varchar("building_name", { length: 100 }),
  campusZone: campusZoneEnum("campus_zone").default("main"),
  isActive: boolean("is_active").default(true),
  operatingHours: jsonb("operating_hours"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_pickup_points_active").on(table.isActive),
  index("idx_pickup_points_zone").on(table.campusZone),
]);

export const productLocationOverrides = pgTable("product_location_overrides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  pickupPointId: varchar("pickup_point_id").references(() => campusPickupPoints.id, { onDelete: "set null" }),
  customAddress: text("custom_address"),
  isDeliveryAvailable: boolean("is_delivery_available").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_product_location_product").on(table.productId),
  index("idx_product_location_pickup").on(table.pickupPointId),
]);

export const insertUserLocationSchema = createInsertSchema(userLocations, {
  latitude: z.string().or(z.number()).transform(val => String(val)),
  longitude: z.string().or(z.number()).transform(val => String(val)),
  address: z.string().max(500).optional().nullable(),
  campus: z.string().max(100).optional().nullable(),
  building: z.string().max(100).optional().nullable(),
  accuracyMeters: z.number().int().min(0).max(10000).optional().nullable(),
  isDefault: z.boolean().optional().default(false),
  label: z.enum(["home", "hostel", "department", "other"]).optional().nullable(),
}).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCampusPickupPointSchema = createInsertSchema(campusPickupPoints, {
  name: z.string().min(2).max(100),
  latitude: z.string().or(z.number()).transform(val => String(val)),
  longitude: z.string().or(z.number()).transform(val => String(val)),
  description: z.string().max(500).optional().nullable(),
  buildingName: z.string().max(100).optional().nullable(),
  campusZone: z.enum(["main", "north", "south", "east", "west"]).optional().default("main"),
  isActive: z.boolean().optional().default(true),
  operatingHours: z.object({
    monday: z.object({ open: z.string(), close: z.string() }).optional(),
    tuesday: z.object({ open: z.string(), close: z.string() }).optional(),
    wednesday: z.object({ open: z.string(), close: z.string() }).optional(),
    thursday: z.object({ open: z.string(), close: z.string() }).optional(),
    friday: z.object({ open: z.string(), close: z.string() }).optional(),
    saturday: z.object({ open: z.string(), close: z.string() }).optional(),
    sunday: z.object({ open: z.string(), close: z.string() }).optional(),
  }).optional().nullable(),
}).omit({
  id: true,
  createdAt: true,
});

export const updateCampusPickupPointSchema = insertCampusPickupPointSchema.partial();

export const insertProductLocationOverrideSchema = createInsertSchema(productLocationOverrides, {
  latitude: z.string().or(z.number()).transform(val => val ? String(val) : null).optional().nullable(),
  longitude: z.string().or(z.number()).transform(val => val ? String(val) : null).optional().nullable(),
  pickupPointId: z.string().optional().nullable(),
  customAddress: z.string().max(500).optional().nullable(),
  isDeliveryAvailable: z.boolean().optional().default(false),
}).omit({
  id: true,
  productId: true,
  createdAt: true,
  updatedAt: true,
});

export const updateLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationName: z.string().max(100).optional(),
});

export const updateLocationPrivacySchema = z.object({
  privacy: z.enum(["exact", "area", "hidden"]),
});

export const saveUserLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().max(500).optional(),
  campus: z.string().max(100).optional(),
  building: z.string().max(100).optional(),
  accuracyMeters: z.number().int().min(0).max(10000).optional(),
  isDefault: z.boolean().optional(),
  label: z.enum(["home", "hostel", "department", "other"]).optional(),
});

export const nearbyProductsQuerySchema = z.object({
  lat: z.string().transform(val => parseFloat(val)),
  lon: z.string().transform(val => parseFloat(val)),
  radius: z.string().transform(val => parseFloat(val)).optional().default("5"),
  limit: z.string().transform(val => parseInt(val)).optional().default("50"),
});

export type UserLocation = typeof userLocations.$inferSelect;
export type InsertUserLocation = z.infer<typeof insertUserLocationSchema>;
export type CampusPickupPoint = typeof campusPickupPoints.$inferSelect;
export type InsertCampusPickupPoint = z.infer<typeof insertCampusPickupPointSchema>;
export type UpdateCampusPickupPoint = z.infer<typeof updateCampusPickupPointSchema>;
export type ProductLocationOverride = typeof productLocationOverrides.$inferSelect;
export type InsertProductLocationOverride = z.infer<typeof insertProductLocationOverrideSchema>;
export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
export type UpdateLocationPrivacyInput = z.infer<typeof updateLocationPrivacySchema>;
export type SaveUserLocationInput = z.infer<typeof saveUserLocationSchema>;
export type NearbyProductsQuery = z.infer<typeof nearbyProductsQuerySchema>;
export type LocationPrivacy = "exact" | "area" | "hidden";
export type CampusZone = "main" | "north" | "south" | "east" | "west";
export type LocationLabel = "home" | "hostel" | "department" | "other";
