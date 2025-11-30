import type { Express, Router } from "express";
import express from "express";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { 
  squad, 
  isSquadConfigured, 
  getSquadConfigStatus, 
  getTestCardInfo 
} from "../../squad";

export function registerSquadWebhookRoutes(app: Express | Router): void {
  app.get('/api/squad/test-cards', (req, res) => {
    const testInfo = getTestCardInfo();
    
    if (!testInfo.isSandbox) {
      return res.json({
        isSandbox: false,
        message: "Test cards are only available in sandbox mode. Current mode is production.",
        testCards: [],
        instructions: []
      });
    }
    
    res.json(testInfo);
  });

  app.get('/api/squad/status', (req, res) => {
    const status = getSquadConfigStatus();
    
    const testCards = status.mode === 'sandbox' ? {
      success: {
        cardNumber: '5200000000000007',
        expiryDate: '12/25',
        cvv: '123',
        pin: '1234',
        otp: '123456',
        description: 'Successful transaction'
      },
      declined: {
        cardNumber: '5200000000000015',
        expiryDate: '12/25',
        cvv: '123',
        pin: '1234',
        otp: '123456',
        description: 'Declined transaction'
      },
      insufficientFunds: {
        cardNumber: '5200000000000023',
        expiryDate: '12/25',
        cvv: '123',
        pin: '1234',
        otp: '123456',
        description: 'Insufficient funds'
      }
    } : null;
    
    res.json({ 
      configured: status.configured,
      mode: status.mode,
      testCards,
      message: status.mode === 'sandbox' 
        ? 'Sandbox mode: Use test cards above for testing. For bank transfer, payments complete instantly.'
        : status.configured ? 'Live mode: Real transactions enabled' : 'Payment not configured'
    });
  });

  app.post('/api/squad/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const signature = req.headers['squad-signature'] as string;
      const payload = req.body.toString();

      if (!signature || !squad.verifyWebhookSignature(payload, signature)) {
        console.error("Invalid Squad webhook signature");
        return res.status(401).json({ message: "Invalid signature" });
      }

      const webhookData = JSON.parse(payload);
      const { transactionReference, paymentStatus, amountPaid, paidOn } = webhookData;

      const payment = await storage.getSquadPaymentByReference(transactionReference);
      if (!payment) {
        console.error(`Squad webhook: Payment not found for reference ${transactionReference}`);
        return res.status(404).json({ message: "Payment not found" });
      }

      const paidAtDate = paymentStatus === 'success' && paidOn ? new Date(paidOn) : undefined;
      await storage.updateSquadPaymentStatus(transactionReference, paymentStatus, paidAtDate);

      if (paymentStatus === 'success' && payment.status !== 'successful') {
        const wallet = await storage.getOrCreateWallet(payment.userId);
        await storage.updateWalletBalance(payment.userId, amountPaid.toString(), 'add');
        
        await storage.createTransaction({
          walletId: wallet.id,
          type: 'deposit',
          amount: amountPaid.toString(),
          description: `Squad deposit - ${payment.purpose}`,
          status: 'completed',
        });

        console.log(`Squad webhook: Credited ₦${amountPaid} to user ${payment.userId}`);
      }

      res.json({ message: "Webhook processed successfully" });
    } catch (error) {
      console.error("Error processing Squad webhook:", error);
      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  app.get('/api/squad/banks', async (req, res) => {
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ message: "Payment service is not configured" });
      }

      const banks = await squad.getBankList();
      res.json(banks);
    } catch (error) {
      console.error("Error fetching bank list:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to fetch bank list" });
    }
  });

  app.post('/api/squad/verify-bank', isAuthenticated, async (req: any, res) => {
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ message: "Payment service is not configured" });
      }

      const { accountNumber, bankCode } = req.body;

      if (!accountNumber || !bankCode) {
        return res.status(400).json({ message: "Account number and bank code are required" });
      }

      const accountDetails = await squad.verifyBankAccount(accountNumber, bankCode);
      res.json(accountDetails);
    } catch (error) {
      console.error("Error verifying bank account:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to verify bank account" });
    }
  });

  app.get('/api/squad/verify-account', isAuthenticated, async (req: any, res) => {
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ message: "Payment service is not configured" });
      }

      const { accountNumber, bankCode } = req.query;

      if (!accountNumber || !bankCode) {
        return res.status(400).json({ message: "Account number and bank code are required" });
      }

      if (typeof accountNumber !== 'string' || accountNumber.length !== 10) {
        return res.status(400).json({ message: "Account number must be 10 digits" });
      }

      if (typeof bankCode !== 'string') {
        return res.status(400).json({ message: "Bank code is required" });
      }

      const accountDetails = await squad.verifyBankAccount(accountNumber, bankCode);
      res.json(accountDetails);
    } catch (error) {
      console.error("Error verifying bank account:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to verify bank account" });
    }
  });
}
