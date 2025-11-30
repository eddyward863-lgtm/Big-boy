import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

export function registerApiKeysRoutes(app: Express): void {
  app.post("/api/reseller/api-keys", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      if (site.apiKey) {
        return res.status(400).json({ message: "API keys already generated. Revoke existing keys first." });
      }

      const { apiKey, apiSecret, webhookSecret } = req.body;
      
      if (!apiKey || !apiSecret || !webhookSecret) {
        return res.status(400).json({ message: "Missing required credentials" });
      }

      const user = await storage.getUser(userId);
      const isAdmin = user?.role === "admin";

      if (!isAdmin) {
        const wallet = await storage.getWallet(userId);
        if (!wallet || parseFloat(wallet.balance || "0") < 5000) {
          return res.status(400).json({ message: "Insufficient balance. API access costs ₦5,000" });
        }

        await storage.updateWalletBalance(userId, "5000", "subtract");

        await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase" as any,
          amount: "-5000.00",
          description: "API Access Fee - Reseller API Keys Generation",
          status: "completed",
        });
      }

      const updatedSite = await storage.updateResellerSite(site.id, {
        apiKey,
        apiSecret,
        apiWebhookSecret: webhookSecret,
        apiEnabled: true,
        apiCreatedAt: new Date(),
      } as any) as any;

      res.json({ 
        message: "API keys generated successfully",
        apiKey: updatedSite.apiKey,
        apiEnabled: updatedSite.apiEnabled,
      });
    } catch (error) {
      console.error("Error generating API keys:", error);
      res.status(500).json({ message: "Failed to generate API keys" });
    }
  });

  app.delete("/api/reseller/api-keys", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      if (!site.apiKey) {
        return res.status(400).json({ message: "No API keys to revoke" });
      }

      await storage.updateResellerSite(site.id, {
        apiKey: null,
        apiSecret: null,
        apiWebhookSecret: null,
        apiEnabled: false,
      } as any);

      res.json({ message: "API keys revoked successfully" });
    } catch (error) {
      console.error("Error revoking API keys:", error);
      res.status(500).json({ message: "Failed to revoke API keys" });
    }
  });
}
