import type { Express } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { createGiftCardSchema, GIFT_CARD_AMOUNTS } from "../../../shared/schema";

export function registerGiftCardRoutes(app: Express) {
  app.get("/api/gift-cards/config", (req, res) => {
    res.json({
      amounts: GIFT_CARD_AMOUNTS,
      designs: ["birthday", "christmas", "graduation", "love", "thank-you", "celebration"],
      validityDays: 90,
      minAmount: 10000,
    });
  });

  app.post("/api/gift-cards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validated = createGiftCardSchema.parse(req.body);

      const wallet = await storage.getOrCreateTokenWallet(userId);
      if (wallet.balance < validated.amount) {
        return res.status(400).json({
          message: `Insufficient tokens. You have ${wallet.balance.toLocaleString()} tokens but need ${validated.amount.toLocaleString()}`,
          required: validated.amount,
          available: wallet.balance,
        });
      }

      await storage.updateTokenBalance(userId, validated.amount, 'subtract', { gifted: true });

      await storage.createTokenTransaction({
        walletId: wallet.id,
        type: 'gift_card_purchase',
        amount: -validated.amount,
        balanceAfter: wallet.balance - validated.amount,
        description: `Purchased gift card worth ${validated.amount.toLocaleString()} tokens`,
      });

      const giftCard = await storage.createGiftCard(
        userId,
        validated.amount,
        validated.design,
        validated.message,
        validated.recipientId
      );

      if (validated.recipientId) {
        await storage.createNotification({
          userId: validated.recipientId,
          type: 'gift_card_received',
          title: 'You received a gift card!',
          message: `Someone sent you a gift card worth ${validated.amount.toLocaleString()} tokens!`,
          link: '/gift-cards',
          relatedUserId: userId,
        });
      }

      res.json({
        success: true,
        giftCard,
        message: `Gift card created! Code: ${giftCard.code}`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating gift card:", error);
      res.status(500).json({ message: "Failed to create gift card" });
    }
  });

  app.get("/api/gift-cards/sent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const giftCards = await storage.getUserSentGiftCards(userId);
      res.json(giftCards);
    } catch (error) {
      console.error("Error fetching sent gift cards:", error);
      res.status(500).json({ message: "Failed to fetch sent gift cards" });
    }
  });

  app.get("/api/gift-cards/received", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const giftCards = await storage.getUserReceivedGiftCards(userId);
      res.json(giftCards);
    } catch (error) {
      console.error("Error fetching received gift cards:", error);
      res.status(500).json({ message: "Failed to fetch received gift cards" });
    }
  });

  app.get("/api/gift-cards/lookup/:code", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const code = req.params.code;
      const giftCard = await storage.getGiftCardByCode(code);

      if (!giftCard) {
        return res.status(404).json({ message: "Gift card not found" });
      }

      const isSender = giftCard.senderId === userId;
      const canRedeem = giftCard.status === 'pending' && 
                        new Date() < giftCard.expiresAt && 
                        giftCard.senderId !== userId &&
                        (!giftCard.recipientId || giftCard.recipientId === userId);

      res.json({
        ...giftCard,
        canRedeem,
        isSender,
      });
    } catch (error) {
      console.error("Error looking up gift card:", error);
      res.status(500).json({ message: "Failed to look up gift card" });
    }
  });

  app.post("/api/gift-cards/:code/redeem", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const code = req.params.code;
      const giftCard = await storage.redeemGiftCard(code, userId);

      const wallet = await storage.getOrCreateTokenWallet(userId);

      res.json({
        success: true,
        giftCard,
        wallet,
        message: `Gift card redeemed! ${giftCard.amount.toLocaleString()} tokens added to your wallet.`,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error redeeming gift card:", error);
      res.status(500).json({ message: "Failed to redeem gift card" });
    }
  });
}
