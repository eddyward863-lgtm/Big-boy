import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { purchaseVtuSchema } from "../../../shared/schema";
import {
  purchaseData,
  isInlomaxConfigured,
  isValidNigerianPhone,
  getDataPlanById,
} from "../../inlomax";

export function registerDataPurchaseRoutes(app: Express): void {
  app.post("/api/vtu/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = purchaseVtuSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { planId, phoneNumber } = validationResult.data;

      if (!isValidNigerianPhone(phoneNumber)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      const plan = getDataPlanById(planId);
      if (!plan) {
        return res.status(404).json({ message: "Data plan not found" });
      }

      const planPrice = plan.sellingPrice;
      const costPrice = plan.apiPrice;
      const profit = plan.profit;
      const savingsAmount = plan.savingsAmount;
      const savingsPercentage = plan.savingsPercentage;

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < planPrice) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance",
          required: planPrice,
          available: walletBalance
        });
      }

      let walletDeducted = false;
      let walletTransaction: any = null;

      try {
        await storage.updateWalletBalance(userId, planPrice.toString(), "subtract");
        walletDeducted = true;

        walletTransaction = await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase",
          amount: `-${planPrice}`,
          status: "pending",
          description: `Data Purchase: ${plan.name} (${plan.dataAmount}) for ${phoneNumber}`,
          relatedUserId: userId,
        });

        if (!isInlomaxConfigured()) {
          throw new Error("VTU_SERVICE_UNAVAILABLE");
        }

        const purchaseResult = await purchaseData(plan.network, phoneNumber, plan.planCode);
        
        if (purchaseResult.success) {
          await storage.updateTransaction(walletTransaction.id, { status: "completed" });

          let pointsEarned = 0;
          try {
            const rewards = await storage.getOrCreateRewardPoints(userId);
            const tierMultiplier: Record<string, number> = {
              bronze: 1,
              silver: 1.25,
              gold: 1.5,
              platinum: 2,
            };
            const multiplier = tierMultiplier[rewards.tier] || 1;
            pointsEarned = Math.floor((planPrice / 1000) * 10 * multiplier);
            
            if (pointsEarned > 0) {
              await storage.addRewardPoints(
                userId,
                pointsEarned,
                `Earned from ${plan.dataAmount} data purchase (₦${planPrice.toLocaleString()})`,
                walletTransaction.id,
                "vtu_data_purchase"
              );
            }
          } catch (rewardError) {
            console.error("Error adding reward points:", rewardError);
          }

          return res.json({
            success: true,
            message: `${plan.dataAmount} data purchased successfully for ${phoneNumber}`,
            pointsEarned,
            transaction: {
              id: walletTransaction.id,
              network: plan.network,
              planType: plan.planType,
              planName: plan.name,
              dataAmount: plan.dataAmount,
              amount: planPrice,
              costPrice: costPrice,
              profit: profit,
              savingsAmount: savingsAmount,
              savingsPercentage: savingsPercentage,
              marketPrice: plan.marketPrice,
              phoneNumber,
              status: "success",
              reference: purchaseResult.reference,
              transactionId: purchaseResult.transactionId,
            },
          });
        } else {
          throw new Error(purchaseResult.message || "API_PURCHASE_FAILED");
        }
      } catch (purchaseError: any) {
        if (walletDeducted) {
          try {
            await storage.updateWalletBalance(userId, planPrice.toString(), "add");
            
            if (walletTransaction) {
              await storage.updateTransaction(walletTransaction.id, { status: "failed" });
            }

            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: planPrice.toString(),
              status: "completed",
              description: `Refund: ${plan.dataAmount} data for ${phoneNumber}`,
              relatedUserId: userId,
            });
          } catch (refundError) {
            console.error("VTU refund error:", refundError);
          }
        }

        const errorMessage = purchaseError.message === "VTU_SERVICE_UNAVAILABLE"
          ? "VTU service is temporarily unavailable. Please try again later."
          : purchaseError.message === "API_PURCHASE_FAILED"
          ? "Data purchase failed. Amount refunded to wallet."
          : "Data purchase failed due to network error. Amount refunded to wallet.";

        const statusCode = purchaseError.message === "VTU_SERVICE_UNAVAILABLE" ? 503 : 500;

        console.error("VTU purchase error:", purchaseError);
        return res.status(statusCode).json({
          success: false,
          message: walletDeducted ? errorMessage : "Failed to process VTU purchase",
        });
      }
    } catch (error) {
      console.error("Error processing VTU purchase:", error);
      res.status(500).json({ message: "Failed to process VTU purchase" });
    }
  });
}
