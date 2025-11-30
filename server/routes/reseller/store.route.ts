import type { Express } from "express";
import { storage } from "../../storage";
import {
  purchaseData,
  purchaseAirtime,
  isValidNigerianPhone,
  detectNetwork,
  getAllDataPlans,
  getDataPlanById,
  getDiscountInfo,
  NETWORK_INFO,
  type DataPlan,
} from "../../inlomax";
import {
  squad,
  generatePaymentReference,
  isSquadConfigured,
} from "../../squad";

export function registerStoreRoutes(app: Express): void {
  app.get("/api/store/:subdomain", async (req, res) => {
    try {
      const { subdomain } = req.params;
      
      if (!subdomain || subdomain.length < 3) {
        return res.status(400).json({ message: "Invalid subdomain" });
      }

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase()) as any;
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      if (site.status !== "active") {
        return res.status(403).json({ message: "Store is not active" });
      }

      res.json({
        id: site.id,
        siteName: site.siteName,
        siteDescription: site.siteDescription,
        logoUrl: site.logoUrl,
        faviconUrl: site.faviconUrl,
        primaryColor: site.primaryColor,
        secondaryColor: site.secondaryColor,
        contactEmail: site.contactEmail,
        contactPhone: site.contactPhone,
        whatsappNumber: site.whatsappNumber,
        tier: site.tier,
        subdomain: site.subdomain,
      });
    } catch (error) {
      console.error("Error fetching store config:", error);
      res.status(500).json({ message: "Failed to fetch store configuration" });
    }
  });

  app.get("/api/store/:subdomain/plans", async (req, res) => {
    try {
      const { subdomain } = req.params;
      
      if (!subdomain || subdomain.length < 3) {
        return res.status(400).json({ message: "Invalid subdomain" });
      }

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase()) as any;
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      if (site.status !== "active") {
        return res.status(403).json({ message: "Store is not active" });
      }

      const tierMargins: Record<string, number> = {
        starter: 0.05,
        business: 0.07,
        enterprise: 0.10,
      };
      const profitMargin = tierMargins[site.tier] || 0.05;

      const customPricing = await storage.getResellerPricing(site.id) as any[];
      const customPriceMap = new Map(
        customPricing.map((p: any) => [`${p.serviceType}:${p.serviceId}`, p])
      );

      const basePlans = getAllDataPlans();
      
      const plans = basePlans.map(plan => {
        const customPrice = customPriceMap.get(`data:${plan.id}`) as any;
        
        if (customPrice && customPrice.isActive) {
          return {
            ...plan,
            sellingPrice: parseFloat(customPrice.sellingPrice),
            resellerMargin: parseFloat(customPrice.profitMargin),
          };
        }
        
        const resellerMarkup = Math.ceil(plan.apiPrice * profitMargin);
        const resellerSellingPrice = plan.sellingPrice + resellerMarkup;
        
        return {
          ...plan,
          sellingPrice: resellerSellingPrice,
          resellerMargin: resellerMarkup,
        };
      });

      const networks = NETWORK_INFO;

      res.json({
        plans,
        networks,
        discount: getDiscountInfo(),
        profitMargin: Math.round(profitMargin * 100),
      });
    } catch (error) {
      console.error("Error fetching store plans:", error);
      res.status(500).json({ message: "Failed to fetch plans" });
    }
  });

  app.post("/api/store/:subdomain/purchase", async (req, res) => {
    try {
      const { subdomain } = req.params;
      const { serviceType, planId, phoneNumber, email, amount } = req.body;
      
      if (!subdomain || subdomain.length < 3) {
        return res.status(400).json({ message: "Invalid subdomain" });
      }

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase()) as any;
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      if (site.status !== "active") {
        return res.status(403).json({ message: "Store is not active" });
      }

      if (!serviceType || !phoneNumber) {
        return res.status(400).json({ message: "Service type and phone number are required" });
      }

      if (!isValidNigerianPhone(phoneNumber)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      if (serviceType !== "data" && serviceType !== "airtime") {
        return res.status(400).json({ message: "Invalid service type. Must be 'data' or 'airtime'" });
      }

      let purchaseAmount: number;
      let costPrice: number;
      let planDetails: DataPlan | null = null;

      const tierMargins: Record<string, number> = {
        starter: 0.05,
        business: 0.07,
        enterprise: 0.10,
      };
      const profitMargin = tierMargins[site.tier] || 0.05;

      if (serviceType === "data") {
        if (!planId) {
          return res.status(400).json({ message: "Plan ID is required for data purchase" });
        }
        
        const plan = getDataPlanById(planId);
        if (!plan) {
          return res.status(400).json({ message: "Invalid data plan" });
        }

        planDetails = plan;
        costPrice = plan.apiPrice;
        
        const customPricing = await storage.getResellerPricing(site.id) as any[];
        const customPrice = customPricing.find((p: any) => p.serviceType === "data" && p.serviceId === planId);
        
        if (customPrice && customPrice.isActive) {
          purchaseAmount = parseFloat(customPrice.sellingPrice);
        } else {
          const resellerMarkup = Math.ceil(plan.apiPrice * profitMargin);
          purchaseAmount = plan.sellingPrice + resellerMarkup;
        }
      } else {
        if (!amount || amount < 50 || amount > 50000) {
          return res.status(400).json({ message: "Airtime amount must be between ₦50 and ₦50,000" });
        }
        
        costPrice = amount * 0.98;
        const resellerMarkup = Math.ceil(amount * profitMargin);
        purchaseAmount = amount + resellerMarkup;
      }

      const resellerProfit = purchaseAmount - (costPrice + Math.ceil(costPrice * 0.02));
      const platformFee = Math.ceil(costPrice * 0.02);

      const dailyLimit = parseFloat(site.dailyTransactionLimit || "50000");
      if (purchaseAmount > dailyLimit) {
        return res.status(400).json({ 
          message: `Transaction exceeds daily limit of ₦${dailyLimit.toLocaleString()}` 
        });
      }

      if (!isSquadConfigured()) {
        return res.status(503).json({ 
          message: "Payment service is temporarily unavailable" 
        });
      }

      const paymentReference = generatePaymentReference();

      const transaction = await storage.createResellerTransaction({
        resellerId: site.id,
        customerPhone: phoneNumber,
        customerEmail: email || null,
        serviceType,
        serviceId: planId || `airtime_${amount}`,
        amount: purchaseAmount.toString(),
        costPrice: costPrice.toString(),
        resellerProfit: resellerProfit.toString(),
        platformFee: platformFee.toString(),
        status: "pending",
        reference: paymentReference,
      } as any);

      await storage.getOrCreateResellerCustomer(site.id, phoneNumber, email || undefined);

      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers["x-forwarded-host"] || req.get("host");
      const callbackUrl = `${protocol}://${host}/api/store/${subdomain}/payment-callback?ref=${paymentReference}`;

      const paymentResult = await squad.initializePayment({
        amount: purchaseAmount,
        email: email || `${phoneNumber}@guest.eksuplug.com`,
        customerName: phoneNumber,
        transactionRef: paymentReference,
        callbackUrl,
        paymentChannels: ["card", "bank", "ussd", "transfer"],
        metadata: {
          storeSubdomain: subdomain,
          resellerId: site.id,
          transactionId: transaction.id,
          serviceType,
          planId: planId || null,
          phoneNumber,
          amount: purchaseAmount,
        },
      });

      res.json({
        success: true,
        checkoutUrl: paymentResult.checkoutUrl,
        transactionReference: paymentResult.transactionRef,
        amount: purchaseAmount,
        serviceSummary: serviceType === "data" && planDetails
          ? `${planDetails.name} - ${planDetails.dataAmount}`
          : `₦${amount} Airtime`,
      });
    } catch (error: any) {
      console.error("Error processing store purchase:", error);
      res.status(500).json({ 
        message: error.userMessage || "Failed to process purchase" 
      });
    }
  });

  app.get("/api/store/:subdomain/payment-callback", async (req, res) => {
    try {
      const { subdomain } = req.params;
      const { ref, reference, transaction_ref } = req.query;
      const transactionRef = (ref || reference || transaction_ref) as string;

      if (!transactionRef) {
        return res.redirect(`/store/${subdomain}?status=error&message=Invalid+reference`);
      }

      const verificationResult = await squad.verifyTransaction(transactionRef) as any;

      if (verificationResult.transactionStatus !== "success") {
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Payment+not+completed`
        );
      }

      const transactions = await storage.getResellerTransactions(
        verificationResult.email?.includes("@guest.eksuplug.com") 
          ? undefined as any
          : verificationResult.email
      ) as any[];
      const transaction = transactions.find((t: any) => t.reference === transactionRef);

      if (!transaction) {
        console.error("Store transaction not found for ref:", transactionRef);
        return res.redirect(`/store/${subdomain}?status=error&message=Transaction+not+found`);
      }

      if (transaction.status === "completed") {
        return res.redirect(
          `/store/${subdomain}?status=success&message=Already+processed&ref=${transactionRef}`
        );
      }

      const metadata = verificationResult.metadata || {};
      const { serviceType, planId, phoneNumber, amount } = metadata as any;

      let purchaseResult;
      try {
        if (serviceType === "data" && planId) {
          const plan = getDataPlanById(planId);
          if (plan) {
            purchaseResult = await purchaseData(plan.network, phoneNumber, plan.planCode);
          }
        } else if (serviceType === "airtime" && phoneNumber) {
          const network = detectNetwork(phoneNumber) || "mtn";
          const airtimeAmount = parseFloat(transaction.amount) / 1.05;
          purchaseResult = await purchaseAirtime(network, phoneNumber, airtimeAmount);
        }
      } catch (purchaseError: any) {
        console.error("VTU purchase error:", purchaseError);
        await storage.updateResellerTransaction(transaction.id, {
          status: "failed",
          apiResponse: { error: purchaseError.message },
        } as any);
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Service+delivery+failed`
        );
      }

      if (purchaseResult?.success) {
        await storage.updateResellerTransaction(transaction.id, {
          status: "completed",
          apiResponse: purchaseResult,
        } as any);

        return res.redirect(
          `/store/${subdomain}?status=success&ref=${transactionRef}&message=Purchase+successful`
        );
      } else {
        await storage.updateResellerTransaction(transaction.id, {
          status: "failed",
          apiResponse: purchaseResult,
        } as any);
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Service+delivery+failed`
        );
      }
    } catch (error) {
      console.error("Error processing store payment callback:", error);
      const { subdomain } = req.params;
      res.redirect(`/store/${subdomain}?status=error&message=Processing+error`);
    }
  });

  app.post("/api/store/:subdomain/webhook", async (req, res) => {
    try {
      const { subdomain } = req.params;
      const signature = req.headers["x-squad-encrypted-body"] as string;
      const payload = req.body;

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase()) as any;
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      if (site.apiWebhookSecret && signature) {
        const isValid = squad.verifyWebhookSignature(
          JSON.stringify(payload), 
          signature
        );
        if (!isValid) {
          return res.status(401).json({ message: "Invalid webhook signature" });
        }
      }

      const { event, data } = payload;

      if (event === "charge_successful" || event === "charge.success") {
        const transactionRef = data?.transaction_ref || data?.reference;
        
        if (transactionRef) {
          const transactions = await storage.getResellerTransactions(site.id) as any[];
          const transaction = transactions.find((t: any) => t.reference === transactionRef);

          if (transaction && transaction.status === "pending") {
            const metadata = data?.metadata || {};
            const { serviceType, planId, phoneNumber } = metadata;

            let purchaseResult;
            if (serviceType === "data" && planId) {
              const plan = getDataPlanById(planId);
              if (plan) {
                purchaseResult = await purchaseData(plan.network, phoneNumber, plan.planCode);
              }
            } else if (serviceType === "airtime") {
              const network = detectNetwork(phoneNumber) || "mtn";
              const airtimeAmount = parseFloat(transaction.amount) / 1.05;
              purchaseResult = await purchaseAirtime(network, phoneNumber, airtimeAmount);
            }

            await storage.updateResellerTransaction(transaction.id, {
              status: purchaseResult?.success ? "completed" : "failed",
              apiResponse: purchaseResult,
            } as any);
          }
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Error processing store webhook:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });
}
