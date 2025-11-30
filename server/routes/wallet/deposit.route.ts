import type { Express, Router } from "express";
import crypto from "crypto";
import { z } from "zod";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { 
  squad, 
  generatePaymentReference, 
  isSquadConfigured, 
  SquadApiError, 
  SquadErrorType 
} from "../../squad";
import { requireEmailVerified } from "../common";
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

export function registerDepositRoutes(app: Express | Router): void {
  app.post('/api/wallet/deposit', isAuthenticated, requireEmailVerified, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { amount } = req.body;

      if (!amount || parseFloat(amount) < 100) {
        return res.status(400).json({ message: "Minimum deposit is 100 NGN" });
      }

      const wallet = await storage.getOrCreateWallet(userId);
      
      await storage.createTransaction({
        walletId: wallet.id,
        type: 'deposit',
        amount: amount.toString(),
        description: 'Wallet deposit',
        status: 'pending',
      });

      res.json({ 
        message: "Deposit initiated. Please complete payment.",
        amount: amount
      });
    } catch (error) {
      console.error("Error initiating deposit:", error);
      res.status(500).json({ message: "Failed to initiate deposit" });
    }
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
        transactionRef: paymentResult.transactionRef,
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

      if (transactionStatus.transactionStatus === 'success' && payment.status !== 'successful') {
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
}
