import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import {
  purchaseData,
  purchaseAirtime,
  isInlomaxConfigured,
  isValidNigerianPhone,
  getDataPlanById,
} from "../../inlomax";

export function registerBulkRoutes(app: Express): void {
  app.post("/api/vtu/bulk-purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { purchases, serviceType = "data" } = req.body;

      if (!Array.isArray(purchases) || purchases.length === 0) {
        return res.status(400).json({ message: "Purchases array is required and cannot be empty" });
      }

      if (purchases.length > 50) {
        return res.status(400).json({ message: "Maximum 50 purchases per bulk request" });
      }

      for (const purchase of purchases) {
        if (!isValidNigerianPhone(purchase.phoneNumber)) {
          return res.status(400).json({ 
            message: `Invalid phone number: ${purchase.phoneNumber}`,
            invalidNumber: purchase.phoneNumber
          });
        }
      }

      let totalAmount = 0;
      const purchasesWithPlans: any[] = [];

      for (const purchase of purchases) {
        if (serviceType === "data") {
          const plan = getDataPlanById(purchase.planId);
          if (!plan) {
            return res.status(400).json({ 
              message: `Data plan not found: ${purchase.planId}`,
              invalidPlan: purchase.planId
            });
          }
          totalAmount += plan.sellingPrice;
          purchasesWithPlans.push({ ...purchase, plan });
        } else if (serviceType === "airtime") {
          const amount = parseFloat(purchase.amount);
          if (isNaN(amount) || amount < 50 || amount > 50000) {
            return res.status(400).json({ 
              message: `Invalid airtime amount for ${purchase.phoneNumber}. Must be between 50 and 50,000.`,
            });
          }
          totalAmount += amount;
          purchasesWithPlans.push({ ...purchase, amount });
        }
      }

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < totalAmount) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance for bulk purchase",
          required: totalAmount,
          available: walletBalance
        });
      }

      if (!isInlomaxConfigured()) {
        return res.status(503).json({ message: "VTU service is temporarily unavailable" });
      }

      const results: any[] = [];
      let totalSuccess = 0;
      let totalFailed = 0;
      let amountDeducted = 0;

      for (const purchase of purchasesWithPlans) {
        try {
          const purchaseAmount = serviceType === "data" ? purchase.plan.sellingPrice : purchase.amount;
          
          await storage.updateWalletBalance(userId, purchaseAmount.toString(), "subtract");
          amountDeducted += purchaseAmount;

          const walletTx = await storage.createTransaction({
            walletId: wallet.id,
            type: "purchase",
            amount: `-${purchaseAmount}`,
            status: "pending",
            description: serviceType === "data" 
              ? `Bulk Data: ${purchase.plan.dataAmount} for ${purchase.phoneNumber}`
              : `Bulk Airtime: ₦${purchase.amount} for ${purchase.phoneNumber}`,
            relatedUserId: userId,
          });

          let purchaseResult;
          if (serviceType === "data") {
            purchaseResult = await purchaseData(purchase.plan.network, purchase.phoneNumber, purchase.plan.planCode);
          } else {
            purchaseResult = await purchaseAirtime(purchase.network || "mtn", purchase.phoneNumber, purchase.amount);
          }

          if (purchaseResult.success) {
            await storage.updateTransaction(walletTx.id, { status: "completed" });
            totalSuccess++;
            results.push({
              phoneNumber: purchase.phoneNumber,
              status: "success",
              amount: purchaseAmount,
              reference: purchaseResult.reference,
              message: serviceType === "data" 
                ? `${purchase.plan.dataAmount} sent successfully`
                : `₦${purchase.amount} airtime sent successfully`,
            });
          } else {
            await storage.updateWalletBalance(userId, purchaseAmount.toString(), "add");
            amountDeducted -= purchaseAmount;
            await storage.updateTransaction(walletTx.id, { status: "failed" });
            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: purchaseAmount.toString(),
              status: "completed",
              description: `Refund: Bulk ${serviceType} for ${purchase.phoneNumber} - ${purchaseResult.message}`,
              relatedUserId: userId,
            });
            totalFailed++;
            results.push({
              phoneNumber: purchase.phoneNumber,
              status: "failed",
              amount: purchaseAmount,
              message: purchaseResult.message || "Purchase failed",
            });
          }
        } catch (purchaseError: any) {
          totalFailed++;
          results.push({
            phoneNumber: purchase.phoneNumber,
            status: "error",
            message: purchaseError.message || "Network error",
          });
        }
      }

      if (amountDeducted > 0) {
        const pointsEarned = Math.floor(amountDeducted / 1000) * 10;
        if (pointsEarned > 0) {
          await storage.addRewardPoints(
            userId,
            pointsEarned,
            `Earned from bulk VTU purchase of ₦${amountDeducted.toLocaleString()}`,
            undefined,
            "vtu_bulk_purchase"
          );
        }
      }

      res.json({
        success: true,
        message: `Bulk purchase completed: ${totalSuccess} successful, ${totalFailed} failed`,
        results,
        summary: {
          total: purchases.length,
          successful: totalSuccess,
          failed: totalFailed,
          totalAmountDeducted: amountDeducted,
        },
      });
    } catch (error) {
      console.error("Error processing bulk VTU purchase:", error);
      res.status(500).json({ message: "Failed to process bulk purchase" });
    }
  });
}
