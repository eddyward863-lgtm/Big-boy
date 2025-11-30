import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { purchaseAirtimeSchema } from "../../../shared/schema";
import {
  purchaseAirtime,
  isInlomaxConfigured,
  isValidNigerianPhone,
  detectNetwork,
  NETWORK_INFO,
  type NetworkType,
} from "../../inlomax";

export function registerAirtimePurchaseRoutes(app: Express): void {
  app.post("/api/vtu/airtime", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = purchaseAirtimeSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { phoneNumber, amount, network } = validationResult.data;

      if (!isValidNigerianPhone(phoneNumber)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      const validNetworks: NetworkType[] = ["mtn", "glo", "airtel", "9mobile"];
      let networkToUse: NetworkType;
      
      if (network && validNetworks.includes(network.toLowerCase() as NetworkType)) {
        networkToUse = network.toLowerCase() as NetworkType;
      } else {
        const detectedNetwork = detectNetwork(phoneNumber);
        if (!detectedNetwork) {
          return res.status(400).json({ 
            message: "Could not detect network for this phone number. Supported networks: MTN, GLO, Airtel, 9mobile." 
          });
        }
        networkToUse = detectedNetwork;
      }

      if (amount < 50) {
        return res.status(400).json({ message: "Minimum airtime amount is ₦50" });
      }

      if (amount > 50000) {
        return res.status(400).json({ message: "Maximum airtime amount is ₦50,000" });
      }

      const networkInfo = NETWORK_INFO[networkToUse];
      const discount = networkInfo?.airtimeDiscount || 0;
      const discountAmount = Math.round(amount * discount);

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < amount) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance",
          required: amount,
          available: walletBalance
        });
      }

      let walletDeducted = false;
      let walletTransaction: any = null;

      try {
        await storage.updateWalletBalance(userId, amount.toString(), "subtract");
        walletDeducted = true;

        walletTransaction = await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase",
          amount: `-${amount}`,
          status: "pending",
          description: `Airtime Purchase: ₦${amount} for ${phoneNumber} (${networkInfo?.displayName || networkToUse.toUpperCase()})`,
          relatedUserId: userId,
        });

        if (!isInlomaxConfigured()) {
          throw new Error("VTU_SERVICE_UNAVAILABLE");
        }

        const purchaseResult = await purchaseAirtime(networkToUse, phoneNumber, amount);
        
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
            pointsEarned = Math.floor((amount / 1000) * 10 * multiplier);
            
            if (pointsEarned > 0) {
              await storage.addRewardPoints(
                userId,
                pointsEarned,
                `Earned from ₦${amount.toLocaleString()} airtime purchase`,
                walletTransaction.id,
                "vtu_airtime_purchase"
              );
            }
          } catch (rewardError) {
            console.error("Error adding reward points:", rewardError);
          }

          return res.json({
            success: true,
            message: `₦${amount} airtime purchased successfully for ${phoneNumber}`,
            pointsEarned,
            transaction: {
              id: walletTransaction.id,
              network: networkToUse,
              networkName: networkInfo?.displayName || networkToUse.toUpperCase(),
              amount,
              discountAmount,
              discountPercentage: Math.round(discount * 100),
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
            await storage.updateWalletBalance(userId, amount.toString(), "add");
            
            if (walletTransaction) {
              await storage.updateTransaction(walletTransaction.id, { status: "failed" });
            }

            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: amount.toString(),
              status: "completed",
              description: `Refund: ₦${amount} airtime for ${phoneNumber}`,
              relatedUserId: userId,
            });
          } catch (refundError) {
            console.error("Airtime refund error:", refundError);
          }
        }

        const errorMessage = purchaseError.message === "VTU_SERVICE_UNAVAILABLE"
          ? "VTU service is temporarily unavailable. Please try again later."
          : purchaseError.message === "API_PURCHASE_FAILED"
          ? "Airtime purchase failed. Amount refunded to wallet."
          : "Airtime purchase failed due to network error. Amount refunded to wallet.";

        const statusCode = purchaseError.message === "VTU_SERVICE_UNAVAILABLE" ? 503 : 500;

        console.error("Airtime purchase error:", purchaseError);
        return res.status(statusCode).json({
          success: false,
          message: walletDeducted ? errorMessage : "Failed to process airtime purchase",
        });
      }
    } catch (error) {
      console.error("Error processing airtime purchase:", error);
      res.status(500).json({ message: "Failed to process airtime purchase" });
    }
  });
}
