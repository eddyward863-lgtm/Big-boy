import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

export function registerStatsRoutes(app: Express): void {
  app.get("/api/reseller/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const stats = await storage.getResellerStats(site.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching reseller stats:", error);
      res.status(500).json({ message: "Failed to fetch reseller stats" });
    }
  });

  app.get("/api/reseller/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const { limit, offset, status } = req.query;
      const transactions = await storage.getResellerTransactions(site.id, {
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        status: status as string | undefined,
      });
      
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching reseller transactions:", error);
      res.status(500).json({ message: "Failed to fetch reseller transactions" });
    }
  });

  app.get("/api/reseller/customers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const customers = await storage.getResellerCustomers(site.id);
      res.json(customers);
    } catch (error) {
      console.error("Error fetching reseller customers:", error);
      res.status(500).json({ message: "Failed to fetch reseller customers" });
    }
  });
}
