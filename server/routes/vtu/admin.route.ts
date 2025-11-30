import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId, isAdminUser } from "../common";
import {
  isInlomaxConfigured,
  checkTransactionStatus,
} from "../../inlomax";

export function registerAdminVtuRoutes(app: Express): void {
  app.post("/api/admin/vtu/update-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!(await isAdminUser(userId))) {
        return res.status(403).json({ message: "Only admins can update VTU plans" });
      }

      const { planId, costPrice, sellingPrice, isActive } = req.body;
      
      if (!planId) {
        return res.status(400).json({ message: "Plan ID is required" });
      }

      const plan = await storage.getVtuPlan(planId);
      if (!plan) {
        return res.status(404).json({ message: "VTU plan not found" });
      }

      await storage.upsertVtuPlan({
        network: plan.network as any,
        planName: plan.planName,
        dataAmount: plan.dataAmount,
        validity: plan.validity,
        costPrice: costPrice ?? plan.costPrice,
        sellingPrice: sellingPrice ?? plan.sellingPrice,
        planCode: plan.planCode,
        isActive: isActive ?? plan.isActive,
        sortOrder: plan.sortOrder ?? 0,
      });

      console.log(`[VTU Admin] Updated plan ${plan.planName}: cost=${costPrice}, sell=${sellingPrice}, active=${isActive}`);

      res.json({
        success: true,
        message: `Plan "${plan.planName}" updated successfully`,
      });
    } catch (error: any) {
      console.error("[VTU Admin] Error updating VTU plan:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to update VTU plan",
      });
    }
  });

  app.post("/api/admin/vtu/add-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!(await isAdminUser(userId))) {
        return res.status(403).json({ message: "Only admins can add VTU plans" });
      }

      const { network, planName, dataAmount, validity, costPrice, sellingPrice, planCode, sortOrder } = req.body;
      
      if (!network || !planName || !dataAmount || !costPrice || !sellingPrice) {
        return res.status(400).json({ 
          message: "Missing required fields: network, planName, dataAmount, costPrice, sellingPrice" 
        });
      }

      const validNetworks = ["mtn_sme", "glo_cg", "airtel_cg"];
      if (!validNetworks.includes(network)) {
        return res.status(400).json({ message: "Invalid network. Must be one of: " + validNetworks.join(", ") });
      }

      const existing = await storage.getVtuPlanByNetworkAndDataAmount(network, dataAmount);
      if (existing) {
        return res.status(409).json({ message: `Plan for ${network} ${dataAmount} already exists` });
      }

      await storage.upsertVtuPlan({
        network: network as any,
        planName,
        dataAmount: dataAmount.toUpperCase(),
        validity: validity || "30 days",
        costPrice,
        sellingPrice,
        planCode: planCode || `${network}_${dataAmount}`.toLowerCase().replace(/\s+/g, "_"),
        isActive: true,
        sortOrder: sortOrder ?? 0,
      });

      console.log(`[VTU Admin] Added new plan: ${planName}`);

      res.json({
        success: true,
        message: `Plan "${planName}" added successfully`,
      });
    } catch (error: any) {
      console.error("[VTU Admin] Error adding VTU plan:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to add VTU plan",
      });
    }
  });

  app.post("/api/admin/vtu/requery", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!(await isAdminUser(userId))) {
        return res.status(403).json({ message: "Only admins can requery orders" });
      }

      const { transactionId } = req.body;
      if (!transactionId) {
        return res.status(400).json({ message: "Transaction ID is required" });
      }

      if (!isInlomaxConfigured()) {
        return res.status(503).json({ 
          success: false,
          message: "VTU service is not configured",
        });
      }

      const result = await checkTransactionStatus(transactionId);
      res.json(result);
    } catch (error: any) {
      console.error("[VTU Admin] Error requerying transaction:", error);
      res.status(500).json({ 
        success: false,
        message: "Failed to requery transaction",
      });
    }
  });

  app.get("/api/admin/vtu/all-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!(await isAdminUser(userId))) {
        return res.status(403).json({ message: "Only admins can view all VTU plans" });
      }

      const plans = await storage.getAllVtuPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching all VTU plans:", error);
      res.status(500).json({ message: "Failed to fetch VTU plans" });
    }
  });
}
