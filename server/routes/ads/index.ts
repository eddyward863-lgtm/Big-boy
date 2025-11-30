import type { Express } from "express";
import { storage } from "../../storage";

export function registerAdsRoutes(app: Express) {
  // Get active sponsored ads
  app.get("/api/ads", async (req, res) => {
    try {
      const { type } = req.query;
      const ads = await storage.getActiveSponsoredAds(typeof type === "string" ? type : undefined);
      res.json(ads);
    } catch (error) {
      console.error("Error fetching ads:", error);
      res.status(500).json({ message: "Failed to fetch ads" });
    }
  });

  // Record ad impression
  app.post("/api/ads/:id/impression", async (req, res) => {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ message: "Ad ID is required" });
      }

      await storage.recordAdImpression(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording ad impression:", error);
      res.status(500).json({ message: "Failed to record impression" });
    }
  });

  // Record ad click
  app.post("/api/ads/:id/click", async (req, res) => {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ message: "Ad ID is required" });
      }

      await storage.recordAdClick(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording ad click:", error);
      res.status(500).json({ message: "Failed to record click" });
    }
  });
}
