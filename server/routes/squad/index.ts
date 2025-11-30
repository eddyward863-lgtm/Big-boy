import type { Express } from "express";
import express from "express";
import crypto from "crypto";
import { z } from "zod";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { 
  squad, 
  generatePaymentReference, 
  generateTransferReference, 
  isSquadConfigured, 
  getSquadConfigStatus,
  SquadApiError, 
  SquadErrorType 
} from "../../squad";
import { isWithdrawalAllowed } from "../../pricing";
import { getUserId } from "../common";
import { sendErrorReportToAdmin } from "../../email-service";
import { initiateSquadPaymentSchema } from "../../../shared/schema";

function getHttpStatusForSquadError(errorType: SquadErrorType): number {
  switch (errorType) {
    case SquadErrorType.INVALID_REQUEST:
      return 400;
    case SquadErrorType.INVALID_CREDENTIALS:
      return 503;
    case SquadErrorType.INSUFFICIENT_FUNDS:
      return 402;
    case SquadErrorType.RATE_LIMITED:
      return 429;
    case SquadErrorType.TIMEOUT:
    case SquadErrorType.NETWORK_ERROR:
    case SquadErrorType.SERVER_ERROR:
      return 503;
    default:
      return 500;
  }
}

export function registerSquadRoutes(app: Express): void {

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

  app.post('/api/squad/initialize', isAuthenticated, async (req: any, res) => {
    const requestId = crypto.randomBytes(4).toString('hex');
    
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ 
          message: "Payment service is not configured. Please contact support.",
          code: "SERVICE_UNAVAILABLE"
        });
      }

      const userId = req.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const validated = initiateSquadPaymentSchema.parse(req.body);
      const amount = parseFloat(validated.amount);

      if (amount < 100) {
        return res.status(400).json({ message: "Minimum payment amount is ₦100" });
      }

      const paymentReference = generatePaymentReference();
      const redirectUrl = `${process.env.APP_URL || 'https://eksu-marketplace.replit.app'}/payment/callback`;

      const paymentChannels: ('card' | 'bank' | 'ussd' | 'transfer')[] = validated.paymentChannel 
        ? [validated.paymentChannel] 
        : ['transfer', 'card', 'ussd'];

      console.log(`[Payment ${requestId}] Initializing Squad payment for user ${userId}, amount: ₦${amount}`);

      const paymentResult = await squad.initializePayment({
        amount,
        email: user.email,
        customerName: `${user.firstName} ${user.lastName}`,
        transactionRef: paymentReference,
        callbackUrl: redirectUrl,
        paymentChannels,
        metadata: {
          userId,
          purpose: validated.purpose,
          paymentDescription: validated.paymentDescription || `${validated.purpose} - EKSU Marketplace`,
        },
      });

      await storage.createSquadPayment({
        userId,
        transactionReference: paymentResult.transactionRef,
        amount: amount.toString(),
        purpose: validated.purpose,
        status: 'pending',
        paymentDescription: validated.paymentDescription || null,
      });

      console.log(`[Payment ${requestId}] Squad payment initialized successfully: ${paymentResult.transactionRef}`);

      res.json({
        checkoutUrl: paymentResult.checkoutUrl,
        transactionReference: paymentResult.transactionRef,
        paymentReference,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid payment details. Please check your input and try again.",
          code: "VALIDATION_ERROR",
          errors: error.errors 
        });
      }

      if (error instanceof SquadApiError) {
        console.error(`[Payment ${requestId}] Squad API Error:`, {
          type: error.type,
          message: error.message,
          statusCode: error.statusCode,
          userMessage: error.userMessage,
        });

        if (!error.isRetryable) {
          sendErrorReportToAdmin(
            `Squad Payment Error [${requestId}]`,
            error.message,
            {
              type: error.type,
              statusCode: error.statusCode,
              rawError: error.rawError,
              userId: req.user?.id,
            }
          ).catch(console.error);
        }

        return res.status(getHttpStatusForSquadError(error.type)).json({
          message: error.userMessage,
          code: error.type,
          isRetryable: error.isRetryable,
        });
      }

      console.error(`[Payment ${requestId}] Unexpected error initializing Squad payment:`, error);
      
      sendErrorReportToAdmin(
        `Unexpected Payment Error [${requestId}]`,
        error instanceof Error ? error.message : 'Unknown error',
        { stack: error instanceof Error ? error.stack : undefined, userId: req.user?.id }
      ).catch(console.error);

      res.status(500).json({ 
        message: "Unable to process your payment at this time. Please try again later or contact support.",
        code: "INTERNAL_ERROR"
      });
    }
  });

  app.get('/api/squad/verify/:reference', isAuthenticated, async (req: any, res) => {
    try {
      if (!isSquadConfigured()) {
        return res.status(503).json({ message: "Payment service is not configured" });
      }

      const { reference } = req.params;
      const userId = req.user.id;

      const payment = await storage.getSquadPaymentByReference(reference);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      if (payment.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to verify this payment" });
      }

      const transactionStatus = await squad.verifyTransaction(reference);

      const paidAt = transactionStatus.transactionStatus === 'success' && transactionStatus.createdAt
        ? new Date(transactionStatus.createdAt)
        : undefined;
      
      await storage.updateSquadPaymentStatus(reference, transactionStatus.transactionStatus, paidAt);

      if (transactionStatus.transactionStatus === 'success' && payment.status !== 'success') {
        const wallet = await storage.getOrCreateWallet(userId);
        await storage.updateWalletBalance(userId, payment.amount, 'add');
        
        await storage.createTransaction({
          walletId: wallet.id,
          type: 'deposit',
          amount: payment.amount,
          description: `Squad deposit - ${payment.purpose}`,
          status: 'completed',
        });
      }

      res.json({
        status: transactionStatus.transactionStatus,
        amountPaid: transactionStatus.transactionAmount,
        paymentMethod: transactionStatus.transactionType || 'unknown',
        paidOn: transactionStatus.createdAt,
      });
    } catch (error) {
      console.error("Error verifying Squad payment:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to verify payment" });
    }
  });

  app.get('/api/squad/payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const payments = await storage.getUserSquadPayments(userId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching Squad payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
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

      if (paymentStatus === 'success' && payment.status !== 'success') {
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
        transactionReference: reference,
        amount: withdrawAmount.toString(),
        destinationBankCode: bankCode,
        destinationAccountNumber: accountNumber,
        destinationAccountName: accountName,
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
