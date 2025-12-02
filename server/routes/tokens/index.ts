import type { Express } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId, requireAdmin } from "../common";
import { MINIMUM_CASHOUT_TOKENS, TOKEN_TO_NAIRA_RATE, STAKING_OPTIONS, EARLY_UNSTAKE_PENALTY_PERCENT } from "../../../shared/schema";
import { isSquadConfigured, squad, generatePaymentReference } from "../../squad";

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

  app.get("/api/tokens/purchase-status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const nairaWallet = await storage.getOrCreateWallet(userId);
      const nairaBalance = parseFloat(nairaWallet.balance || '0');
      
      res.json({
        squadConfigured: isSquadConfigured(),
        nairaBalance,
        conversionRate: TOKEN_TO_NAIRA_RATE,
        minimumPurchase: 100,
        methods: isSquadConfigured() 
          ? ['wallet', 'squad']
          : nairaBalance >= 10 
            ? ['wallet']
            : [],
      });
    } catch (error) {
      console.error("Error fetching purchase status:", error);
      res.status(500).json({ message: "Failed to fetch purchase status" });
    }
  });

  app.post("/api/tokens/buy-with-wallet", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        tokenAmount: z.number().positive().min(100, "Minimum purchase is 100 tokens"),
      });

      const validated = schema.parse(req.body);
      const tokenAmount = validated.tokenAmount;
      const nairaAmount = tokenAmount / TOKEN_TO_NAIRA_RATE;

      const nairaWallet = await storage.getOrCreateWallet(userId);
      const nairaBalance = parseFloat(nairaWallet.balance || '0');

      if (nairaBalance < nairaAmount) {
        return res.status(400).json({ 
          message: `Insufficient wallet balance. You need N${nairaAmount.toLocaleString()} but have N${nairaBalance.toLocaleString()}`,
          required: nairaAmount,
          available: nairaBalance,
        });
      }

      await storage.updateWalletBalance(userId, nairaAmount.toString(), 'subtract');
      
      await storage.createTransaction({
        walletId: nairaWallet.id,
        type: 'token_purchase',
        amount: nairaAmount.toString(),
        description: `Token purchase: ${tokenAmount.toLocaleString()} tokens`,
        status: 'completed',
      });

      const tokenWallet = await storage.depositTokens(userId, tokenAmount, `Purchased ${tokenAmount.toLocaleString()} tokens for N${nairaAmount.toLocaleString()}`);
      
      res.json({ 
        success: true, 
        wallet: tokenWallet,
        tokensAdded: tokenAmount,
        nairaDeducted: nairaAmount,
        message: `Successfully purchased ${tokenAmount.toLocaleString()} tokens!` 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error buying tokens with wallet:", error);
      res.status(500).json({ message: "Failed to purchase tokens" });
    }
  });

  app.post("/api/tokens/buy-with-payment", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!isSquadConfigured()) {
        return res.status(503).json({ 
          message: "Payment service is not configured. Please use wallet balance or contact support.",
          code: "SERVICE_UNAVAILABLE"
        });
      }

      const schema = z.object({
        tokenAmount: z.number().positive().min(100, "Minimum purchase is 100 tokens"),
        paymentChannel: z.enum(['card', 'transfer', 'ussd']).optional(),
      });

      const validated = schema.parse(req.body);
      const tokenAmount = validated.tokenAmount;
      const nairaAmount = tokenAmount / TOKEN_TO_NAIRA_RATE;

      if (nairaAmount < 100) {
        return res.status(400).json({ message: "Minimum payment is N100 (1,000 tokens)" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const paymentReference = generatePaymentReference();
      const redirectUrl = `${process.env.APP_URL || 'https://eksu-marketplace.replit.app'}/payment/callback?type=token_purchase&tokens=${tokenAmount}`;

      const paymentResult = await squad.initializePayment({
        amount: nairaAmount,
        email: user.email,
        customerName: `${user.firstName} ${user.lastName}`,
        transactionRef: paymentReference,
        callbackUrl: redirectUrl,
        paymentChannels: validated.paymentChannel ? [validated.paymentChannel] : ['transfer', 'card', 'ussd'],
        metadata: {
          userId,
          purpose: 'token_purchase',
          tokenAmount,
          paymentDescription: `Token Purchase - ${tokenAmount.toLocaleString()} tokens`,
        },
      });

      await storage.createSquadPayment({
        userId,
        transactionRef: paymentResult.transactionRef,
        amount: nairaAmount.toString(),
        purpose: 'wallet_deposit',
        status: 'pending',
        paymentDescription: `Token Purchase - ${tokenAmount.toLocaleString()} tokens`,
      });

      res.json({
        checkoutUrl: paymentResult.checkoutUrl,
        transactionReference: paymentResult.transactionRef,
        tokenAmount,
        nairaAmount,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error initializing token payment:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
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

  app.get("/api/tokens/analytics", async (req: any, res) => {
    try {
      const stats = await storage.getTokenEconomyStats();
      const recentTransactions = await storage.getRecentTransactions(10);
      
      res.json({
        ...stats,
        recentTransactions,
      });
    } catch (error) {
      console.error("Error fetching token analytics:", error);
      res.status(500).json({ message: "Failed to fetch token analytics" });
    }
  });

  app.get("/api/tokens/supply-history", async (req: any, res) => {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const snapshots = await storage.getSupplySnapshots(days);
      res.json(snapshots);
    } catch (error) {
      console.error("Error fetching supply history:", error);
      res.status(500).json({ message: "Failed to fetch supply history" });
    }
  });

  app.get("/api/tokens/burn-history", async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const burns = await storage.getBurnHistory(limit, offset);
      res.json(burns);
    } catch (error) {
      console.error("Error fetching burn history:", error);
      res.status(500).json({ message: "Failed to fetch burn history" });
    }
  });

  app.post("/api/tokens/burn", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        amount: z.number().positive().min(1, "Minimum burn amount is 1 token"),
        reason: z.string().max(200).optional(),
      });

      const validated = schema.parse(req.body);
      
      const burn = await storage.burnTokens(userId, validated.amount, validated.reason);
      
      res.json({
        success: true,
        burn,
        message: `Successfully burned ${validated.amount} tokens permanently`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error burning tokens:", error);
      res.status(500).json({ message: "Failed to burn tokens" });
    }
  });

  app.get("/api/tokens/staking-options", (req, res) => {
    res.json({
      options: STAKING_OPTIONS,
      minimumStake: 100,
      earlyUnstakePenalty: EARLY_UNSTAKE_PENALTY_PERCENT,
    });
  });

  app.post("/api/tokens/stake", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        amount: z.number().positive().min(100, "Minimum stake amount is 100 tokens"),
        durationDays: z.number().refine(
          (val) => STAKING_OPTIONS.some(opt => opt.durationDays === val),
          { message: `Invalid duration. Choose from: ${STAKING_OPTIONS.map(o => o.durationDays).join(', ')} days` }
        ),
      });

      const validated = schema.parse(req.body);
      
      const stake = await storage.stakeTokens(userId, validated.amount, validated.durationDays);
      
      res.json({
        success: true,
        stake,
        message: `Successfully staked ${validated.amount} tokens for ${validated.durationDays} days`,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error staking tokens:", error);
      res.status(500).json({ message: "Failed to stake tokens" });
    }
  });

  app.post("/api/tokens/unstake", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const schema = z.object({
        stakeId: z.string().min(1, "Stake ID is required"),
      });

      const validated = schema.parse(req.body);
      
      const result = await storage.unstakeTokens(validated.stakeId, userId);
      
      const isEarly = result.penalty > 0;
      const message = isEarly
        ? `Early unstake complete. Returned ${result.returnedAmount} tokens (${result.penalty} penalty deducted)`
        : `Stake completed! Received ${result.stake.amount} + ${result.reward} reward tokens`;

      res.json({
        success: true,
        ...result,
        message,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error unstaking tokens:", error);
      res.status(500).json({ message: "Failed to unstake tokens" });
    }
  });

  app.get("/api/tokens/my-stakes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const stakes = await storage.getUserStakes(userId);
      res.json(stakes);
    } catch (error) {
      console.error("Error fetching user stakes:", error);
      res.status(500).json({ message: "Failed to fetch stakes" });
    }
  });

  app.get("/api/tokens/my-burns", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const burns = await storage.getUserBurns(userId, limit);
      res.json(burns);
    } catch (error) {
      console.error("Error fetching user burns:", error);
      res.status(500).json({ message: "Failed to fetch burns" });
    }
  });

  app.get("/api/users/:userId/creator-stats", async (req: any, res) => {
    try {
      const userId = req.params.userId;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      const wallet = await storage.getTokenWallet(userId);
      
      if (!wallet) {
        return res.json({
          totalReceived: 0,
          totalGifted: 0,
          giftsReceivedCount: 0,
          topGiftsReceived: [],
        });
      }

      const receivedGifts = await storage.getReceivedGifts(userId, 100);
      
      const topGifts = receivedGifts.slice(0, 5).map(g => ({
        giftName: g.giftItem.name,
        giftEmoji: g.giftItem.emoji,
        amount: g.creatorShare,
        isAnonymous: g.isAnonymous,
        senderName: g.sender && !g.isAnonymous 
          ? `${g.sender.firstName || ''} ${g.sender.lastName || ''}`.trim() || 'User'
          : null,
      }));

      res.json({
        totalReceived: wallet.totalReceived,
        totalGifted: wallet.totalGifted,
        giftsReceivedCount: receivedGifts.length,
        topGiftsReceived: topGifts,
      });
    } catch (error) {
      console.error("Error fetching creator stats:", error);
      res.status(500).json({ message: "Failed to fetch creator stats" });
    }
  });
}
