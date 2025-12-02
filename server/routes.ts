import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { setupAuth as setupPassportAuth } from "./auth";
import { isCloudinaryConfigured } from "./object-storage";
import { isSquadConfigured, getSquadConfigStatus, getTestCardInfo } from "./squad";
import { getCommissionRate, getSecurityDepositAmount } from "./pricing";
import { isInlomaxConfigured } from "./inlomax";

import { registerAuthRoutes } from "./routes/auth";
import { registerVtuRoutes } from "./routes/vtu";
import { registerWalletRoutes } from "./routes/wallet";
import { registerProductRoutes } from "./routes/products";
import { registerMessagesRoutes } from "./routes/messages";
import { registerSocialRoutes } from "./routes/social";
import { registerAdminRoutes } from "./routes/admin";
import { registerUsersRoutes } from "./routes/users";
import { registerSquadRoutes } from "./routes/squad";
import { registerNegotiationRoutes } from "./routes/negotiations";
import { registerPricingRoutes } from "./routes/pricing";
import { registerMiscRoutes } from "./routes/misc";
import { registerReferralRoutes } from "./routes/misc/referrals.route";
import { registerLoginStreakRoutes } from "./routes/misc/login-streak.route";
import { registerSystemRoutes } from "./routes/system";
import { registerSettingsRoutes } from "./routes/settings";
import { registerAdsRoutes } from "./routes/ads";
import { registerCartRoutes } from "./routes/cart";
import { registerOrderRoutes } from "./routes/orders";
import { registerGamesRoutes } from "./routes/games";
import { registerKycRoutes } from "./routes/kyc";
import { registerCommunitiesRoutes } from "./routes/communities";
import { registerHostelsRoutes } from "./routes/hostels";
import { registerStudyMaterialsRoutes } from "./routes/study-materials";
import { registerNotificationsRoutes } from "./routes/notifications";
import { registerStoriesRoutes } from "./routes/stories";
import { registerConfessionsRoutes } from "./routes/confessions";
import { registerResellerRoutes } from "./routes/reseller";
import { registerTokenRoutes } from "./routes/tokens";
import { registerSellerAnalyticsRoutes } from "./routes/seller-analytics";
import { registerVerificationRoutes } from "./routes/verification";
import { registerLocationRoutes } from "./routes/location";
import { registerLibraryRoutes } from "./routes/library";
import { registerMediaRoutes } from "./routes/media";
import { registerGiftCardRoutes } from "./routes/gift-cards";
import { registerGiftRoutes } from "./routes/gifts";
import { registerPromotionsRoutes } from "./routes/promotions";
import { uploadDir } from "./routes/common";
import { setupWebSocket } from "./websocket";

export async function registerRoutes(app: Express): Promise<Server> {
  await setupPassportAuth(app);

  registerAuthRoutes(app);
  registerVtuRoutes(app);
  registerWalletRoutes(app);
  registerProductRoutes(app);
  registerMessagesRoutes(app);
  registerSocialRoutes(app);
  registerAdminRoutes(app);
  registerUsersRoutes(app);
  registerSquadRoutes(app);
  registerNegotiationRoutes(app);
  registerPricingRoutes(app);
  registerMiscRoutes(app);
  registerReferralRoutes(app);
  registerLoginStreakRoutes(app);
  registerSystemRoutes(app);
  registerSettingsRoutes(app);
  registerAdsRoutes(app);
  registerCartRoutes(app);
  registerOrderRoutes(app);
  registerGamesRoutes(app);
  registerKycRoutes(app);
  registerCommunitiesRoutes(app);
  registerHostelsRoutes(app);
  registerStudyMaterialsRoutes(app);
  registerNotificationsRoutes(app);
  registerStoriesRoutes(app);
  registerConfessionsRoutes(app);
  registerResellerRoutes(app);
  registerTokenRoutes(app);
  registerSellerAnalyticsRoutes(app);
  registerVerificationRoutes(app);
  registerLocationRoutes(app);
  registerLibraryRoutes(app);
  registerMediaRoutes(app);
  registerGiftCardRoutes(app);
  registerGiftRoutes(app);
  registerPromotionsRoutes(app);

  app.use("/uploads", (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  });
  app.use("/uploads", express.static(uploadDir));

  app.get("/storage/:objectName(*)", async (req, res) => {
    res.status(404).json({ 
      message: "Legacy storage URL - image may have been uploaded before Cloudinary migration" 
    });
  });
  
  app.get("/api/storage/status", (req, res) => {
    res.json({ 
      cloudinaryConfigured: isCloudinaryConfigured(),
      message: isCloudinaryConfigured() 
        ? "Cloudinary is configured for persistent image storage" 
        : "Using disk storage (images may not persist after restart)"
    });
  });

  app.get("/api/status", (req, res) => {
    const squadStatus = getSquadConfigStatus();
    const inlomaxConfigured = isInlomaxConfigured();
    const cloudinaryReady = isCloudinaryConfigured();
    
    res.json({
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      services: {
        squad: {
          configured: squadStatus.configured,
          mode: squadStatus.mode,
          features: {
            payments: squadStatus.configured,
            transfers: squadStatus.configured ? 'requires_activation' : false,
            bankLookup: squadStatus.configured
          },
          note: squadStatus.mode === 'sandbox' ? 'Using sandbox/test environment' : undefined
        },
        vtu: {
          configured: inlomaxConfigured,
          provider: 'inlomax',
          features: {
            data: inlomaxConfigured,
            airtime: inlomaxConfigured,
            cableTV: inlomaxConfigured,
            electricity: inlomaxConfigured,
            examPins: inlomaxConfigured
          },
          note: inlomaxConfigured ? undefined : 'API key not configured'
        },
        storage: {
          configured: cloudinaryReady,
          provider: cloudinaryReady ? 'cloudinary' : 'disk',
          persistent: cloudinaryReady
        },
        email: {
          configured: !!process.env.RESEND_API_KEY,
          provider: 'resend'
        },
        database: {
          configured: !!process.env.DATABASE_URL,
          provider: 'postgresql'
        }
      },
      wallet: {
        minWithdrawal: 500,
        commissionRate: getCommissionRate(),
        securityDeposit: getSecurityDepositAmount()
      }
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString() 
    });
  });

  app.get("/api/squad/test-cards", (req, res) => {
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

  const httpServer = createServer(app);
  setupWebSocket(httpServer);

  return httpServer;
}
