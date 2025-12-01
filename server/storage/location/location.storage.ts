import { db } from "../../db";
import {
  userLocations,
  campusPickupPoints,
  productLocationOverrides,
  users,
  products,
  type UserLocation,
  type InsertUserLocation,
  type CampusPickupPoint,
  type InsertCampusPickupPoint,
  type UpdateCampusPickupPoint,
  type ProductLocationOverride,
  type InsertProductLocationOverride,
  type User,
  type Product,
} from "../../../shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { calculateHaversineDistance, calculateBoundingBox } from "../../utils/geo";

export class LocationStorage {
  async saveUserLocation(userId: string, data: InsertUserLocation): Promise<UserLocation> {
    if (data.isDefault) {
      await db
        .update(userLocations)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(userLocations.userId, userId));
    }

    const [location] = await db
      .insert(userLocations)
      .values({
        ...data,
        userId,
        latitude: String(data.latitude),
        longitude: String(data.longitude),
      })
      .returning();
    return location;
  }

  async getUserLocations(userId: string): Promise<UserLocation[]> {
    return await db
      .select()
      .from(userLocations)
      .where(eq(userLocations.userId, userId))
      .orderBy(desc(userLocations.isDefault), desc(userLocations.createdAt));
  }

  async getDefaultUserLocation(userId: string): Promise<UserLocation | undefined> {
    const [location] = await db
      .select()
      .from(userLocations)
      .where(and(eq(userLocations.userId, userId), eq(userLocations.isDefault, true)));
    
    if (!location) {
      const [fallback] = await db
        .select()
        .from(userLocations)
        .where(eq(userLocations.userId, userId))
        .orderBy(desc(userLocations.createdAt))
        .limit(1);
      return fallback;
    }
    return location;
  }

  async deleteUserLocation(id: string, userId: string): Promise<void> {
    await db
      .delete(userLocations)
      .where(and(eq(userLocations.id, id), eq(userLocations.userId, userId)));
  }

  async setDefaultUserLocation(id: string, userId: string): Promise<UserLocation> {
    await db
      .update(userLocations)
      .set({ isDefault: false, updatedAt: new Date() })
      .where(eq(userLocations.userId, userId));

    const [updated] = await db
      .update(userLocations)
      .set({ isDefault: true, updatedAt: new Date() })
      .where(and(eq(userLocations.id, id), eq(userLocations.userId, userId)))
      .returning();

    if (!updated) {
      throw new Error("Location not found or doesn't belong to user");
    }
    return updated;
  }

  async updateLocationPrivacy(userId: string, enabled: boolean): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ locationSharingEnabled: enabled, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async createPickupPoint(data: InsertCampusPickupPoint): Promise<CampusPickupPoint> {
    const [point] = await db
      .insert(campusPickupPoints)
      .values({
        ...data,
        latitude: String(data.latitude),
        longitude: String(data.longitude),
      })
      .returning();
    return point;
  }

  async getPickupPoints(campusZone?: string): Promise<CampusPickupPoint[]> {
    if (campusZone) {
      return await db
        .select()
        .from(campusPickupPoints)
        .where(
          and(
            eq(campusPickupPoints.isActive, true),
            eq(campusPickupPoints.campusZone, campusZone as any)
          )
        )
        .orderBy(campusPickupPoints.name);
    }
    return await db
      .select()
      .from(campusPickupPoints)
      .where(eq(campusPickupPoints.isActive, true))
      .orderBy(campusPickupPoints.name);
  }

  async getPickupPoint(id: string): Promise<CampusPickupPoint | undefined> {
    const [point] = await db
      .select()
      .from(campusPickupPoints)
      .where(eq(campusPickupPoints.id, id));
    return point;
  }

  async updatePickupPoint(id: string, data: UpdateCampusPickupPoint): Promise<CampusPickupPoint> {
    const updateData: Record<string, any> = { ...data };
    if (data.latitude !== undefined) {
      updateData.latitude = String(data.latitude);
    }
    if (data.longitude !== undefined) {
      updateData.longitude = String(data.longitude);
    }

    const [updated] = await db
      .update(campusPickupPoints)
      .set(updateData)
      .where(eq(campusPickupPoints.id, id))
      .returning();

    if (!updated) {
      throw new Error("Pickup point not found");
    }
    return updated;
  }

  async deletePickupPoint(id: string): Promise<void> {
    await db.delete(campusPickupPoints).where(eq(campusPickupPoints.id, id));
  }

  async setProductLocationOverride(
    productId: string,
    data: InsertProductLocationOverride
  ): Promise<ProductLocationOverride> {
    const existing = await this.getProductLocation(productId);

    const insertData: Record<string, any> = {
      ...data,
      productId,
    };
    if (data.latitude !== undefined && data.latitude !== null) {
      insertData.latitude = String(data.latitude);
    }
    if (data.longitude !== undefined && data.longitude !== null) {
      insertData.longitude = String(data.longitude);
    }

    if (existing) {
      const [updated] = await db
        .update(productLocationOverrides)
        .set({ ...insertData, updatedAt: new Date() })
        .where(eq(productLocationOverrides.productId, productId))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(productLocationOverrides)
      .values(insertData)
      .returning();
    return created;
  }

  async getProductLocation(productId: string): Promise<ProductLocationOverride | undefined> {
    const [location] = await db
      .select()
      .from(productLocationOverrides)
      .where(eq(productLocationOverrides.productId, productId));
    return location;
  }

  async getProductsByDistance(
    lat: number,
    lon: number,
    radiusKm: number,
    limit: number
  ): Promise<(Product & { seller: User; distanceKm?: number })[]> {
    const bounds = calculateBoundingBox(lat, lon, radiusKm);

    const allProducts = await db
      .select()
      .from(products)
      .leftJoin(users, eq(products.sellerId, users.id))
      .leftJoin(productLocationOverrides, eq(products.id, productLocationOverrides.productId))
      .where(eq(products.isAvailable, true));

    const productsWithDistance: (Product & { seller: User; distanceKm: number })[] = [];

    for (const row of allProducts) {
      if (!row.products || !row.users) continue;

      let productLat: number | null = null;
      let productLon: number | null = null;

      if (row.product_location_overrides?.latitude && row.product_location_overrides?.longitude) {
        productLat = parseFloat(row.product_location_overrides.latitude);
        productLon = parseFloat(row.product_location_overrides.longitude);
      } else if (row.users.latitude && row.users.longitude) {
        productLat = parseFloat(row.users.latitude);
        productLon = parseFloat(row.users.longitude);
      } else if (row.users.defaultLatitude && row.users.defaultLongitude) {
        productLat = parseFloat(row.users.defaultLatitude);
        productLon = parseFloat(row.users.defaultLongitude);
      }

      if (
        productLat !== null &&
        productLon !== null &&
        !isNaN(productLat) &&
        !isNaN(productLon)
      ) {
        if (
          productLat >= bounds.minLat &&
          productLat <= bounds.maxLat &&
          productLon >= bounds.minLon &&
          productLon <= bounds.maxLon
        ) {
          const distanceKm = calculateHaversineDistance(lat, lon, productLat, productLon);
          if (distanceKm <= radiusKm) {
            productsWithDistance.push({
              ...row.products,
              seller: row.users,
              distanceKm,
            });
          }
        }
      }
    }

    productsWithDistance.sort((a, b) => a.distanceKm - b.distanceKm);

    return productsWithDistance.slice(0, limit);
  }

  async getAllPickupPoints(): Promise<CampusPickupPoint[]> {
    return await db
      .select()
      .from(campusPickupPoints)
      .orderBy(campusPickupPoints.name);
  }
}
