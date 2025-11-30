import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

export function registerPricingRoutes(app: Express): void {
  app.get("/api/reseller/pricing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const pricing = await storage.getResellerPricing(site.id);
      res.json(pricing);
    } catch (error) {
      console.error("Error fetching reseller pricing:", error);
      res.status(500).json({ message: "Failed to fetch reseller pricing" });
    }
  });

  app.post("/api/reseller/pricing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const { serviceType, serviceId, costPrice, sellingPrice } = req.body;
      
      if (!serviceType || !serviceId || !costPrice || !sellingPrice) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const cost = parseFloat(costPrice);
      const sell = parseFloat(sellingPrice);
      
      if (sell < cost) {
        return res.status(400).json({ message: "Selling price cannot be less than cost price" });
      }

      const profitMargin = (((sell - cost) / cost) * 100).toFixed(2);

      const pricing = await storage.setResellerPricing({
        resellerId: site.id,
        serviceType,
        serviceId,
        costPrice: cost.toFixed(2),
        sellingPrice: sell.toFixed(2),
        profitMargin,
      } as any);

      res.json(pricing);
    } catch (error) {
      console.error("Error setting reseller pricing:", error);
      res.status(500).json({ message: "Failed to set reseller pricing" });
    }
  });

  app.delete("/api/reseller/pricing/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      await storage.deleteResellerPricing(req.params.id);
      res.json({ message: "Pricing deleted successfully" });
    } catch (error) {
      console.error("Error deleting reseller pricing:", error);
      res.status(500).json({ message: "Failed to delete reseller pricing" });
    }
  });
}
