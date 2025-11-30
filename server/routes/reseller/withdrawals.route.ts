import type { Express } from "express";
import bcrypt from "bcryptjs";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { createResellerWithdrawalSchema } from "../../../shared/schema";

export function registerWithdrawalsRoutes(app: Express): void {
  app.post("/api/reseller/withdraw", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      if (site.status !== "active") {
        return res.status(403).json({ message: "Reseller site is not active" });
      }

      const validation = createResellerWithdrawalSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: validation.error.errors 
        });
      }

      const { amount, bankName, accountNumber, accountName } = validation.data;
      const pin = req.body.pin;

      const pinData = await storage.getTransactionPin(userId);
      if (pinData?.transactionPinSet) {
        if (!pin) {
          return res.status(400).json({ 
            message: "Transaction PIN is required for withdrawals",
            pinRequired: true
          });
        }

        const isLocked = await storage.isUserPinLocked(userId);
        if (isLocked) {
          const lockUntil = pinData?.pinLockUntil;
          const remainingMinutes = lockUntil ? Math.ceil((new Date(lockUntil).getTime() - Date.now()) / 60000) : 30;
          return res.status(429).json({ 
            message: `PIN is temporarily locked. Try again in ${remainingMinutes} minutes.`,
            locked: true,
            remainingMinutes
          });
        }

        const isValid = await bcrypt.compare(pin, pinData.transactionPin!);
        if (!isValid) {
          const attempts = await storage.incrementPinAttempts(userId);
          const remainingAttempts = 5 - attempts;
          
          if (remainingAttempts <= 0) {
            const lockUntil = new Date(Date.now() + 30 * 60 * 1000);
            await storage.lockPin(userId, lockUntil);
            return res.status(429).json({ 
              message: "Too many failed attempts. PIN is locked for 30 minutes.",
              locked: true,
              remainingMinutes: 30
            });
          }
          
          return res.status(401).json({ 
            message: `Incorrect PIN. ${remainingAttempts} attempts remaining.`,
            remainingAttempts
          });
        }

        await storage.resetPinAttempts(userId);
      }

      const totalProfit = parseFloat(site.totalProfit || "0");
      const withdrawnAmount = parseFloat(await storage.getResellerWithdrawnAmount(site.id));
      const availableBalance = totalProfit - withdrawnAmount;

      if (amount > availableBalance) {
        return res.status(400).json({ 
          message: `Insufficient balance. Available: ₦${availableBalance.toLocaleString()}` 
        });
      }

      const initialStatus = amount > 50000 ? "pending" : "processing";

      const withdrawal = await storage.createResellerWithdrawal({
        resellerId: site.id,
        amount: amount.toFixed(2),
        bankName,
        accountNumber,
        accountName,
        status: initialStatus,
      } as any);

      res.json({
        message: initialStatus === "pending" 
          ? "Withdrawal request submitted. Amounts over ₦50,000 require admin approval."
          : "Withdrawal request submitted and is being processed.",
        withdrawal,
        availableBalance: availableBalance - amount,
      });
    } catch (error) {
      console.error("Error creating withdrawal request:", error);
      res.status(500).json({ message: "Failed to create withdrawal request" });
    }
  });

  app.get("/api/reseller/withdrawals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const withdrawals = await storage.getResellerWithdrawals(site.id);
      
      const totalProfit = parseFloat(site.totalProfit || "0");
      const withdrawnAmount = parseFloat(await storage.getResellerWithdrawnAmount(site.id));
      const availableBalance = totalProfit - withdrawnAmount;

      res.json({
        withdrawals,
        summary: {
          totalEarnings: totalProfit,
          withdrawnAmount,
          availableBalance,
          pendingWithdrawals: withdrawals
            .filter((w: any) => w.status === "pending" || w.status === "processing")
            .reduce((sum: number, w: any) => sum + parseFloat(w.amount), 0),
        },
      });
    } catch (error) {
      console.error("Error fetching withdrawals:", error);
      res.status(500).json({ message: "Failed to fetch withdrawals" });
    }
  });
}
