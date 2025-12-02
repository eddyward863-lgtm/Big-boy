import type { Express } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId, createAndBroadcastNotification, broadcastToUser } from "../common";
import { ALL_GIFTS, REVENUE_SPLITS, SUPPORTER_TIER_THRESHOLDS } from "../../../shared/schema";

export function registerGiftRoutes(app: Express) {
  app.get("/api/gifts", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const tier = req.query.tier as string | undefined;

      let gifts = [...ALL_GIFTS];

      if (category) {
        gifts = gifts.filter(g => g.category === category);
      }

      if (tier) {
        gifts = gifts.filter(g => g.tier === tier);
      }

      res.json(gifts);
    } catch (error) {
      console.error("Error fetching gifts:", error);
      res.status(500).json({ message: "Failed to fetch gifts" });
    }
  });

  app.get("/api/gifts/categories", (req, res) => {
    const categories = Array.from(new Set(ALL_GIFTS.map(g => g.category)));
    res.json(categories);
  });

  app.post("/api/gifts/send", isAuthenticated, async (req: any, res) => {
    try {
      const senderId = getUserId(req);
      if (!senderId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        giftName: z.string().min(1, "Gift name is required"),
        giftPrice: z.number().positive("Gift price must be positive"),
        recipientId: z.string().min(1, "Recipient ID is required"),
        message: z.string().max(200).optional(),
        isAnonymous: z.boolean().default(false),
        contentType: z.enum(["post", "novel", "product", "profile", "chat", "entertainment", "hostel"]).optional(),
        contentId: z.string().optional(),
      });

      const validated = schema.parse(req.body);

      if (senderId === validated.recipientId) {
        return res.status(400).json({ message: "Cannot send a gift to yourself" });
      }

      const gift = ALL_GIFTS.find(g => g.name === validated.giftName && g.price === validated.giftPrice);
      if (!gift) {
        return res.status(400).json({ message: "Invalid gift" });
      }

      const senderWallet = await storage.getOrCreateTokenWallet(senderId);
      if (senderWallet.balance < gift.price) {
        return res.status(400).json({ 
          message: "Insufficient token balance",
          required: gift.price,
          available: senderWallet.balance,
        });
      }

      const recipientWallet = await storage.getOrCreateTokenWallet(validated.recipientId);

      const creatorShare = Math.floor(gift.price * REVENUE_SPLITS.gifts.creator / 100);
      const platformFee = gift.price - creatorShare;

      const mysteryBonusRoll = Math.random() * 100;
      let bonusMultiplier = 100;
      let isMysteryBonus = false;

      if (mysteryBonusRoll < 0.1) {
        bonusMultiplier = 130;
        isMysteryBonus = true;
      } else if (mysteryBonusRoll < 1) {
        bonusMultiplier = 120;
        isMysteryBonus = true;
      } else if (mysteryBonusRoll < 10) {
        bonusMultiplier = 110;
        isMysteryBonus = true;
      }

      const actualCreatorShare = isMysteryBonus 
        ? Math.floor(creatorShare * bonusMultiplier / 100)
        : creatorShare;

      await storage.updateTokenBalance(senderId, gift.price, 'subtract', { gifted: true });
      
      await storage.createTokenTransaction({
        walletId: senderWallet.id,
        type: 'gift_sent',
        amount: -gift.price,
        balanceAfter: senderWallet.balance - gift.price,
        description: `Sent ${gift.name} gift to user`,
        relatedUserId: validated.recipientId,
      });

      await storage.updateTokenBalance(validated.recipientId, actualCreatorShare, 'add', { received: true });
      
      await storage.createTokenTransaction({
        walletId: recipientWallet.id,
        type: 'gift_received',
        amount: actualCreatorShare,
        balanceAfter: recipientWallet.balance + actualCreatorShare,
        description: `Received ${gift.name} gift${validated.isAnonymous ? " (anonymous)" : ""}${isMysteryBonus ? " - MYSTERY BONUS!" : ""}`,
        relatedUserId: validated.isAnonymous ? undefined : senderId,
      });

      const sender = validated.isAnonymous ? null : await storage.getUser(senderId);
      const recipient = await storage.getUser(validated.recipientId);

      const transaction = {
        id: crypto.randomUUID(),
        giftName: gift.name,
        giftTier: gift.tier,
        giftPrice: gift.price,
        senderId: validated.isAnonymous ? null : senderId,
        senderName: validated.isAnonymous ? "Anonymous" : (sender ? `${sender.firstName} ${sender.lastName}` : "Someone"),
        recipientId: validated.recipientId,
        creatorShare: actualCreatorShare,
        platformFee,
        message: validated.message,
        isAnonymous: validated.isAnonymous,
        isMysteryBonus,
        bonusMultiplier,
        contentType: validated.contentType,
        contentId: validated.contentId,
        createdAt: new Date().toISOString(),
      };

      const senderDisplayName = validated.isAnonymous 
        ? "Someone" 
        : (sender ? `${sender.firstName} ${sender.lastName}` : "Someone");
      
      await createAndBroadcastNotification({
        userId: validated.recipientId,
        type: "gift",
        title: isMysteryBonus ? "Gift Received with MYSTERY BONUS!" : "You received a gift!",
        message: isMysteryBonus 
          ? `${senderDisplayName} sent you a ${gift.name}! You got ${bonusMultiplier - 100}% bonus tokens!`
          : `${senderDisplayName} sent you a ${gift.name}${validated.message ? `: "${validated.message}"` : ""}`,
        link: "/wallet",
        relatedUserId: validated.isAnonymous ? undefined : senderId,
      });

      broadcastToUser(validated.recipientId, {
        type: "gift_received",
        gift: {
          name: gift.name,
          tier: gift.tier,
          price: gift.price,
          icon: gift.icon,
          animation: gift.animation,
        },
        senderName: senderDisplayName,
        message: validated.message,
        isMysteryBonus,
        bonusMultiplier,
        creatorShare: actualCreatorShare,
      });

      res.json({
        success: true,
        transaction,
        message: isMysteryBonus 
          ? `Gift sent with MYSTERY BONUS! ${recipient?.firstName} received ${bonusMultiplier - 100}% extra!`
          : `Successfully sent ${gift.name} to ${recipient?.firstName}!`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error sending gift:", error);
      res.status(500).json({ message: "Failed to send gift" });
    }
  });

  app.get("/api/gifts/received", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const limit = parseInt(req.query.limit as string) || 50;

      const gifts = await storage.getReceivedGifts(userId, limit);
      res.json(gifts);
    } catch (error) {
      console.error("Error fetching received gifts:", error);
      res.status(500).json({ message: "Failed to fetch received gifts" });
    }
  });

  app.get("/api/gifts/sent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const limit = parseInt(req.query.limit as string) || 50;

      const gifts = await storage.getSentGifts(userId, limit);
      res.json(gifts);
    } catch (error) {
      console.error("Error fetching sent gifts:", error);
      res.status(500).json({ message: "Failed to fetch sent gifts" });
    }
  });

  app.get("/api/gifts/stats/:userId", async (req, res) => {
    try {
      const { userId } = req.params;

      const wallet = await storage.getTokenWallet(userId);
      
      res.json({
        totalReceived: wallet?.totalReceived || 0,
        totalGifted: wallet?.totalGifted || 0,
      });
    } catch (error) {
      console.error("Error fetching gift stats:", error);
      res.status(500).json({ message: "Failed to fetch gift stats" });
    }
  });

  app.get("/api/gifts/config", (req, res) => {
    res.json({
      revenueSplits: REVENUE_SPLITS,
      supporterTierThresholds: SUPPORTER_TIER_THRESHOLDS,
      categories: Array.from(new Set(ALL_GIFTS.map(g => g.category))),
      totalGifts: ALL_GIFTS.length,
    });
  });
}
