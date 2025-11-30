import type { Express } from "express";
import crypto from "crypto";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { createGiftDataApiSchema } from "../../../shared/schema";
import {
  purchaseData,
  isInlomaxConfigured,
  isValidNigerianPhone,
} from "../../inlomax";

function generateGiftCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export function registerGiftDataRoutes(app: Express): void {
  app.get("/api/vtu/gift-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const gifts = await storage.getGiftsByUser(userId);
      res.json(gifts);
    } catch (error) {
      console.error("Error fetching gifts:", error);
      res.status(500).json({ message: "Failed to fetch gifts" });
    }
  });

  app.post("/api/vtu/gift-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = createGiftDataApiSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors,
        });
      }

      const { recipientPhone, planId, network, message } = validationResult.data;

      if (!isValidNigerianPhone(recipientPhone)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      const plan = await storage.getVtuPlan(planId);
      if (!plan) {
        return res.status(400).json({ message: "Invalid data plan" });
      }

      const wallet = await storage.getOrCreateWallet(userId);
      const planPrice = parseFloat(plan.sellingPrice);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < planPrice) {
        return res.status(400).json({
          message: "Insufficient wallet balance",
          required: planPrice,
          available: walletBalance,
        });
      }

      await storage.updateWalletBalance(userId, planPrice.toString(), "subtract");

      await storage.createTransaction({
        walletId: wallet.id,
        type: "purchase",
        amount: `-${planPrice}`,
        status: "completed",
        description: `Gift Data: ${plan.dataAmount} for ${recipientPhone}`,
      });

      let giftCode = generateGiftCode();
      let existingGift = await storage.getGiftByCode(giftCode);
      while (existingGift) {
        giftCode = generateGiftCode();
        existingGift = await storage.getGiftByCode(giftCode);
      }

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const gift = await storage.createGiftData({
        senderId: userId,
        recipientPhone,
        planId,
        network,
        message: message || null,
        giftCode,
        status: "pending",
        expiresAt,
      });

      res.status(201).json({
        ...gift,
        plan,
        message: `Gift created successfully. Share the code ${giftCode} with the recipient.`,
      });
    } catch (error) {
      console.error("Error creating gift:", error);
      res.status(500).json({ message: "Failed to create gift" });
    }
  });

  app.post("/api/vtu/gift-data/:code/claim", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;
      const gift = await storage.getGiftByCode(code.toUpperCase());

      if (!gift) {
        return res.status(404).json({ message: "Gift code not found" });
      }

      if (gift.status === "claimed") {
        return res.status(400).json({ message: "This gift has already been claimed" });
      }

      if (gift.status === "expired") {
        return res.status(400).json({ message: "This gift has expired" });
      }

      if (gift.status === "cancelled") {
        return res.status(400).json({ message: "This gift has been cancelled" });
      }

      if (gift.expiresAt && new Date(gift.expiresAt) < new Date()) {
        await storage.claimGiftData(gift.id, userId);
        return res.status(400).json({ message: "This gift has expired" });
      }

      const plan = await storage.getVtuPlan(gift.planId);
      if (!plan) {
        return res.status(400).json({ message: "Data plan no longer available" });
      }

      if (isInlomaxConfigured()) {
        try {
          const networkMapping: Record<string, string> = {
            'mtn_sme': 'mtn',
            'glo_cg': 'glo',
            'airtel_cg': 'airtel',
            '9mobile': '9mobile'
          };
          const mappedNetwork = networkMapping[gift.network] || gift.network;
          
          const purchaseResult = await purchaseData(mappedNetwork as any, gift.recipientPhone, plan.dataAmount);
          
          if (purchaseResult.success) {
            const transaction = await storage.createVtuTransaction({
              userId: gift.senderId,
              planId: gift.planId,
              network: gift.network,
              phoneNumber: gift.recipientPhone,
              amount: plan.sellingPrice,
              costPrice: plan.costPrice,
              profit: (parseFloat(plan.sellingPrice) - parseFloat(plan.costPrice)).toFixed(2),
              status: "success",
              smedataReference: purchaseResult.reference,
            });

            const claimedGift = await storage.claimGiftData(gift.id, userId);

            res.json({
              success: true,
              message: `Gift claimed successfully! ${plan.dataAmount} data sent to ${gift.recipientPhone}`,
              gift: claimedGift,
            });
          } else {
            res.status(400).json({
              success: false,
              message: purchaseResult.message || "Failed to process the gift data. Please try again.",
            });
          }
        } catch (apiError: any) {
          console.error("Gift data claim API error:", apiError);
          res.status(500).json({
            success: false,
            message: "Failed to process gift due to network error. Please try again.",
          });
        }
      } else {
        const claimedGift = await storage.claimGiftData(gift.id, userId);
        res.json({
          success: true,
          message: "Gift claimed successfully! Your data will be delivered shortly.",
          gift: claimedGift,
        });
      }
    } catch (error) {
      console.error("Error claiming gift:", error);
      res.status(500).json({ message: "Failed to claim gift" });
    }
  });
}
