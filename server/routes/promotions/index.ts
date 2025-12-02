import { Router, Request, Response, NextFunction, RequestHandler } from "express";
import { storage } from "../../storage/DatabaseStorage";
import {
  insertPromoFlashSaleSchema,
  updatePromoFlashSaleSchema,
  insertBundleDealSchema,
  updateBundleDealSchema,
  insertBundleDealItemSchema,
  insertGroupBuySchema,
  insertGroupBuyParticipantSchema,
  insertEmergencySaleSchema,
  updateEmergencySaleSchema,
  insertSeasonalGuideSchema,
  updateSeasonalGuideSchema,
  insertSeasonalGuideItemSchema,
  insertPromotedContentSchema,
  updatePromotedContentSchema,
  insertPromotionAnalyticsSchema,
} from "../../../shared/schema";

const router = Router();

interface AuthenticatedRequest extends Request {
  user?: { id: string; role?: string };
}

const isAuthenticated: RequestHandler = (req: Request, res: Response, next: NextFunction): any => {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
};

const isAdmin: RequestHandler = (req: Request, res: Response, next: NextFunction): any => {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.user || authReq.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

const isSeller: RequestHandler = (req: Request, res: Response, next: NextFunction): any => {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
};

// ==================== FLASH SALES ROUTES ====================

router.post("/flash-sales", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const validatedData = insertPromoFlashSaleSchema.parse({
      ...req.body,
      sellerId: authReq.user!.id,
    });
    const flashSale = await storage.createPromoFlashSale(validatedData);
    res.status(201).json(flashSale);
  } catch (error: any) {
    console.error("Error creating flash sale:", error);
    res.status(400).json({ error: error.message || "Failed to create flash sale" });
  }
});

router.get("/flash-sales", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { status, sellerId } = req.query;
    const flashSales = await storage.getPromoFlashSales({
      status: status as string | undefined,
      sellerId: sellerId as string | undefined,
    });
    res.json(flashSales);
  } catch (error: any) {
    console.error("Error fetching flash sales:", error);
    res.status(500).json({ error: "Failed to fetch flash sales" });
  }
});

router.get("/flash-sales/active", async (_req: Request, res: Response) => {
  try {
    const flashSales = await storage.getActivePromoFlashSales();
    res.json(flashSales);
  } catch (error: any) {
    console.error("Error fetching active flash sales:", error);
    res.status(500).json({ error: "Failed to fetch active flash sales" });
  }
});

router.get("/flash-sales/:id", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const flashSale = await storage.getPromoFlashSale(req.params.id);
    if (!flashSale) {
      return res.status(404).json({ error: "Flash sale not found" });
    }
    res.json(flashSale);
  } catch (error: any) {
    console.error("Error fetching flash sale:", error);
    res.status(500).json({ error: "Failed to fetch flash sale" });
  }
});

router.put("/flash-sales/:id", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingFlashSale = await storage.getPromoFlashSale(req.params.id);
    if (!existingFlashSale) {
      return res.status(404).json({ error: "Flash sale not found" });
    }
    if (existingFlashSale.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only update your own flash sales" });
    }
    const validatedData = updatePromoFlashSaleSchema.parse(req.body);
    const updated = await storage.updatePromoFlashSale(req.params.id, validatedData);
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating flash sale:", error);
    res.status(400).json({ error: error.message || "Failed to update flash sale" });
  }
});

router.delete("/flash-sales/:id", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingFlashSale = await storage.getPromoFlashSale(req.params.id);
    if (!existingFlashSale) {
      return res.status(404).json({ error: "Flash sale not found" });
    }
    if (existingFlashSale.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only cancel your own flash sales" });
    }
    const cancelled = await storage.cancelPromoFlashSale(req.params.id);
    res.json(cancelled);
  } catch (error: any) {
    console.error("Error cancelling flash sale:", error);
    res.status(500).json({ error: "Failed to cancel flash sale" });
  }
});

router.post("/flash-sales/:id/purchase", isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { quantity = 1 } = req.body;
    const flashSale = await storage.getPromoFlashSale(req.params.id);
    if (!flashSale) {
      return res.status(404).json({ error: "Flash sale not found" });
    }
    if (flashSale.status !== "active") {
      return res.status(400).json({ error: "Flash sale is not active" });
    }
    const updated = await storage.processPromoFlashSalePurchase(req.params.id, quantity);
    if (!updated) {
      return res.status(400).json({ error: "Not enough quantity available" });
    }
    res.json(updated);
  } catch (error: any) {
    console.error("Error processing flash sale purchase:", error);
    res.status(500).json({ error: "Failed to process purchase" });
  }
});

// ==================== BUNDLE DEALS ROUTES ====================

router.post("/bundles", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const validatedData = insertBundleDealSchema.parse({
      ...req.body,
      sellerId: authReq.user!.id,
    });
    const bundle = await storage.createBundleDeal(validatedData);
    res.status(201).json(bundle);
  } catch (error: any) {
    console.error("Error creating bundle deal:", error);
    res.status(400).json({ error: error.message || "Failed to create bundle deal" });
  }
});

router.get("/bundles", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { status } = req.query;
    const bundles = await storage.getBundleDeals({ status: status as string | undefined });
    res.json(bundles);
  } catch (error: any) {
    console.error("Error fetching bundle deals:", error);
    res.status(500).json({ error: "Failed to fetch bundle deals" });
  }
});

router.get("/bundles/seller", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const bundles = await storage.getSellerBundleDeals(authReq.user!.id);
    res.json(bundles);
  } catch (error: any) {
    console.error("Error fetching seller bundle deals:", error);
    res.status(500).json({ error: "Failed to fetch bundle deals" });
  }
});

router.get("/bundles/:id", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const bundle = await storage.getBundleDeal(req.params.id);
    if (!bundle) {
      return res.status(404).json({ error: "Bundle deal not found" });
    }
    res.json(bundle);
  } catch (error: any) {
    console.error("Error fetching bundle deal:", error);
    res.status(500).json({ error: "Failed to fetch bundle deal" });
  }
});

router.put("/bundles/:id", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingBundle = await storage.getBundleDeal(req.params.id);
    if (!existingBundle) {
      return res.status(404).json({ error: "Bundle deal not found" });
    }
    if (existingBundle.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only update your own bundle deals" });
    }
    const validatedData = updateBundleDealSchema.parse(req.body);
    const updated = await storage.updateBundleDeal(req.params.id, validatedData);
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating bundle deal:", error);
    res.status(400).json({ error: error.message || "Failed to update bundle deal" });
  }
});

router.post("/bundles/:id/items", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingBundle = await storage.getBundleDeal(req.params.id);
    if (!existingBundle) {
      return res.status(404).json({ error: "Bundle deal not found" });
    }
    if (existingBundle.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only add items to your own bundle deals" });
    }
    const validatedData = insertBundleDealItemSchema.parse({
      ...req.body,
      bundleId: req.params.id,
    });
    const item = await storage.addBundleItem(validatedData);
    res.status(201).json(item);
  } catch (error: any) {
    console.error("Error adding bundle item:", error);
    res.status(400).json({ error: error.message || "Failed to add bundle item" });
  }
});

router.delete("/bundles/:id/items/:itemId", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingBundle = await storage.getBundleDeal(req.params.id);
    if (!existingBundle) {
      return res.status(404).json({ error: "Bundle deal not found" });
    }
    if (existingBundle.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only remove items from your own bundle deals" });
    }
    await storage.removeBundleItem(req.params.itemId);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error removing bundle item:", error);
    res.status(500).json({ error: "Failed to remove bundle item" });
  }
});

router.post("/bundles/:id/purchase", isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const bundle = await storage.getBundleDeal(req.params.id);
    if (!bundle) {
      return res.status(404).json({ error: "Bundle deal not found" });
    }
    if (bundle.status !== "active") {
      return res.status(400).json({ error: "Bundle deal is not active" });
    }
    const updated = await storage.purchaseBundle(req.params.id, authReq.user!.id);
    if (!updated) {
      return res.status(400).json({ error: "Bundle has reached maximum redemptions" });
    }
    res.json(updated);
  } catch (error: any) {
    console.error("Error purchasing bundle:", error);
    res.status(500).json({ error: "Failed to purchase bundle" });
  }
});

// ==================== GROUP BUYS ROUTES ====================

router.post("/group-buys", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const validatedData = insertGroupBuySchema.parse({
      ...req.body,
      sellerId: authReq.user!.id,
    });
    const groupBuy = await storage.createGroupBuy(validatedData);
    res.status(201).json(groupBuy);
  } catch (error: any) {
    console.error("Error creating group buy:", error);
    res.status(400).json({ error: error.message || "Failed to create group buy" });
  }
});

router.get("/group-buys", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { status, sellerId } = req.query;
    const groupBuys = await storage.getGroupBuys({
      status: status as string | undefined,
      sellerId: sellerId as string | undefined,
    });
    res.json(groupBuys);
  } catch (error: any) {
    console.error("Error fetching group buys:", error);
    res.status(500).json({ error: "Failed to fetch group buys" });
  }
});

router.get("/group-buys/active", async (_req: Request, res: Response) => {
  try {
    const groupBuys = await storage.getActiveGroupBuys();
    res.json(groupBuys);
  } catch (error: any) {
    console.error("Error fetching active group buys:", error);
    res.status(500).json({ error: "Failed to fetch active group buys" });
  }
});

router.get("/group-buys/:id", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const groupBuy = await storage.getGroupBuy(req.params.id);
    if (!groupBuy) {
      return res.status(404).json({ error: "Group buy not found" });
    }
    res.json(groupBuy);
  } catch (error: any) {
    console.error("Error fetching group buy:", error);
    res.status(500).json({ error: "Failed to fetch group buy" });
  }
});

router.post("/group-buys/:id/join", isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { quantity = 1 } = req.body;
    const groupBuy = await storage.getGroupBuy(req.params.id);
    if (!groupBuy) {
      return res.status(404).json({ error: "Group buy not found" });
    }
    if (groupBuy.status !== "open") {
      return res.status(400).json({ error: "Group buy is not open for joining" });
    }
    const participant = await storage.joinGroupBuy(req.params.id, authReq.user!.id, quantity);
    res.status(201).json(participant);
  } catch (error: any) {
    console.error("Error joining group buy:", error);
    res.status(500).json({ error: "Failed to join group buy" });
  }
});

router.delete("/group-buys/:id/leave", isAuthenticated, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const groupBuy = await storage.getGroupBuy(req.params.id);
    if (!groupBuy) {
      return res.status(404).json({ error: "Group buy not found" });
    }
    if (groupBuy.status === "closed" || groupBuy.status === "cancelled") {
      return res.status(400).json({ error: "Cannot leave a closed or cancelled group buy" });
    }
    await storage.leaveGroupBuy(req.params.id, authReq.user!.id);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error leaving group buy:", error);
    res.status(500).json({ error: "Failed to leave group buy" });
  }
});

router.post("/group-buys/:id/close", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const groupBuy = await storage.getGroupBuy(req.params.id);
    if (!groupBuy) {
      return res.status(404).json({ error: "Group buy not found" });
    }
    if (groupBuy.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only close your own group buys" });
    }
    const closed = await storage.closeGroupBuy(req.params.id);
    res.json(closed);
  } catch (error: any) {
    console.error("Error closing group buy:", error);
    res.status(500).json({ error: "Failed to close group buy" });
  }
});

// ==================== EMERGENCY SALES ROUTES ====================

router.post("/emergency-sales", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const validatedData = insertEmergencySaleSchema.parse({
      ...req.body,
      sellerId: authReq.user!.id,
    });
    const emergencySale = await storage.createEmergencySale(validatedData);
    res.status(201).json(emergencySale);
  } catch (error: any) {
    console.error("Error creating emergency sale:", error);
    res.status(400).json({ error: error.message || "Failed to create emergency sale" });
  }
});

router.get("/emergency-sales", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { status, urgencyLevel, reason } = req.query;
    const emergencySales = await storage.getEmergencySales({
      status: status as string | undefined,
      urgencyLevel: urgencyLevel as string | undefined,
      reason: reason as string | undefined,
    });
    res.json(emergencySales);
  } catch (error: any) {
    console.error("Error fetching emergency sales:", error);
    res.status(500).json({ error: "Failed to fetch emergency sales" });
  }
});

router.get("/emergency-sales/active", async (_req: Request, res: Response) => {
  try {
    const emergencySales = await storage.getActiveEmergencySales();
    res.json(emergencySales);
  } catch (error: any) {
    console.error("Error fetching active emergency sales:", error);
    res.status(500).json({ error: "Failed to fetch active emergency sales" });
  }
});

router.get("/emergency-sales/:id", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const emergencySale = await storage.getEmergencySale(req.params.id);
    if (!emergencySale) {
      return res.status(404).json({ error: "Emergency sale not found" });
    }
    res.json(emergencySale);
  } catch (error: any) {
    console.error("Error fetching emergency sale:", error);
    res.status(500).json({ error: "Failed to fetch emergency sale" });
  }
});

router.put("/emergency-sales/:id", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingEmergencySale = await storage.getEmergencySale(req.params.id);
    if (!existingEmergencySale) {
      return res.status(404).json({ error: "Emergency sale not found" });
    }
    if (existingEmergencySale.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only update your own emergency sales" });
    }
    const validatedData = updateEmergencySaleSchema.parse(req.body);
    const updated = await storage.updateEmergencySale(req.params.id, validatedData);
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating emergency sale:", error);
    res.status(400).json({ error: error.message || "Failed to update emergency sale" });
  }
});

router.post("/emergency-sales/:id/sold", isAuthenticated, isSeller, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const existingEmergencySale = await storage.getEmergencySale(req.params.id);
    if (!existingEmergencySale) {
      return res.status(404).json({ error: "Emergency sale not found" });
    }
    if (existingEmergencySale.sellerId !== authReq.user!.id) {
      return res.status(403).json({ error: "You can only mark your own emergency sales as sold" });
    }
    const updated = await storage.markEmergencySold(req.params.id);
    res.json(updated);
  } catch (error: any) {
    console.error("Error marking emergency sale as sold:", error);
    res.status(500).json({ error: "Failed to mark emergency sale as sold" });
  }
});

// ==================== SEASONAL GUIDES ROUTES ====================

router.get("/seasonal-guides", async (_req: Request, res: Response) => {
  try {
    const guides = await storage.getActiveSeasonalGuides();
    res.json(guides);
  } catch (error: any) {
    console.error("Error fetching seasonal guides:", error);
    res.status(500).json({ error: "Failed to fetch seasonal guides" });
  }
});

router.get("/seasonal-guides/:id", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const guide = await storage.getSeasonalGuide(req.params.id);
    if (!guide) {
      return res.status(404).json({ error: "Seasonal guide not found" });
    }
    res.json(guide);
  } catch (error: any) {
    console.error("Error fetching seasonal guide:", error);
    res.status(500).json({ error: "Failed to fetch seasonal guide" });
  }
});

export default router;

// Admin routes for seasonal guides
export const adminRouter = Router();

adminRouter.post("/seasonal-guides", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const validatedData = insertSeasonalGuideSchema.parse(req.body);
    const guide = await storage.createSeasonalGuide(validatedData);
    res.status(201).json(guide);
  } catch (error: any) {
    console.error("Error creating seasonal guide:", error);
    res.status(400).json({ error: error.message || "Failed to create seasonal guide" });
  }
});

adminRouter.get("/seasonal-guides", isAuthenticated, isAdmin, async (_req: Request, res: Response) => {
  try {
    const guides = await storage.getSeasonalGuides(true);
    res.json(guides);
  } catch (error: any) {
    console.error("Error fetching all seasonal guides:", error);
    res.status(500).json({ error: "Failed to fetch seasonal guides" });
  }
});

adminRouter.put("/seasonal-guides/:id", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const validatedData = updateSeasonalGuideSchema.parse(req.body);
    const updated = await storage.updateSeasonalGuide(req.params.id, validatedData);
    if (!updated) {
      return res.status(404).json({ error: "Seasonal guide not found" });
    }
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating seasonal guide:", error);
    res.status(400).json({ error: error.message || "Failed to update seasonal guide" });
  }
});

adminRouter.post("/seasonal-guides/:id/items", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const guide = await storage.getSeasonalGuide(req.params.id);
    if (!guide) {
      return res.status(404).json({ error: "Seasonal guide not found" });
    }
    const validatedData = insertSeasonalGuideItemSchema.parse({
      ...req.body,
      guideId: req.params.id,
    });
    const item = await storage.addSeasonalGuideItem(validatedData);
    res.status(201).json(item);
  } catch (error: any) {
    console.error("Error adding seasonal guide item:", error);
    res.status(400).json({ error: error.message || "Failed to add seasonal guide item" });
  }
});

adminRouter.delete("/seasonal-guides/:id/items/:itemId", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const guide = await storage.getSeasonalGuide(req.params.id);
    if (!guide) {
      return res.status(404).json({ error: "Seasonal guide not found" });
    }
    await storage.removeSeasonalGuideItem(req.params.itemId);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error removing seasonal guide item:", error);
    res.status(500).json({ error: "Failed to remove seasonal guide item" });
  }
});

// ==================== PROMOTED CONTENT ADMIN ROUTES ====================

adminRouter.get("/promotions", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const { status, contentType, promotionType } = req.query;
    const promotions = await storage.getPromotedContent({
      status: status as string | undefined,
      contentType: contentType as string | undefined,
      promotionType: promotionType as string | undefined,
    });
    res.json(promotions);
  } catch (error: any) {
    console.error("Error fetching promotions:", error);
    res.status(500).json({ error: "Failed to fetch promotions" });
  }
});

adminRouter.get("/promotions/:id", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const promotion = await storage.getPromotedContentById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    res.json(promotion);
  } catch (error: any) {
    console.error("Error fetching promotion:", error);
    res.status(500).json({ error: "Failed to fetch promotion" });
  }
});

adminRouter.post("/promotions", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const validatedData = insertPromotedContentSchema.parse({
      ...req.body,
      promotedBy: authReq.user!.id,
    });
    const promotion = await storage.createPromotedContent(validatedData);
    res.status(201).json(promotion);
  } catch (error: any) {
    console.error("Error creating promotion:", error);
    res.status(400).json({ error: error.message || "Failed to create promotion" });
  }
});

adminRouter.patch("/promotions/:id", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const existing = await storage.getPromotedContentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    const validatedData = updatePromotedContentSchema.parse(req.body);
    const updated = await storage.updatePromotedContent(req.params.id, validatedData);
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating promotion:", error);
    res.status(400).json({ error: error.message || "Failed to update promotion" });
  }
});

adminRouter.patch("/promotions/:id/status", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    if (!["pending", "active", "paused", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const existing = await storage.getPromotedContentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    const updated = await storage.updatePromotedContentStatus(req.params.id, status);
    res.json(updated);
  } catch (error: any) {
    console.error("Error updating promotion status:", error);
    res.status(500).json({ error: "Failed to update promotion status" });
  }
});

adminRouter.get("/promotions/:id/analytics", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const existing = await storage.getPromotedContentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    const analytics = await storage.getPromotionAnalytics(req.params.id);
    res.json(analytics);
  } catch (error: any) {
    console.error("Error fetching promotion analytics:", error);
    res.status(500).json({ error: "Failed to fetch promotion analytics" });
  }
});

adminRouter.delete("/promotions/:id", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
  try {
    const existing = await storage.getPromotedContentById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    await storage.deletePromotedContent(req.params.id);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting promotion:", error);
    res.status(500).json({ error: "Failed to delete promotion" });
  }
});

// ==================== PROMOTED CONTENT PUBLIC ROUTES ====================

router.get("/promoted-content", async (req: Request, res: Response) => {
  try {
    const { contentType } = req.query;
    const promotions = await storage.getActivePromotedContent(contentType as string | undefined);
    res.json(promotions);
  } catch (error: any) {
    console.error("Error fetching active promoted content:", error);
    res.status(500).json({ error: "Failed to fetch promoted content" });
  }
});

router.post("/promoted-content/:id/event", async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { eventType } = req.body;
    if (!["impression", "click", "conversion"].includes(eventType)) {
      return res.status(400).json({ error: "Invalid event type" });
    }
    const promotion = await storage.getPromotedContentById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: "Promotion not found" });
    }
    const validatedData = insertPromotionAnalyticsSchema.parse({
      promotionId: req.params.id,
      eventType,
      userId: authReq.user?.id,
    });
    const event = await storage.recordPromotionEvent(validatedData);
    res.status(201).json(event);
  } catch (error: any) {
    console.error("Error recording promotion event:", error);
    res.status(400).json({ error: error.message || "Failed to record event" });
  }
});

export function registerPromotionsRoutes(app: import("express").Express) {
  app.use("/api/promotions", router);
  app.use("/api/admin", adminRouter);
}
