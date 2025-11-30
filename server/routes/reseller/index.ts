import type { Express } from "express";
import bcrypt from "bcryptjs";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import {
  createResellerSiteSchema,
  updateResellerSiteSchema,
  createResellerWithdrawalSchema,
} from "../../../shared/schema";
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

export function registerResellerRoutes(app: Express): void {
  // ==================== RESELLER API ENDPOINTS ====================

  // Get current user's reseller site
  app.get("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      res.json(site || null);
    } catch (error) {
      console.error("Error fetching reseller site:", error);
      res.status(500).json({ message: "Failed to fetch reseller site" });
    }
  });

  // Create a new reseller site
  app.post("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Validate input
      const validatedData = createResellerSiteSchema.parse(req.body) as any;

      // Check if user already has a reseller site
      const existingSite = await storage.getResellerSite(userId);
      if (existingSite) {
        return res.status(400).json({ message: "You already have a reseller site" });
      }

      // Check if subdomain is taken
      const subdomainTaken = await storage.getResellerSiteBySubdomain(validatedData.subdomain);
      if (subdomainTaken) {
        return res.status(400).json({ message: "This subdomain is already taken" });
      }

      // Get tier pricing
      const tierPrices: Record<string, number> = {
        starter: 5000,
        business: 15000,
        enterprise: 50000,
      };
      const price = tierPrices[validatedData.tier] || 5000;

      // Check wallet balance
      const wallet = await storage.getOrCreateWallet(userId);
      if (parseFloat(wallet.balance || "0") < price) {
        return res.status(400).json({ 
          message: `Insufficient balance. You need ₦${price.toLocaleString()} for the ${validatedData.tier} plan.` 
        });
      }

      // Deduct from wallet
      await storage.updateWalletBalance(userId, price.toString(), "subtract");
      
      // Create transaction record
      await storage.createTransaction({
        walletId: wallet.id,
        type: "purchase" as any,
        amount: (-price).toString(),
        description: `Reseller ${validatedData.tier} plan setup fee`,
        status: "completed",
      });

      // Create the reseller site
      const site = await storage.createResellerSite({
        userId,
        tier: validatedData.tier,
        siteName: validatedData.siteName,
        subdomain: validatedData.subdomain,
        siteDescription: validatedData.siteDescription,
        contactEmail: validatedData.contactEmail,
        contactPhone: validatedData.contactPhone,
        whatsappNumber: validatedData.whatsappNumber,
        businessName: validatedData.businessName,
      } as any);

      res.status(201).json(site);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating reseller site:", error);
      res.status(500).json({ message: error.message || "Failed to create reseller site" });
    }
  });

  // Update reseller site settings
  app.patch("/api/reseller", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const validatedData = updateResellerSiteSchema.parse(req.body);
      
      const updatedSite = await storage.updateResellerSite(site.id, validatedData as any);
      res.json(updatedSite);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error updating reseller site:", error);
      res.status(500).json({ message: "Failed to update reseller site" });
    }
  });

  // Get reseller stats
  app.get("/api/reseller/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const stats = await storage.getResellerStats(site.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching reseller stats:", error);
      res.status(500).json({ message: "Failed to fetch reseller stats" });
    }
  });

  // Get reseller transactions
  app.get("/api/reseller/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const { limit, offset, status } = req.query;
      const transactions = await storage.getResellerTransactions(site.id, {
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        status: status as string | undefined,
      });
      
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching reseller transactions:", error);
      res.status(500).json({ message: "Failed to fetch reseller transactions" });
    }
  });

  // Get reseller customers
  app.get("/api/reseller/customers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const customers = await storage.getResellerCustomers(site.id);
      res.json(customers);
    } catch (error) {
      console.error("Error fetching reseller customers:", error);
      res.status(500).json({ message: "Failed to fetch reseller customers" });
    }
  });

  // Get reseller's custom pricing
  app.get("/api/reseller/pricing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const pricing = await storage.getResellerPricing(site.id);
      res.json(pricing);
    } catch (error) {
      console.error("Error fetching reseller pricing:", error);
      res.status(500).json({ message: "Failed to fetch reseller pricing" });
    }
  });

  // Set custom pricing for a service
  app.post("/api/reseller/pricing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      const { serviceType, serviceId, costPrice, sellingPrice } = req.body;
      
      if (!serviceType || !serviceId || !costPrice || !sellingPrice) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const cost = parseFloat(costPrice);
      const sell = parseFloat(sellingPrice);
      
      if (sell < cost) {
        return res.status(400).json({ message: "Selling price cannot be less than cost price" });
      }

      const profitMargin = (((sell - cost) / cost) * 100).toFixed(2);

      const pricing = await storage.setResellerPricing({
        resellerId: site.id,
        serviceType,
        serviceId,
        costPrice: cost.toFixed(2),
        sellingPrice: sell.toFixed(2),
        profitMargin,
      } as any);

      res.json(pricing);
    } catch (error) {
      console.error("Error setting reseller pricing:", error);
      res.status(500).json({ message: "Failed to set reseller pricing" });
    }
  });

  // Delete custom pricing
  app.delete("/api/reseller/pricing/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId);
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      await storage.deleteResellerPricing(req.params.id);
      res.json({ message: "Pricing deleted successfully" });
    } catch (error) {
      console.error("Error deleting reseller pricing:", error);
      res.status(500).json({ message: "Failed to delete reseller pricing" });
    }
  });

  // Generate API keys for reseller
  app.post("/api/reseller/api-keys", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      // Check if API keys already exist
      if (site.apiKey) {
        return res.status(400).json({ message: "API keys already generated. Revoke existing keys first." });
      }

      const { apiKey, apiSecret, webhookSecret } = req.body;
      
      if (!apiKey || !apiSecret || !webhookSecret) {
        return res.status(400).json({ message: "Missing required credentials" });
      }

      // Check if user is admin (free access) or needs to pay
      const user = await storage.getUser(userId);
      const isAdmin = user?.role === "admin";

      if (!isAdmin) {
        // Check wallet balance for API fee
        const wallet = await storage.getWallet(userId);
        if (!wallet || parseFloat(wallet.balance || "0") < 5000) {
          return res.status(400).json({ message: "Insufficient balance. API access costs ₦5,000" });
        }

        // Deduct API fee using updateWalletBalance
        await storage.updateWalletBalance(userId, "5000", "subtract");

        // Create transaction record
        await storage.createTransaction({
          walletId: wallet.id,
          type: "purchase" as any,
          amount: "-5000.00",
          description: "API Access Fee - Reseller API Keys Generation",
          status: "completed",
        });
      }

      // Save API keys
      const updatedSite = await storage.updateResellerSite(site.id, {
        apiKey,
        apiSecret,
        apiWebhookSecret: webhookSecret,
        apiEnabled: true,
        apiCreatedAt: new Date(),
      } as any) as any;

      res.json({ 
        message: "API keys generated successfully",
        apiKey: updatedSite.apiKey,
        apiEnabled: updatedSite.apiEnabled,
      });
    } catch (error) {
      console.error("Error generating API keys:", error);
      res.status(500).json({ message: "Failed to generate API keys" });
    }
  });

  // Revoke/Delete API keys for reseller
  app.delete("/api/reseller/api-keys", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const site = await storage.getResellerSite(userId) as any;
      if (!site) {
        return res.status(404).json({ message: "Reseller site not found" });
      }

      if (!site.apiKey) {
        return res.status(400).json({ message: "No API keys to revoke" });
      }

      // Revoke API keys
      await storage.updateResellerSite(site.id, {
        apiKey: null,
        apiSecret: null,
        apiWebhookSecret: null,
        apiEnabled: false,
      } as any);

      res.json({ message: "API keys revoked successfully" });
    } catch (error) {
      console.error("Error revoking API keys:", error);
      res.status(500).json({ message: "Failed to revoke API keys" });
    }
  });

  // =====================================================
  // RESELLER WITHDRAWAL/PAYOUT ROUTES
  // =====================================================

  // Create withdrawal request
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

      // Validate request body
      const validation = createResellerWithdrawalSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: validation.error.errors 
        });
      }

      const { amount, bankName, accountNumber, accountName } = validation.data;
      const pin = req.body.pin;

      // Check if user has PIN set and verify it
      const pinData = await storage.getTransactionPin(userId);
      if (pinData?.transactionPinSet) {
        // PIN is required
        if (!pin) {
          return res.status(400).json({ 
            message: "Transaction PIN is required for withdrawals",
            pinRequired: true
          });
        }

        // Check if user is locked out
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

        // Verify PIN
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

        // Reset attempts on success
        await storage.resetPinAttempts(userId);
      }

      // Calculate available balance
      const totalProfit = parseFloat(site.totalProfit || "0");
      const withdrawnAmount = parseFloat(await storage.getResellerWithdrawnAmount(site.id));
      const availableBalance = totalProfit - withdrawnAmount;

      if (amount > availableBalance) {
        return res.status(400).json({ 
          message: `Insufficient balance. Available: ₦${availableBalance.toLocaleString()}` 
        });
      }

      // Determine initial status based on amount
      // Amounts > ₦50,000 require admin approval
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

  // Get reseller's withdrawal history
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
      
      // Calculate balance summary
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

  // =====================================================
  // PUBLIC STORE ROUTES - No authentication required
  // These endpoints power the public reseller storefront
  // =====================================================

  // Get reseller site config by subdomain (public)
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

      // Return only public fields, hide sensitive data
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

  // Get VTU plans with reseller pricing (public)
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

      // Get tier-based profit margin
      const tierMargins: Record<string, number> = {
        starter: 0.05,    // 5%
        business: 0.07,   // 7%
        enterprise: 0.10, // 10%
      };
      const profitMargin = tierMargins[site.tier] || 0.05;

      // Get custom pricing if any
      const customPricing = await storage.getResellerPricing(site.id) as any[];
      const customPriceMap = new Map(
        customPricing.map((p: any) => [`${p.serviceType}:${p.serviceId}`, p])
      );

      // Get base data plans
      const basePlans = getAllDataPlans();
      
      // Apply reseller pricing
      const plans = basePlans.map(plan => {
        const customPrice = customPriceMap.get(`data:${plan.id}`) as any;
        
        if (customPrice && customPrice.isActive) {
          return {
            ...plan,
            sellingPrice: parseFloat(customPrice.sellingPrice),
            resellerMargin: parseFloat(customPrice.profitMargin),
          };
        }
        
        // Apply tier-based margin on top of base price
        const resellerMarkup = Math.ceil(plan.apiPrice * profitMargin);
        const resellerSellingPrice = plan.sellingPrice + resellerMarkup;
        
        return {
          ...plan,
          sellingPrice: resellerSellingPrice,
          resellerMargin: resellerMarkup,
        };
      });

      // Get network info for airtime pricing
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

  // Process guest VTU purchase (public)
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

      // Validate input
      if (!serviceType || !phoneNumber) {
        return res.status(400).json({ message: "Service type and phone number are required" });
      }

      if (!isValidNigerianPhone(phoneNumber)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      if (serviceType !== "data" && serviceType !== "airtime") {
        return res.status(400).json({ message: "Invalid service type. Must be 'data' or 'airtime'" });
      }

      // Calculate pricing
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
        
        // Check for custom pricing
        const customPricing = await storage.getResellerPricing(site.id) as any[];
        const customPrice = customPricing.find((p: any) => p.serviceType === "data" && p.serviceId === planId);
        
        if (customPrice && customPrice.isActive) {
          purchaseAmount = parseFloat(customPrice.sellingPrice);
        } else {
          const resellerMarkup = Math.ceil(plan.apiPrice * profitMargin);
          purchaseAmount = plan.sellingPrice + resellerMarkup;
        }
      } else {
        // Airtime
        if (!amount || amount < 50 || amount > 50000) {
          return res.status(400).json({ message: "Airtime amount must be between ₦50 and ₦50,000" });
        }
        
        costPrice = amount * 0.98; // 2% discount
        const resellerMarkup = Math.ceil(amount * profitMargin);
        purchaseAmount = amount + resellerMarkup;
      }

      // Calculate reseller profit
      const resellerProfit = purchaseAmount - (costPrice + Math.ceil(costPrice * 0.02)); // Platform takes ~2%
      const platformFee = Math.ceil(costPrice * 0.02);

      // Check daily transaction limit
      const dailyLimit = parseFloat(site.dailyTransactionLimit || "50000");
      if (purchaseAmount > dailyLimit) {
        return res.status(400).json({ 
          message: `Transaction exceeds daily limit of ₦${dailyLimit.toLocaleString()}` 
        });
      }

      // Check if Squad is configured
      if (!isSquadConfigured()) {
        return res.status(503).json({ 
          message: "Payment service is temporarily unavailable" 
        });
      }

      // Generate payment reference
      const paymentReference = generatePaymentReference();

      // Create pending transaction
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

      // Track or update customer
      await storage.getOrCreateResellerCustomer(site.id, phoneNumber, email || undefined);

      // Get callback URL
      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers["x-forwarded-host"] || req.get("host");
      const callbackUrl = `${protocol}://${host}/api/store/${subdomain}/payment-callback?ref=${paymentReference}`;

      // Initialize Squad payment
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

  // Handle Squad payment callback for store purchases (public)
  app.get("/api/store/:subdomain/payment-callback", async (req, res) => {
    try {
      const { subdomain } = req.params;
      const { ref, reference, transaction_ref } = req.query;
      const transactionRef = (ref || reference || transaction_ref) as string;

      if (!transactionRef) {
        return res.redirect(`/store/${subdomain}?status=error&message=Invalid+reference`);
      }

      // Verify payment with Squad
      const verificationResult = await squad.verifyTransaction(transactionRef) as any;

      if (verificationResult.transactionStatus !== "success") {
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Payment+not+completed`
        );
      }

      // Get transaction from database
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

      // Check if already processed
      if (transaction.status === "completed") {
        return res.redirect(
          `/store/${subdomain}?status=success&message=Already+processed&ref=${transactionRef}`
        );
      }

      // Get transaction metadata
      const metadata = verificationResult.metadata || {};
      const { serviceType, planId, phoneNumber, amount } = metadata as any;

      // Execute VTU purchase
      let purchaseResult;
      try {
        if (serviceType === "data" && planId) {
          const plan = getDataPlanById(planId);
          if (plan) {
            purchaseResult = await purchaseData(plan.network, phoneNumber, plan.planCode);
          }
        } else if (serviceType === "airtime" && phoneNumber) {
          const network = detectNetwork(phoneNumber) || "mtn";
          const airtimeAmount = parseFloat(transaction.amount) / 1.05; // Approximate original amount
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
        // Update transaction as completed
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

  // Webhook for Squad payment notifications for store (public)
  app.post("/api/store/:subdomain/webhook", async (req, res) => {
    try {
      const { subdomain } = req.params;
      const signature = req.headers["x-squad-encrypted-body"] as string;
      const payload = req.body;

      // Get reseller site for webhook verification
      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase()) as any;
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      // Verify webhook signature if secret is set
      if (site.apiWebhookSecret && signature) {
        const isValid = squad.verifyWebhookSignature(
          JSON.stringify(payload), 
          signature
        );
        if (!isValid) {
          return res.status(401).json({ message: "Invalid webhook signature" });
        }
      }

      // Process webhook
      const { event, data } = payload;

      if (event === "charge_successful" || event === "charge.success") {
        const transactionRef = data?.transaction_ref || data?.reference;
        
        if (transactionRef) {
          // Find and update transaction
          const transactions = await storage.getResellerTransactions(site.id) as any[];
          const transaction = transactions.find((t: any) => t.reference === transactionRef);

          if (transaction && transaction.status === "pending") {
            // Execute VTU purchase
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
