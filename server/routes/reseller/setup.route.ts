import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import {
  createResellerSiteSchema,
  updateResellerSiteSchema,
} from "../../../shared/schema";

export function registerSetupRoutes(app: Express): void {
  app.get("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      res.json(site || null);
    } catch (error) {
      console.error("Error fetching reseller site:", error);
      res.status(500).json({ message: "Failed to fetch reseller site" });
    }
  });

  app.post("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validatedData = createResellerSiteSchema.parse(req.body) as any;

      const existingSite = await storage.getResellerSite(userId);
      if (existingSite) {
        return res.status(400).json({ message: "You already have a reseller site" });
      }

      const subdomainTaken = await storage.getResellerSiteBySubdomain(validatedData.subdomain);
      if (subdomainTaken) {
        return res.status(400).json({ message: "This subdomain is already taken" });
      }

      const tierPrices: Record<string, number> = {
        starter: 5000,
        business: 15000,
        enterprise: 50000,
      };
      const price = tierPrices[validatedData.tier] || 5000;

      const wallet = await storage.getOrCreateWallet(userId);
      if (parseFloat(wallet.balance || "0") < price) {
        return res.status(400).json({ 
          message: `Insufficient balance. You need ₦${price.toLocaleString()} for the ${validatedData.tier} plan.` 
        });
      }

      await storage.updateWalletBalance(userId, price.toString(), "subtract");
      
      await storage.createTransaction({
        walletId: wallet.id,
        type: "purchase" as any,
        amount: (-price).toString(),
        description: `Reseller ${validatedData.tier} plan setup fee`,
        status: "completed",
      });

      const site = await storage.createResellerSite({
        userId,
        tier: validatedData.tier,
        siteName: validatedData.siteName,
        subdomain: validatedData.subdomain,
        siteDescription: validatedData.siteDescription,
        contactEmail: validatedData.contactEmail,
        contactPhone: validatedData.contactPhone,
        whatsappNumber: validatedData.whatsappNumber,
        businessName: validatedData.businessName,
      } as any);

      res.status(201).json(site);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating reseller site:", error);
      res.status(500).json({ message: error.message || "Failed to create reseller site" });
    }
  });

  app.patch("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const validatedData = updateResellerSiteSchema.parse(req.body);
      
      const updatedSite = await storage.updateResellerSite(site.id, validatedData as any);
      res.json(updatedSite);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error updating reseller site:", error);
      res.status(500).json({ message: "Failed to update reseller site" });
    }
  });
}
