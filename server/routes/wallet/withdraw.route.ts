import type { Express, Router } from "express";
import bcrypt from "bcryptjs";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { 
  squad, 
  generateTransferReference, 
  isSquadConfigured 
} from "../../squad";
import { isWithdrawalAllowed } from "../../pricing";
import { requireEmailVerified } from "../common";

export function registerWithdrawRoutes(app: Express | Router): void {
  app.post('/api/wallet/withdraw', isAuthenticated, requireEmailVerified, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { amount, bankName, accountNumber, accountName, pin } = req.body;

      if (!amount || parseFloat(amount) < 500) {
        return res.status(400).json({ message: "Minimum withdrawal is 500 NGN" });
      }

      if (!bankName || !accountNumber || !accountName) {
        return res.status(400).json({ message: "Bank details are required" });
      }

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

      const wallet = await storage.getOrCreateWallet(userId);
      
      if (parseFloat(wallet.balance) < parseFloat(amount)) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      await storage.updateWalletBalance(userId, amount.toString(), 'subtract');
      
      await storage.createTransaction({
        walletId: wallet.id,
        type: 'withdrawal',
        amount: amount.toString(),
        description: `Withdrawal to ${bankName} - ${accountNumber}`,
        status: 'pending',
      });

      res.json({ message: "Withdrawal request submitted successfully" });
    } catch (error) {
      console.error("Error processing withdrawal:", error);
      res.status(500).json({ message: "Failed to process withdrawal" });
    }
  });

  app.post('/api/squad/withdraw', isAuthenticated, async (req: any, res) => {
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ message: "Payment service is not configured" });
      }

      const userId = req.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { amount, bankCode, bankName, accountNumber, accountName } = req.body;
      const withdrawAmount = parseFloat(amount);

      if (!withdrawAmount || withdrawAmount < 500) {
        return res.status(400).json({ message: "Minimum withdrawal is ₦500" });
      }

      if (!bankCode || !bankName || !accountNumber || !accountName) {
        return res.status(400).json({ message: "Bank details are required" });
      }

      const wallet = await storage.getOrCreateWallet(userId);
      const balance = parseFloat(wallet.balance);

      const withdrawalCheck = isWithdrawalAllowed(
        withdrawAmount,
        user.isVerified || false,
        balance,
        0
      );

      if (!withdrawalCheck.allowed) {
        return res.status(400).json({ message: withdrawalCheck.reason });
      }

      const reference = generateTransferReference();

      await storage.createSquadTransfer({
        userId,
        transactionRef: reference,
        amount: withdrawAmount.toString(),
        bankCode,
        accountNumber,
        accountName,
        status: 'pending',
      });

      await storage.updateWalletBalance(userId, withdrawAmount.toString(), 'subtract');

      await storage.createTransaction({
        walletId: wallet.id,
        type: 'withdrawal',
        amount: withdrawAmount.toString(),
        description: `Withdrawal to ${bankName} - ${accountNumber}`,
        status: 'pending',
      });

      try {
        const transferResult = await squad.initiateTransfer({
          amount: withdrawAmount,
          transactionReference: reference,
          remark: `EKSU Marketplace withdrawal - ${user.firstName} ${user.lastName}`,
          bankCode,
          accountNumber,
          accountName,
        });

        await storage.updateSquadTransferStatus(
          reference,
          transferResult.status,
          undefined,
          transferResult.status === 'success' ? new Date() : undefined
        );

        res.json({
          message: "Withdrawal initiated successfully",
          reference,
          status: transferResult.status,
        });
      } catch (transferError: any) {
        const errorMessage = transferError?.message?.toLowerCase() || '';
        const isSquadError = transferError?.name === 'SquadApiError';
        
        const isMerchantEligibilityError = isSquadError && (
          errorMessage.includes('not eligible') || 
          errorMessage.includes('merchant') ||
          transferError?.type === 'INVALID_CREDENTIALS'
        );
        
        if (isMerchantEligibilityError) {
          console.log('[Withdrawal] Merchant eligibility issue detected, marking for manual processing');
          
          await storage.updateSquadTransferStatus(reference, 'manual_review', 'Merchant account requires transfer activation - manual payout required');
          
          return res.json({ 
            message: "Withdrawal request accepted. Due to a temporary system issue, your withdrawal will be processed manually within 24 hours. You will receive a notification when complete.",
            reference,
            status: 'manual_review',
            amount: withdrawAmount,
            bankDetails: { bankName, accountNumber, accountName },
            manualProcessing: true
          });
        }
        
        await storage.updateWalletBalance(userId, withdrawAmount.toString(), 'add');
        await storage.updateSquadTransferStatus(reference, 'failed', String(transferError));
        
        throw transferError;
      }
    } catch (error: any) {
      console.error("Error processing Squad withdrawal:", error);
      
      const userMessage = error?.userMessage || error?.message || "Failed to process withdrawal";
      res.status(500).json({ message: userMessage });
    }
  });
}
