import type { Express } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId, requireAdmin } from "../common";
import { MINIMUM_CASHOUT_TOKENS, TOKEN_TO_NAIRA_RATE } from "../../../shared/schema";

export function registerTokenRoutes(app: Express) {
  app.get("/api/tokens/wallet", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const wallet = await storage.getOrCreateTokenWallet(userId);
      res.json(wallet);
    } catch (error) {
      console.error("Error fetching token wallet:", error);
      res.status(500).json({ message: "Failed to fetch token wallet" });
    }
  });

  app.get("/api/tokens/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const wallet = await storage.getOrCreateTokenWallet(userId);
      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await storage.getUserTokenTransactions(wallet.id, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching token transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/tokens/deposit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        amount: z.number().positive().min(100, "Minimum deposit is 100 tokens"),
        paymentReference: z.string().optional(),
      });

      const validated = schema.parse(req.body);
      
      const wallet = await storage.depositTokens(userId, validated.amount, "Token deposit via payment");
      res.json({ 
        success: true, 
        wallet,
        message: `Successfully deposited ${validated.amount} tokens` 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error depositing tokens:", error);
      res.status(500).json({ message: "Failed to deposit tokens" });
    }
  });

  app.get("/api/tokens/gifts", isAuthenticated, async (req: any, res) => {
    try {
      const category = req.query.category as string | undefined;
      const gifts = await storage.getGiftItems(category);
      res.json(gifts);
    } catch (error) {
      console.error("Error fetching gift items:", error);
      res.status(500).json({ message: "Failed to fetch gift items" });
    }
  });

  app.post("/api/tokens/gifts/send", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        recipientId: z.string().min(1, "Recipient is required"),
        giftItemId: z.string().min(1, "Gift item is required"),
        message: z.string().max(200).optional(),
        isAnonymous: z.boolean().optional().default(false),
      });

      const validated = schema.parse(req.body);

      const transaction = await storage.sendGift(
        userId,
        validated.recipientId,
        validated.giftItemId,
        validated.message,
        validated.isAnonymous
      );

      res.json({
        success: true,
        transaction,
        message: "Gift sent successfully!",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error sending gift:", error);
      res.status(500).json({ message: "Failed to send gift" });
    }
  });

  app.get("/api/tokens/gifts/received", isAuthenticated, async (req: any, res) => {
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

  app.get("/api/tokens/gifts/sent", isAuthenticated, async (req: any, res) => {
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

  app.get("/api/tokens/cashout/info", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const wallet = await storage.getOrCreateTokenWallet(userId);
      const cashouts = await storage.getUserCashouts(userId);

      res.json({
        balance: wallet.balance,
        minimumCashout: MINIMUM_CASHOUT_TOKENS,
        conversionRate: TOKEN_TO_NAIRA_RATE,
        canCashout: wallet.balance >= MINIMUM_CASHOUT_TOKENS,
        potentialNaira: wallet.balance * TOKEN_TO_NAIRA_RATE,
        previousCashouts: cashouts,
      });
    } catch (error) {
      console.error("Error fetching cashout info:", error);
      res.status(500).json({ message: "Failed to fetch cashout info" });
    }
  });

  app.post("/api/tokens/cashout/request", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        tokenAmount: z.number().min(MINIMUM_CASHOUT_TOKENS, `Minimum cashout is ${MINIMUM_CASHOUT_TOKENS} tokens`),
        bankName: z.string().min(1, "Bank name is required"),
        accountNumber: z.string().min(10).max(10, "Account number must be 10 digits"),
        accountName: z.string().min(1, "Account name is required"),
      });

      const validated = schema.parse(req.body);

      const cashout = await storage.requestCashout(
        userId,
        validated.tokenAmount,
        validated.bankName,
        validated.accountNumber,
        validated.accountName
      );

      res.json({
        success: true,
        cashout,
        message: `Cashout request submitted! ${validated.tokenAmount} tokens = ₦${(validated.tokenAmount * TOKEN_TO_NAIRA_RATE).toLocaleString()}`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error requesting cashout:", error);
      res.status(500).json({ message: "Failed to request cashout" });
    }
  });

  app.get("/api/tokens/cashout/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const cashouts = await storage.getUserCashouts(userId);
      res.json(cashouts);
    } catch (error) {
      console.error("Error fetching cashout history:", error);
      res.status(500).json({ message: "Failed to fetch cashout history" });
    }
  });

  app.get("/api/admin/tokens/cashouts/pending", isAuthenticated, requireAdmin, async (req: any, res) => {
    try {
      const cashouts = await storage.getPendingCashouts();
      res.json(cashouts);
    } catch (error) {
      console.error("Error fetching pending cashouts:", error);
      res.status(500).json({ message: "Failed to fetch pending cashouts" });
    }
  });

  app.post("/api/admin/tokens/cashouts/:id/process", isAuthenticated, requireAdmin, async (req: any, res) => {
    try {
      const adminId = getUserId(req);
      if (!adminId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const cashoutId = req.params.id;
      const schema = z.object({
        status: z.enum(["completed", "rejected"]),
        adminNote: z.string().optional(),
        paymentReference: z.string().optional(),
      });

      const validated = schema.parse(req.body);

      const cashout = await storage.processCashout(
        cashoutId,
        adminId,
        validated.status,
        validated.adminNote,
        validated.paymentReference
      );

      res.json({
        success: true,
        cashout,
        message: `Cashout ${validated.status === 'completed' ? 'approved' : 'rejected'}`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error processing cashout:", error);
      res.status(500).json({ message: "Failed to process cashout" });
    }
  });

  app.post("/api/admin/tokens/credit", isAuthenticated, requireAdmin, async (req: any, res) => {
    try {
      const adminId = getUserId(req);
      if (!adminId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        userId: z.string().min(1, "User ID is required"),
        amount: z.number().positive("Amount must be positive"),
        reason: z.string().min(1, "Reason is required"),
      });

      const validated = schema.parse(req.body);

      const wallet = await storage.adminCreditTokens(
        validated.userId,
        validated.amount,
        adminId,
        validated.reason
      );

      res.json({
        success: true,
        wallet,
        message: `Credited ${validated.amount} tokens to user`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error crediting tokens:", error);
      res.status(500).json({ message: "Failed to credit tokens" });
    }
  });

  app.post("/api/admin/tokens/debit", isAuthenticated, requireAdmin, async (req: any, res) => {
    try {
      const adminId = getUserId(req);
      if (!adminId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        userId: z.string().min(1, "User ID is required"),
        amount: z.number().positive("Amount must be positive"),
        reason: z.string().min(1, "Reason is required"),
      });

      const validated = schema.parse(req.body);

      const wallet = await storage.adminDebitTokens(
        validated.userId,
        validated.amount,
        adminId,
        validated.reason
      );

      res.json({
        success: true,
        wallet,
        message: `Debited ${validated.amount} tokens from user`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error debiting tokens:", error);
      res.status(500).json({ message: "Failed to debit tokens" });
    }
  });

  app.get("/api/tokens/config", (req, res) => {
    res.json({
      minimumCashout: MINIMUM_CASHOUT_TOKENS,
      conversionRate: TOKEN_TO_NAIRA_RATE,
      platformFeePercent: 30,
      creatorSharePercent: 70,
    });
  });
}
