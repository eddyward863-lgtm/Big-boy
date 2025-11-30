import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { purchaseExamPinSchema } from "../../../shared/schema";
import {
  isInlomaxConfigured,
  getCablePlanById,
  validateSmartCard,
  subscribeCableTV,
  validateMeterNumber,
  payElectricityBill,
  purchaseExamPin,
  getExamPins,
} from "../../inlomax";

export function registerBillsRoutes(app: Express): void {
  app.post("/api/vtu/cable/validate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { provider, smartCardNumber } = req.body;

      if (!provider || !smartCardNumber) {
        return res.status(400).json({ message: "Provider and smart card number are required" });
      }

      const validProviders = ["dstv", "gotv", "startimes"];
      if (!validProviders.includes(provider.toLowerCase())) {
        return res.status(400).json({ 
          message: "Invalid provider. Supported providers: dstv, gotv, startimes" 
        });
      }

      if (!isInlomaxConfigured()) {
        return res.status(503).json({ message: "VTU service is temporarily unavailable" });
      }

      const validationResult = await validateSmartCard(provider.toLowerCase(), smartCardNumber);

      if (validationResult.success) {
        res.json({
          success: true,
          message: "Smart card validated successfully",
          customerName: validationResult.data?.customer_name || validationResult.data?.name || "Customer",
          smartCardNumber,
          provider: provider.toLowerCase(),
        });
      } else {
        res.status(400).json({
          success: false,
          message: validationResult.message || "Smart card validation failed",
        });
      }
    } catch (error) {
      console.error("Error validating smart card:", error);
      res.status(500).json({ message: "Failed to validate smart card" });
    }
  });

  app.post("/api/vtu/cable/subscribe", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { provider, smartCardNumber, planId, customerName } = req.body;

      if (!provider || !smartCardNumber || !planId) {
        return res.status(400).json({ 
          message: "Provider, smart card number, and plan ID are required" 
        });
      }

      const validProviders = ["dstv", "gotv", "startimes"];
      if (!validProviders.includes(provider.toLowerCase())) {
        return res.status(400).json({ 
          message: "Invalid provider. Supported providers: dstv, gotv, startimes" 
        });
      }

      const plan = getCablePlanById(planId);
      if (!plan) {
        return res.status(404).json({ message: "Cable TV plan not found" });
      }

      if (plan.provider !== provider.toLowerCase()) {
        return res.status(400).json({ message: "Plan does not match provider" });
      }

      const planPrice = plan.sellingPrice;
      const costPrice = plan.apiPrice;
      const profit = plan.profit;

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < planPrice) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance",
          required: planPrice,
          available: walletBalance
        });
      }

      let walletDeducted = false;
      let walletTransaction: any = null;

      try {
        await storage.updateWalletBalance(userId, planPrice.toString(), "subtract");
        walletDeducted = true;

        walletTransaction = await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase",
          amount: `-${planPrice}`,
          status: "pending",
          description: `Cable TV: ${plan.name} for ${smartCardNumber}`,
          relatedUserId: userId,
        });

        if (!isInlomaxConfigured()) {
          throw new Error("VTU_SERVICE_UNAVAILABLE");
        }

        const purchaseResult = await subscribeCableTV(plan.provider, smartCardNumber, plan.planCode);

        if (purchaseResult.success) {
          await storage.updateTransaction(walletTransaction.id, { status: "completed" });

          return res.json({
            success: true,
            message: `${plan.name} subscription successful for ${smartCardNumber}`,
            transaction: {
              id: walletTransaction.id,
              provider: plan.provider,
              planName: plan.name,
              duration: plan.duration,
              amount: planPrice,
              costPrice,
              profit,
              smartCardNumber,
              customerName: customerName || "Customer",
              status: "success",
              reference: purchaseResult.reference,
              transactionId: purchaseResult.transactionId,
            },
          });
        } else {
          throw new Error(purchaseResult.message || "API_PURCHASE_FAILED");
        }
      } catch (purchaseError: any) {
        if (walletDeducted) {
          try {
            await storage.updateWalletBalance(userId, planPrice.toString(), "add");
            
            if (walletTransaction) {
              await storage.updateTransaction(walletTransaction.id, { status: "failed" });
            }

            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: planPrice.toString(),
              status: "completed",
              description: `Refund: ${plan.name} for ${smartCardNumber}`,
              relatedUserId: userId,
            });
          } catch (refundError) {
            console.error("Cable TV refund error:", refundError);
          }
        }

        const errorMessage = purchaseError.message === "VTU_SERVICE_UNAVAILABLE"
          ? "VTU service is temporarily unavailable. Please try again later."
          : purchaseError.message === "API_PURCHASE_FAILED"
          ? "Cable TV subscription failed. Amount refunded to wallet."
          : "Cable TV subscription failed due to network error. Amount refunded to wallet.";

        const statusCode = purchaseError.message === "VTU_SERVICE_UNAVAILABLE" ? 503 : 500;

        console.error("Cable TV subscription error:", purchaseError);
        return res.status(statusCode).json({
          success: false,
          message: walletDeducted ? errorMessage : "Failed to process cable TV subscription",
        });
      }
    } catch (error) {
      console.error("Error processing cable TV subscription:", error);
      res.status(500).json({ message: "Failed to process cable TV subscription" });
    }
  });

  app.post("/api/vtu/electricity/validate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { disco, meterNumber, meterType } = req.body;

      if (!disco || !meterNumber || !meterType) {
        return res.status(400).json({ 
          message: "DISCO, meter number, and meter type are required" 
        });
      }

      if (!["prepaid", "postpaid"].includes(meterType.toLowerCase())) {
        return res.status(400).json({ 
          message: "Invalid meter type. Must be 'prepaid' or 'postpaid'" 
        });
      }

      if (!isInlomaxConfigured()) {
        return res.status(503).json({ message: "VTU service is temporarily unavailable" });
      }

      const validationResult = await validateMeterNumber(
        disco.toLowerCase(),
        meterNumber,
        meterType.toLowerCase() as "prepaid" | "postpaid"
      );

      if (validationResult.success) {
        res.json({
          success: true,
          message: "Meter number validated successfully",
          customerName: validationResult.data?.customer_name || validationResult.data?.name || "Customer",
          customerAddress: validationResult.data?.address || "",
          meterNumber,
          disco,
          meterType: meterType.toLowerCase(),
        });
      } else {
        res.status(400).json({
          success: false,
          message: validationResult.message || "Meter number validation failed",
        });
      }
    } catch (error) {
      console.error("Error validating meter number:", error);
      res.status(500).json({ message: "Failed to validate meter number" });
    }
  });

  app.post("/api/vtu/electricity/pay", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { disco, meterNumber, meterType, amount, customerName } = req.body;

      if (!disco || !meterNumber || !meterType || !amount) {
        return res.status(400).json({ 
          message: "DISCO, meter number, meter type, and amount are required" 
        });
      }

      if (!["prepaid", "postpaid"].includes(meterType.toLowerCase())) {
        return res.status(400).json({ 
          message: "Invalid meter type. Must be 'prepaid' or 'postpaid'" 
        });
      }

      const paymentAmount = parseFloat(amount);
      if (isNaN(paymentAmount) || paymentAmount < 500) {
        return res.status(400).json({ message: "Minimum electricity payment is ₦500" });
      }

      if (paymentAmount > 100000) {
        return res.status(400).json({ message: "Maximum electricity payment is ₦100,000" });
      }

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < paymentAmount) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance",
          required: paymentAmount,
          available: walletBalance
        });
      }

      let walletDeducted = false;
      let walletTransaction: any = null;

      try {
        await storage.updateWalletBalance(userId, paymentAmount.toString(), "subtract");
        walletDeducted = true;

        walletTransaction = await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase",
          amount: `-${paymentAmount}`,
          status: "pending",
          description: `Electricity: ₦${paymentAmount} for ${meterNumber} (${disco.toUpperCase()})`,
          relatedUserId: userId,
        });

        if (!isInlomaxConfigured()) {
          throw new Error("VTU_SERVICE_UNAVAILABLE");
        }

        const purchaseResult = await payElectricityBill(
          disco.toLowerCase(),
          meterNumber,
          meterType.toLowerCase() as "prepaid" | "postpaid",
          paymentAmount,
          customerName || "Customer"
        );

        if (purchaseResult.success) {
          await storage.updateTransaction(walletTransaction.id, { status: "completed" });

          return res.json({
            success: true,
            message: `₦${paymentAmount} electricity payment successful for ${meterNumber}`,
            transaction: {
              id: walletTransaction.id,
              disco,
              meterNumber,
              meterType: meterType.toLowerCase(),
              amount: paymentAmount,
              customerName: customerName || "Customer",
              token: purchaseResult.token,
              status: "success",
              reference: purchaseResult.reference,
              transactionId: purchaseResult.transactionId,
            },
          });
        } else {
          throw new Error(purchaseResult.message || "API_PURCHASE_FAILED");
        }
      } catch (purchaseError: any) {
        if (walletDeducted) {
          try {
            await storage.updateWalletBalance(userId, paymentAmount.toString(), "add");
            
            if (walletTransaction) {
              await storage.updateTransaction(walletTransaction.id, { status: "failed" });
            }

            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: paymentAmount.toString(),
              status: "completed",
              description: `Refund: ₦${paymentAmount} electricity for ${meterNumber}`,
              relatedUserId: userId,
            });
          } catch (refundError) {
            console.error("Electricity refund error:", refundError);
          }
        }

        const errorMessage = purchaseError.message === "VTU_SERVICE_UNAVAILABLE"
          ? "VTU service is temporarily unavailable. Please try again later."
          : purchaseError.message === "API_PURCHASE_FAILED"
          ? "Electricity payment failed. Amount refunded to wallet."
          : "Electricity payment failed due to network error. Amount refunded to wallet.";

        const statusCode = purchaseError.message === "VTU_SERVICE_UNAVAILABLE" ? 503 : 500;

        console.error("Electricity payment error:", purchaseError);
        return res.status(statusCode).json({
          success: false,
          message: walletDeducted ? errorMessage : "Failed to process electricity payment",
        });
      }
    } catch (error) {
      console.error("Error processing electricity payment:", error);
      res.status(500).json({ message: "Failed to process electricity payment" });
    }
  });

  app.post("/api/vtu/exam-pins/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = purchaseExamPinSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { examType, quantity } = validationResult.data;

      const examPins = getExamPins();
      const examPin = examPins.find(p => p.type === examType);
      if (!examPin) {
        return res.status(404).json({ message: "Exam pin type not found" });
      }

      const totalPrice = examPin.sellingPrice * quantity;
      const totalCostPrice = examPin.apiPrice * quantity;
      const totalProfit = examPin.profit * quantity;

      const wallet = await storage.getOrCreateWallet(userId);
      const walletBalance = parseFloat(wallet.balance);

      if (walletBalance < totalPrice) {
        return res.status(400).json({ 
          message: "Insufficient wallet balance",
          required: totalPrice,
          available: walletBalance
        });
      }

      let walletDeducted = false;
      let walletTransaction: any = null;

      try {
        await storage.updateWalletBalance(userId, totalPrice.toString(), "subtract");
        walletDeducted = true;

        walletTransaction = await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase",
          amount: `-${totalPrice}`,
          status: "pending",
          description: `Exam Pin: ${examPin.name} x${quantity}`,
          relatedUserId: userId,
        });

        if (!isInlomaxConfigured()) {
          throw new Error("VTU_SERVICE_UNAVAILABLE");
        }

        const purchaseResult = await purchaseExamPin(examType as any, quantity);

        if (purchaseResult.success) {
          await storage.updateTransaction(walletTransaction.id, { status: "completed" });

          return res.json({
            success: true,
            message: `${quantity} ${examPin.name} pin(s) purchased successfully`,
            transaction: {
              id: walletTransaction.id,
              examType,
              examName: examPin.name,
              quantity,
              unitPrice: examPin.sellingPrice,
              totalAmount: totalPrice,
              costPrice: totalCostPrice,
              profit: totalProfit,
              pins: purchaseResult.data?.pins || [],
              status: "success",
              reference: purchaseResult.reference,
              transactionId: purchaseResult.transactionId,
            },
          });
        } else {
          throw new Error(purchaseResult.message || "API_PURCHASE_FAILED");
        }
      } catch (purchaseError: any) {
        if (walletDeducted) {
          try {
            await storage.updateWalletBalance(userId, totalPrice.toString(), "add");
            
            if (walletTransaction) {
              await storage.updateTransaction(walletTransaction.id, { status: "failed" });
            }

            await storage.createTransaction({
              walletId: wallet.id,
              type: "refund",
              amount: totalPrice.toString(),
              status: "completed",
              description: `Refund: ${examPin.name} x${quantity}`,
              relatedUserId: userId,
            });
          } catch (refundError) {
            console.error("Exam pin refund error:", refundError);
          }
        }

        const errorMessage = purchaseError.message === "VTU_SERVICE_UNAVAILABLE"
          ? "VTU service is temporarily unavailable. Please try again later."
          : purchaseError.message === "API_PURCHASE_FAILED"
          ? "Exam pin purchase failed. Amount refunded to wallet."
          : "Exam pin purchase failed due to network error. Amount refunded to wallet.";

        const statusCode = purchaseError.message === "VTU_SERVICE_UNAVAILABLE" ? 503 : 500;

        console.error("Exam pin purchase error:", purchaseError);
        return res.status(statusCode).json({
          success: false,
          message: walletDeducted ? errorMessage : "Failed to process exam pin purchase",
        });
      }
    } catch (error) {
      console.error("Error processing exam pin purchase:", error);
      res.status(500).json({ message: "Failed to process exam pin purchase" });
    }
  });
}
