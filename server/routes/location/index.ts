import { Router } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import {
  saveUserLocationSchema,
  insertCampusPickupPointSchema,
  updateCampusPickupPointSchema,
  insertProductLocationOverrideSchema,
  nearbyProductsQuerySchema,
} from "../../../shared/schema";
import { getUserId, requireAdmin } from "../common";
import {
  calculateHaversineDistance,
  getDistanceLabel,
  isWithinCampus,
  sortByDistance,
} from "../../utils/geo";
import { z } from "zod";

const router = Router();

router.post("/location/user", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const validatedData = saveUserLocationSchema.parse(req.body);
    
    const location = await storage.saveUserLocation(userId, {
      latitude: String(validatedData.latitude),
      longitude: String(validatedData.longitude),
      address: validatedData.address,
      campus: validatedData.campus,
      building: validatedData.building,
      accuracyMeters: validatedData.accuracyMeters,
      isDefault: validatedData.isDefault,
      label: validatedData.label,
    });

    res.json({
      success: true,
      location,
      isWithinCampus: isWithinCampus(validatedData.latitude, validatedData.longitude),
    });
  } catch (error: any) {
    console.error("Error saving user location:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: "Invalid location data", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Failed to save location" });
  }
});

router.get("/location/user", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const locations = await storage.getUserLocations(userId);
    res.json({ success: true, locations });
  } catch (error: any) {
    console.error("Error getting user locations:", error);
    res.status(500).json({ success: false, message: "Failed to get locations" });
  }
});

router.get("/location/user/default", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const location = await storage.getDefaultUserLocation(userId);
    res.json({ success: true, location: location || null });
  } catch (error: any) {
    console.error("Error getting default location:", error);
    res.status(500).json({ success: false, message: "Failed to get default location" });
  }
});

router.delete("/location/user/:id", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    await storage.deleteUserLocation(id, userId);
    res.json({ success: true, message: "Location deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting user location:", error);
    res.status(500).json({ success: false, message: "Failed to delete location" });
  }
});

router.put("/location/user/:id/default", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const location = await storage.setDefaultUserLocation(id, userId);
    res.json({ success: true, location });
  } catch (error: any) {
    console.error("Error setting default location:", error);
    res.status(500).json({ success: false, message: "Failed to set default location" });
  }
});

router.put("/location/privacy", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { enabled } = req.body;
    
    if (typeof enabled !== "boolean") {
      return res.status(400).json({ success: false, message: "enabled must be a boolean" });
    }
    
    const user = await storage.updateLocationPrivacy(userId, enabled);
    res.json({ 
      success: true, 
      locationSharingEnabled: user.locationSharingEnabled,
      message: enabled ? "Location sharing enabled" : "Location sharing disabled",
    });
  } catch (error: any) {
    console.error("Error updating location privacy:", error);
    res.status(500).json({ success: false, message: "Failed to update privacy settings" });
  }
});

router.get("/location/pickup-points", async (req, res) => {
  try {
    const { zone } = req.query;
    const points = await storage.getPickupPoints(zone as string | undefined);
    res.json({ success: true, pickupPoints: points });
  } catch (error: any) {
    console.error("Error getting pickup points:", error);
    res.status(500).json({ success: false, message: "Failed to get pickup points" });
  }
});

router.get("/location/pickup-points/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const point = await storage.getPickupPoint(id);
    
    if (!point) {
      return res.status(404).json({ success: false, message: "Pickup point not found" });
    }
    
    res.json({ success: true, pickupPoint: point });
  } catch (error: any) {
    console.error("Error getting pickup point:", error);
    res.status(500).json({ success: false, message: "Failed to get pickup point" });
  }
});

router.post("/admin/location/pickup-points", isAuthenticated, requireAdmin, async (req, res) => {
  try {
    const validatedData = insertCampusPickupPointSchema.parse(req.body);
    const point = await storage.createPickupPoint(validatedData);
    res.json({ success: true, pickupPoint: point });
  } catch (error: any) {
    console.error("Error creating pickup point:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: "Invalid pickup point data", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Failed to create pickup point" });
  }
});

router.put("/admin/location/pickup-points/:id", isAuthenticated, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateCampusPickupPointSchema.parse(req.body);
    const point = await storage.updatePickupPoint(id, validatedData);
    res.json({ success: true, pickupPoint: point });
  } catch (error: any) {
    console.error("Error updating pickup point:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: "Invalid pickup point data", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Failed to update pickup point" });
  }
});

router.delete("/admin/location/pickup-points/:id", isAuthenticated, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await storage.deletePickupPoint(id);
    res.json({ success: true, message: "Pickup point deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting pickup point:", error);
    res.status(500).json({ success: false, message: "Failed to delete pickup point" });
  }
});

router.get("/products/nearby", async (req, res) => {
  try {
    const { lat, lon, radius, limit } = nearbyProductsQuerySchema.parse(req.query);
    
    const products = await storage.getProductsByDistance(lat, lon, radius, limit);
    
    const productsWithLabels = products.map((product) => ({
      ...product,
      distanceLabel: product.distanceKm !== undefined ? getDistanceLabel(product.distanceKm) : "Location unknown",
    }));
    
    res.json({ success: true, products: productsWithLabels, count: productsWithLabels.length });
  } catch (error: any) {
    console.error("Error getting nearby products:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: "Invalid query parameters", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Failed to get nearby products" });
  }
});

router.post("/products/:id/location", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id: productId } = req.params;
    
    const product = await storage.getProduct(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    
    if (product.sellerId !== userId) {
      const user = await storage.getUser(userId);
      if (user?.role !== "admin") {
        return res.status(403).json({ success: false, message: "You can only update location for your own products" });
      }
    }
    
    const validatedData = insertProductLocationOverrideSchema.parse(req.body);
    const locationOverride = await storage.setProductLocationOverride(productId, validatedData);
    
    res.json({ success: true, locationOverride });
  } catch (error: any) {
    console.error("Error setting product location:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: "Invalid location data", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Failed to set product location" });
  }
});

router.get("/products/:id/location", async (req, res) => {
  try {
    const { id: productId } = req.params;
    const locationOverride = await storage.getProductLocation(productId);
    
    if (locationOverride) {
      res.json({ success: true, location: locationOverride });
    } else {
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
      }
      
      res.json({ 
        success: true, 
        location: null,
        sellerLocation: product.seller.latitude && product.seller.longitude ? {
          latitude: product.seller.latitude,
          longitude: product.seller.longitude,
          isSellerLocation: true,
        } : null,
      });
    }
  } catch (error: any) {
    console.error("Error getting product location:", error);
    res.status(500).json({ success: false, message: "Failed to get product location" });
  }
});

router.get("/location/campus-info", async (_req, res) => {
  try {
    const { getCampusCenter, getCampusRadiusKm } = await import("../../utils/geo");
    const center = getCampusCenter();
    const radiusKm = getCampusRadiusKm();
    
    res.json({
      success: true,
      campus: {
        name: "Ekiti State University",
        shortName: "EKSU",
        center,
        radiusKm,
        zones: ["main", "north", "south", "east", "west"],
      },
    });
  } catch (error: any) {
    console.error("Error getting campus info:", error);
    res.status(500).json({ success: false, message: "Failed to get campus info" });
  }
});

router.post("/location/check-campus", async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({ success: false, message: "latitude and longitude must be numbers" });
    }
    
    const withinCampus = isWithinCampus(latitude, longitude);
    
    res.json({
      success: true,
      withinCampus,
      latitude,
      longitude,
    });
  } catch (error: any) {
    console.error("Error checking campus location:", error);
    res.status(500).json({ success: false, message: "Failed to check campus location" });
  }
});

router.post("/location/calculate-distance", async (req, res) => {
  try {
    const { from, to } = req.body;
    
    if (!from || !to || 
        typeof from.latitude !== "number" || typeof from.longitude !== "number" ||
        typeof to.latitude !== "number" || typeof to.longitude !== "number") {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid coordinates. Provide 'from' and 'to' objects with latitude and longitude numbers" 
      });
    }
    
    const distanceKm = calculateHaversineDistance(
      from.latitude, from.longitude,
      to.latitude, to.longitude
    );
    
    res.json({
      success: true,
      distanceKm,
      distanceLabel: getDistanceLabel(distanceKm),
    });
  } catch (error: any) {
    console.error("Error calculating distance:", error);
    res.status(500).json({ success: false, message: "Failed to calculate distance" });
  }
});

export function registerLocationRoutes(app: any) {
  app.use("/api", router);
}

export default router;
