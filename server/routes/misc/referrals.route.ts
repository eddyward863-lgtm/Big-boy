import type { Express } from "express";
import { z } from "zod";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { createReferralSchema } from "../../../shared/schema";

export function registerReferralRoutes(app: Express): void {

  app.get('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const referrals = await storage.getUserReferrals(userId);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const referrerId = req.user.id;
      const validated = createReferralSchema.parse(req.body);
      
      const referral = await storage.createReferral(referrerId, validated.referredUserId);
      
      const wallet = await storage.getOrCreateWallet(referrerId);
      const updatedWallet = await storage.updateWalletBalance(referrerId, '500', 'add');
      
      await storage.createTransaction({
        walletId: wallet.id,
        type: 'referral_bonus',
        amount: '500',
        description: 'Referral bonus',
        relatedUserId: validated.referredUserId,
        status: 'completed',
      });
      
      await storage.markReferralPaid(referral.id);

      res.json({ ...referral, newBalance: updatedWallet.balance });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating referral:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to create referral" });
    }
  });
}
