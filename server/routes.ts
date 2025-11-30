import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth as setupPassportAuth, isAuthenticated } from "./auth";
import passport from "passport";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { uploadToObjectStorage, uploadMultipleToObjectStorage, uploadVideoToStorage, isCloudinaryConfigured } from "./object-storage";
import { z } from "zod";
import Groq from "groq-sdk";
import { 
  insertProductSchema, 
  insertMessageSchema, 
  insertReviewSchema, 
  insertReportSchema, 
  insertWatchlistSchema,
  roleUpdateSchema,
  createReferralSchema,
  createSavedSearchSchema,
  saveDraftSchema,
  createScheduledPostSchema,
  createBoostSchema,
  createDisputeSchema,
  createSupportTicketSchema,
  createGameSchema,
  completeGameSchema,
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createAnnouncementSchema,
  updateAnnouncementSchema,
  initiateSquadPaymentSchema,
  insertNegotiationSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  purchaseVtuSchema,
  purchaseAirtimeSchema,
  createBeneficiarySchema,
  updateUserSettingsSchema,
  requestAccountDeletionSchema,
  initiateKycSchema,
  reviewKycSchema,
  createScheduledPurchaseApiSchema,
  createGiftDataApiSchema,
  createStorySchema,
  createSecretMessageLinkSchema,
  sendSecretMessageSchema,
  purchaseExamPinSchema,
  payBillSchema,
  validateCustomerSchema,
  createResellerSiteSchema,
  updateResellerSiteSchema,
  createResellerWithdrawalSchema,
  updateResellerWithdrawalSchema,
  type Order,
} from "../shared/schema";
import { getChatbotResponse, getChatbotResponseWithHandoff, checkForPaymentScam, detectHandoffNeed, type ChatMessage, type ChatbotResponse } from "./chatbot";
import { squad, generatePaymentReference, generateTransferReference, isSquadConfigured, getSquadConfigStatus, getTestCardInfo, SquadApiError, SquadErrorType } from "./squad";
import { calculatePricingFromSellerPrice, calculateSquadFee, getCommissionRate, getSecurityDepositAmount, isWithdrawalAllowed } from "./pricing";
import { 
  purchaseData, purchaseAirtime, isInlomaxConfigured, isValidNigerianPhone, 
  checkTransactionStatus, getAllDataPlans, getDataPlanById, getDataPlansByNetwork, 
  detectNetwork, getDiscountInfo, NETWORK_INFO, getAllCablePlans, getCablePlanById,
  getCablePlansByProvider, validateSmartCard, subscribeCableTV, validateMeterNumber,
  payElectricityBill, purchaseExamPin, getExamPins, getDiscos, CABLE_PROVIDER_INFO,
  type NetworkType, type DataPlan, type CablePlan
} from "./inlomax";
import { 
  sendEmailVerificationCode, 
  sendErrorReportToAdmin, 
  sendMessageNotification, 
  sendOrderMessageNotification,
  sendMessageReplyNotification,
  sendOrderEmail,
  sendWelcomeEmail,
  sendNewFollowerEmail,
  sendNewPostFromFollowingEmail,
  sendNewProductFromFollowingEmail,
  sendTestEmail,
  sendNewTicketNotificationToAdmin,
  sendTicketReplyNotification
} from "./email-service";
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
import {
  wsConnections,
  addWsConnection,
  removeWsConnection,
  broadcastNotification,
  broadcastToUser,
  getOnlineUserIds,
  isUserOnline,
  addGameRoomConnection,
  removeGameRoomConnection,
  broadcastToGameRoom,
  getGameRoomPlayerCount,
  broadcastUserStatusChange,
  createAndBroadcastNotification,
  upload,
  uploadMedia,
  uploadDisk,
  uploadDir,
  getUserId,
  isAdminUser,
  isSuperAdmin,
  checkEmailVerified,
  requireEmailVerified,
  requireAdmin,
  getWsConnections,
} from "./routes/common";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Passport.js authentication (email/password) for Render deployment
  await setupPassportAuth(app);

  // Register auth routes (login, register, password reset, PIN, etc.)
  registerAuthRoutes(app);

  // Register VTU routes (data, airtime, cable TV, electricity, exam pins, etc.)
  registerVtuRoutes(app);

  // Register wallet, payment, orders, and negotiation routes
  registerWalletRoutes(app);

  // Register product routes (listings, seller products, etc.)
  registerProductRoutes(app);

  // Register messages routes (DMs, conversations, reactions, etc.)
  registerMessagesRoutes(app);

  // Register social posts routes (The Plug - posts, likes, comments, reposts, etc.)
  registerSocialRoutes(app);

  // Register admin routes (users, products, metrics, platform settings, etc.)
  registerAdminRoutes(app);

  // Register user routes (profile, follow, block, report, etc.)
  registerUsersRoutes(app);

  // Register Squad payment routes (payment initialize, verify, webhooks, transfers)
  registerSquadRoutes(app);

  // Register negotiation routes (offers, counter offers, accept/reject)
  registerNegotiationRoutes(app);

  // Register pricing calculation routes
  registerPricingRoutes(app);

  // Register misc routes (saved searches, drafts, boosts, disputes, support, reviews, watchlist, etc.)
  registerMiscRoutes(app);

  // Register referral routes
  registerReferralRoutes(app);

  // Register login streak routes
  registerLoginStreakRoutes(app);

  // Register system account routes (Marketplace, etc.)
  registerSystemRoutes(app);

  // Register settings routes (user settings, account deletion)
  registerSettingsRoutes(app);

  // Register ads routes (sponsored ads)
  registerAdsRoutes(app);

  // Register cart routes (shopping cart)
  registerCartRoutes(app);

  // Register order routes (create, view, update status, history)
  registerOrderRoutes(app);

  // Register games routes (lobbies, trivia, word battle, leaderboards)
  registerGamesRoutes(app);

  // Register KYC verification routes (status, payment, NIN, selfie, admin review)
  registerKycRoutes(app);

  // Register community routes (create, join, leave, posts, members)
  registerCommunitiesRoutes(app);

  // Register hostel routes (listings, search, create, update, delete)
  registerHostelsRoutes(app);

  // Register study materials routes (upload, purchase, download, rate)
  registerStudyMaterialsRoutes(app);

  // Register notifications routes (get, mark read, delete)
  registerNotificationsRoutes(app);

  // Register stories routes (24h stories)
  registerStoriesRoutes(app);

  // Register confessions routes (anonymous board)
  registerConfessionsRoutes(app);

  // Serve uploaded images from disk (legacy)
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  });
  app.use("/uploads", express.static(uploadDir));

  // Legacy storage route - redirect to proper URLs
  // With Cloudinary, images are served directly from Cloudinary URLs
  // This route handles any legacy /storage/ URLs by returning 404
  app.get("/storage/:objectName(*)", async (req, res) => {
    res.status(404).json({ 
      message: "Legacy storage URL - image may have been uploaded before Cloudinary migration" 
    });
  });
  
  // API route to check storage configuration status
  app.get("/api/storage/status", (req, res) => {
    res.json({ 
      cloudinaryConfigured: isCloudinaryConfigured(),
      message: isCloudinaryConfigured() 
        ? "Cloudinary is configured for persistent image storage" 
        : "Using disk storage (images may not persist after restart)"
    });
  });

  // Comprehensive API status endpoint for all services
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
          mode: squadStatus.mode, // 'sandbox', 'live', or 'unknown'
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

  // Health check endpoint (simple)
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString() 
    });
  });

  // Squad test cards endpoint (for sandbox testing)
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

  // Auth routes are registered in ./routes/auth/index.ts via registerAuthRoutes(app)
  // System Account, Settings, Ads, and Cart routes are registered via their respective route modules
  // Order routes are registered in ./routes/orders/index.ts via registerOrderRoutes(app)
  // Games routes are registered in ./routes/games/index.ts via registerGamesRoutes(app)

  // User relationships (block/mute/report) are now in ./routes/users/index.ts via registerUsersRoutes(app)
  // KYC routes are registered in ./routes/kyc/index.ts via registerKycRoutes(app)
  // Communities routes are registered in ./routes/communities/index.ts via registerCommunitiesRoutes(app)


  // Create HTTP server
  const httpServer = createServer(app);

  // Setup WebSocket server for real-time chat and notifications
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws: WebSocket, req) => {
    let userId: string | null = null;

    ws.on("message", async (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle authentication message with JWT token
        if (data.type === "auth" && data.token) {
          try {
            // Verify the JWT token
            const decoded = jwt.verify(data.token, process.env.SESSION_SECRET!) as { userId: string; purpose: string };
            
            // Validate token purpose
            if (decoded.purpose !== "websocket") {
              ws.send(JSON.stringify({ 
                type: "auth_error", 
                message: "Invalid token purpose" 
              }));
              ws.close();
              return;
            }
            
            // Verify user exists and is active
            const user = await storage.getUser(decoded.userId);
            if (!user || user.isBanned || !user.isActive) {
              ws.send(JSON.stringify({ 
                type: "auth_error", 
                message: "User account inactive or banned" 
              }));
              ws.close();
              return;
            }
            
            userId = decoded.userId;
            // Check if this is user's first connection (they were offline before)
            const wasOffline = !isUserOnline(userId);
            addWsConnection(userId, ws);
            console.log(`WebSocket authenticated for user: ${userId} (connection added)`);
            ws.send(JSON.stringify({ type: "auth_success", userId }));
            
            // Broadcast that user is now online if this was their first connection
            if (wasOffline) {
              broadcastUserStatusChange(userId, true);
              console.log(`User ${userId} is now online - status broadcast sent`);
            }
          } catch (error) {
            console.error("WebSocket auth error:", error);
            ws.send(JSON.stringify({ 
              type: "auth_error", 
              message: error instanceof jwt.JsonWebTokenError ? "Invalid or expired token" : "Authentication failed"
            }));
            ws.close();
          }
          return;
        }
        
        // Handle chat messages (persist via storage and broadcast)
        if (data.type === "message" && userId) {
          // Persist the message to database
          const savedMessage = await storage.createMessage({
            senderId: userId,
            receiverId: data.receiverId,
            content: data.content,
            productId: data.productId,
          });
          
          // Send to recipient if they're connected (broadcasts to all their connections)
          broadcastToUser(data.receiverId, {
            type: "new_message",
            message: savedMessage,
          });
          
          // Create notification for message receiver
          if (data.receiverId && data.receiverId !== userId) {
            const sender = await storage.getUser(userId);
            if (sender) {
              const senderName = sender.firstName && sender.lastName 
                ? `${sender.firstName} ${sender.lastName}` 
                : sender.email;
              
              const messagePreview = data.content.length > 50 
                ? data.content.substring(0, 50) + "..." 
                : data.content;
              
              await createAndBroadcastNotification({
                userId: data.receiverId,
                type: "message",
                title: "New Message",
                message: `${senderName}: ${messagePreview}`,
                link: `/messages/${userId}`,
                relatedUserId: userId,
                relatedProductId: data.productId || undefined,
              });
            }
          }
          
          // Confirm to sender
          ws.send(JSON.stringify({
            type: "message_sent",
            message: savedMessage,
          }));
        }

        // ========================================
        // Game Room WebSocket Events
        // ========================================

        // Join game room WebSocket channel
        if (data.type === "game_room_join" && userId) {
          const { roomCode } = data;
          if (!roomCode) {
            ws.send(JSON.stringify({ type: "game_room_error", message: "Room code required" }));
            return;
          }

          const room = await storage.getGameRoomByCode(roomCode);
          if (!room) {
            ws.send(JSON.stringify({ type: "game_room_error", message: "Room not found" }));
            return;
          }

          addGameRoomConnection(roomCode, userId, ws);
          
          // Notify others in room
          broadcastToGameRoom(roomCode, {
            type: "player_joined",
            playerId: userId,
            roomCode,
            players: room.players,
          }, userId);

          ws.send(JSON.stringify({
            type: "game_room_joined",
            room,
          }));
        }

        // Leave game room WebSocket channel
        if (data.type === "game_room_leave" && userId) {
          const { roomCode } = data;
          if (roomCode) {
            removeGameRoomConnection(roomCode, userId);
            
            // Notify others
            broadcastToGameRoom(roomCode, {
              type: "player_left",
              playerId: userId,
              roomCode,
            });
          }
        }

        // Player ready status change
        if (data.type === "player_ready" && userId) {
          const { roomCode } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room) {
            const player = await storage.togglePlayerReady(room.id, userId);
            const updatedRoom = await storage.getGameRoomByCode(roomCode);
            
            // Broadcast to all players including sender
            const roomConnections = gameRoomConnections.get(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "player_ready_changed",
                playerId: userId,
                isReady: player.isReady,
                room: updatedRoom,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        // Game chat message
        if (data.type === "game_chat" && userId) {
          const { roomCode, content } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && content) {
            const message = await storage.createGameChatMessage(room.id, userId, content);
            const sender = await storage.getUser(userId);
            
            // Broadcast to all players in room
            const roomConnections = gameRoomConnections.get(roomCode);
            if (roomConnections) {
              const broadcastMsg = JSON.stringify({
                type: "game_chat_message",
                message: { ...message, sender },
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(broadcastMsg);
                }
              });
            }
          }
        }

        // Game action (move, play card, etc.)
        if (data.type === "game_action" && userId) {
          const { roomCode, action, payload } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.status === "playing") {
            // Update game state based on action
            const currentState = room.gameState || {};
            const newState = { ...currentState, lastAction: { action, payload, playerId: userId, timestamp: new Date() } };
            await storage.updateGameState(room.id, newState);

            // Broadcast action to all players
            const roomConnections = gameRoomConnections.get(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_action_broadcast",
                playerId: userId,
                action,
                payload,
                gameState: newState,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        // Game state update (full state sync)
        if (data.type === "game_state_update" && userId) {
          const { roomCode, gameState } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            await storage.updateGameState(room.id, gameState);

            // Broadcast to all players
            const roomConnections = gameRoomConnections.get(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_state_sync",
                gameState,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }

        // Game start event
        if (data.type === "game_start" && userId) {
          const { roomCode } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            try {
              const updatedRoom = await storage.startGameRoom(room.id);
              
              // Broadcast game start to all players
              const roomConnections = gameRoomConnections.get(roomCode);
              if (roomConnections) {
                const message = JSON.stringify({
                  type: "game_started",
                  room: updatedRoom,
                });
                roomConnections.forEach((conn) => {
                  if (conn.readyState === WebSocket.OPEN) {
                    conn.send(message);
                  }
                });
              }
            } catch (error: any) {
              ws.send(JSON.stringify({
                type: "game_room_error",
                message: error.message || "Failed to start game",
              }));
            }
          }
        }

        // Game end event
        if (data.type === "game_end" && userId) {
          const { roomCode, winnerId, results } = data;
          const room = await storage.getGameRoomByCode(roomCode);
          if (room && room.hostId === userId) {
            const updatedRoom = await storage.endGameRoom(room.id, winnerId, results);
            
            // Broadcast game end to all players
            const roomConnections = gameRoomConnections.get(roomCode);
            if (roomConnections) {
              const message = JSON.stringify({
                type: "game_ended",
                room: updatedRoom,
                winnerId,
                results,
              });
              roomConnections.forEach((conn) => {
                if (conn.readyState === WebSocket.OPEN) {
                  conn.send(message);
                }
              });
            }
          }
        }
      } catch (error) {
        console.error("WebSocket error:", error);
        ws.send(JSON.stringify({ type: "error", message: "Failed to process message" }));
      }
    });

    ws.on("close", () => {
      if (userId) {
        removeWsConnection(userId, ws);
        console.log(`WebSocket disconnected for user: ${userId} (connection removed)`);
        
        // Broadcast that user is now offline if they have no more connections
        if (!isUserOnline(userId)) {
          broadcastUserStatusChange(userId, false);
          console.log(`User ${userId} is now offline - status broadcast sent`);
        }
      }
    });
    
    ws.on("error", (error) => {
      console.error(`WebSocket error for user ${userId}:`, error);
      if (userId) {
        removeWsConnection(userId, ws);
        
        // Broadcast that user is now offline if they have no more connections
        if (!isUserOnline(userId)) {
          broadcastUserStatusChange(userId, false);
          console.log(`User ${userId} is now offline (due to error) - status broadcast sent`);
        }
      }
    });
  });

  // ========================================
  // Sponsored Ads API Routes
  // ========================================
  
  // GET /api/ads/active - Get active sponsored ads (optionally filtered by type)
  // Returns randomized results, max 3 ads
  app.get("/api/ads/active", async (req, res) => {
    try {
      // Check if ads are enabled in platform settings
      const adsEnabledSetting = await storage.getPlatformSetting("ads_enabled");
      if (adsEnabledSetting?.value === "false") {
        return res.json([]);
      }
      
      const { type } = req.query;
      const allAds = await storage.getActiveSponsoredAds(type as string | undefined);
      
      // Shuffle array using Fisher-Yates algorithm
      const shuffled = [...allAds];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      
      // Return max 3 randomized ads
      const ads = shuffled.slice(0, 3);
      res.json(ads);
    } catch (error) {
      console.error("Error fetching active ads:", error);
      res.status(500).json({ message: "Failed to fetch ads" });
    }
  });
  
  // POST /api/ads/:id/impression - Track ad impression
  app.post("/api/ads/:id/impression", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.recordAdImpression(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording ad impression:", error);
      res.status(500).json({ message: "Failed to record impression" });
    }
  });
  
  // POST /api/ads/:id/click - Track ad click
  app.post("/api/ads/:id/click", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.recordAdClick(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording ad click:", error);
      res.status(500).json({ message: "Failed to record click" });
    }
  });

  // ========================================
  // Multiplayer Game Room API Routes (NOTE: Stories and Confessions routes moved to separate modules)
  // ========================================
  
  // POST /api/stories - Create new story (image, video, or text)
  app.post("/api/stories", isAuthenticated, uploadMedia.single("media"), async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { type, textContent, backgroundColor, fontStyle } = req.body;
      
      if (!type || !["image", "video", "text"].includes(type)) {
        return res.status(400).json({ message: "Invalid story type" });
      }
      
      let mediaUrl: string | undefined;
      
      if (type === "image" || type === "video") {
        if (!req.file) {
          return res.status(400).json({ message: "Media file is required for image/video stories" });
        }
        
        if (type === "video") {
          mediaUrl = await uploadVideoToStorage(req.file, "stories") || undefined;
        } else {
          const urls = await uploadMultipleToObjectStorage([req.file]);
          mediaUrl = urls[0];
        }
      } else if (type === "text") {
        if (!textContent || textContent.trim() === "") {
          return res.status(400).json({ message: "Text content is required for text stories" });
        }
      }
      
      const story = await storage.createStory({
        authorId: userId,
        type: type as "image" | "video" | "text",
        mediaUrl,
        textContent: type === "text" ? textContent : undefined,
        backgroundColor: backgroundColor || "#16a34a",
        fontStyle: fontStyle || "sans-serif",
      });
      
      const storyWithAuthor = await storage.getStory(story.id);
      res.status(201).json(storyWithAuthor);
    } catch (error) {
      console.error("Error creating story:", error);
      res.status(500).json({ message: "Failed to create story" });
    }
  });
  
  // GET /api/stories - Get stories from followed users and own stories
  app.get("/api/stories", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const stories = await storage.getActiveStories(userId);
      res.json(stories);
    } catch (error) {
      console.error("Error fetching stories:", error);
      res.status(500).json({ message: "Failed to fetch stories" });
    }
  });
  
  // GET /api/stories/users - Get users with active stories (for the story ring UI)
  app.get("/api/stories/users", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const usersWithStories = await storage.getUsersWithActiveStories(userId);
      res.json(usersWithStories);
    } catch (error) {
      console.error("Error fetching users with stories:", error);
      res.status(500).json({ message: "Failed to fetch users with stories" });
    }
  });
  
  // GET /api/stories/user/:userId - Get user's active stories
  // IMPORTANT: This route must be defined BEFORE /api/stories/:id to prevent Express
  // from matching "/api/stories/user/123" as "/api/stories/:id" with id="user"
  app.get("/api/stories/user/:userId", isAuthenticated, async (req, res) => {
    try {
      const { userId: targetUserId } = req.params;
      const currentUserId = getUserId(req);
      
      // Get user's active stories with hasViewed flag for the current user
      const userStories = await storage.getUserActiveStories(targetUserId);
      
      // Add hasViewed flag for each story
      const storiesWithViewStatus = await Promise.all(
        userStories.map(async (story) => {
          const hasViewed = currentUserId 
            ? await storage.hasViewedStory(story.id, currentUserId)
            : false;
          return { ...story, hasViewed };
        })
      );
      
      res.json(storiesWithViewStatus);
    } catch (error) {
      console.error("Error fetching user stories:", error);
      res.status(500).json({ message: "Failed to fetch user stories" });
    }
  });
  
  // GET /api/stories/:id - Get single story
  app.get("/api/stories/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const story = await storage.getStory(id);
      
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      res.json(story);
    } catch (error) {
      console.error("Error fetching story:", error);
      res.status(500).json({ message: "Failed to fetch story" });
    }
  });
  
  // POST /api/stories/:id/view - Mark story as viewed
  app.post("/api/stories/:id/view", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      const view = await storage.viewStory(id, userId);
      res.json(view);
    } catch (error) {
      console.error("Error viewing story:", error);
      res.status(500).json({ message: "Failed to record story view" });
    }
  });
  
  // GET /api/stories/:id/views - Get story views
  app.get("/api/stories/:id/views", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      // Only story author can see views
      if (story.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to view story views" });
      }
      
      const views = await storage.getStoryViews(id);
      res.json(views);
    } catch (error) {
      console.error("Error fetching story views:", error);
      res.status(500).json({ message: "Failed to fetch story views" });
    }
  });
  
  // POST /api/stories/:id/react - React to story
  app.post("/api/stories/:id/react", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      const { reaction } = req.body;
      
      if (!reaction) {
        return res.status(400).json({ message: "Reaction is required" });
      }
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      const storyReaction = await storage.reactToStory(id, userId, reaction);
      
      // Create notification for story author
      if (story.authorId !== userId) {
        const reactor = await storage.getUser(userId);
        if (reactor) {
          const reactorName = reactor.firstName && reactor.lastName 
            ? `${reactor.firstName} ${reactor.lastName}` 
            : reactor.email;
          
          await createAndBroadcastNotification({
            userId: story.authorId,
            type: "story_reaction",
            title: "Story Reaction",
            message: `${reactorName} reacted ${reaction} to your story`,
            link: `/the-plug`,
            relatedUserId: userId,
          });
        }
      }
      
      res.json(storyReaction);
    } catch (error) {
      console.error("Error reacting to story:", error);
      res.status(500).json({ message: "Failed to react to story" });
    }
  });
  
  // GET /api/stories/:id/reactions - Get story reactions
  app.get("/api/stories/:id/reactions", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      const reactions = await storage.getStoryReactions(id);
      res.json(reactions);
    } catch (error) {
      console.error("Error fetching story reactions:", error);
      res.status(500).json({ message: "Failed to fetch story reactions" });
    }
  });
  
  // POST /api/stories/:id/reply - Reply to story
  app.post("/api/stories/:id/reply", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      const { content } = req.body;
      
      if (!content || content.trim() === "") {
        return res.status(400).json({ message: "Reply content is required" });
      }
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      const reply = await storage.replyToStory(id, userId, content);
      
      // Create notification for story author
      if (story.authorId !== userId) {
        const sender = await storage.getUser(userId);
        if (sender) {
          const senderName = sender.firstName && sender.lastName 
            ? `${sender.firstName} ${sender.lastName}` 
            : sender.email;
          
          const replyPreview = content.length > 50 
            ? content.substring(0, 50) + "..." 
            : content;
          
          await createAndBroadcastNotification({
            userId: story.authorId,
            type: "story_reply",
            title: "Story Reply",
            message: `${senderName}: ${replyPreview}`,
            link: `/messages/${userId}`,
            relatedUserId: userId,
          });
        }
      }
      
      res.json(reply);
    } catch (error) {
      console.error("Error replying to story:", error);
      res.status(500).json({ message: "Failed to reply to story" });
    }
  });
  
  // GET /api/stories/:id/replies - Get story replies
  app.get("/api/stories/:id/replies", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      // Only story author can see all replies
      if (story.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to view story replies" });
      }
      
      const replies = await storage.getStoryReplies(id);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching story replies:", error);
      res.status(500).json({ message: "Failed to fetch story replies" });
    }
  });
  
  // DELETE /api/stories/:id - Delete own story
  app.delete("/api/stories/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { id } = req.params;
      
      const story = await storage.getStory(id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      
      if (story.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this story" });
      }
      
      await storage.deleteStory(id);
      res.json({ message: "Story deleted successfully" });
    } catch (error) {
      console.error("Error deleting story:", error);
      res.status(500).json({ message: "Failed to delete story" });
    }
  });

  // ==================== CONFESSIONS ROUTES (Anonymous Board) ====================

  // Auto-approve pending confessions every minute
  setInterval(async () => {
    try {
      const approved = await storage.autoApproveOldConfessions();
      if (approved > 0) {
        console.log(`Auto-approved ${approved} pending confessions`);
      }
    } catch (error) {
      console.error("Error auto-approving confessions:", error);
    }
  }, 60 * 1000);

  // POST /api/confessions - Create new confession
  app.post("/api/confessions", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { content, category, isAnonymous } = req.body;

      if (!content || content.trim().length < 10) {
        return res.status(400).json({ message: "Confession must be at least 10 characters" });
      }

      if (content.length > 2000) {
        return res.status(400).json({ message: "Confession must not exceed 2000 characters" });
      }

      const validCategories = ["general", "love", "academics", "drama", "advice", "funny", "secrets"];
      const selectedCategory = category && validCategories.includes(category) ? category : "general";

      const confession = await storage.createConfession({
        authorId: userId,
        content: content.trim(),
        category: selectedCategory,
        isAnonymous: isAnonymous !== false,
      });

      res.status(201).json(confession);
    } catch (error) {
      console.error("Error creating confession:", error);
      res.status(500).json({ message: "Failed to create confession" });
    }
  });

  // GET /api/confessions - Get approved confessions with pagination (allows guest access)
  app.get("/api/confessions", async (req, res) => {
    try {
      const userId = getUserId(req);
      const { category, page, limit } = req.query;

      const result = await storage.getConfessions({
        category: category as string,
        status: "approved",
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 20,
      });

      // If user is logged in, enrich confessions with their vote status
      if (userId && result.confessions && result.confessions.length > 0) {
        const enrichedConfessions = await Promise.all(
          result.confessions.map(async (confession) => {
            const userVote = await storage.getUserVote(confession.id, userId);
            return {
              ...confession,
              userVote: userVote?.voteType || null,
              isOwner: confession.authorId === userId,
            };
          })
        );
        res.json({ ...result, confessions: enrichedConfessions });
      } else {
        // For guests, return confessions without vote info
        const guestConfessions = result.confessions.map(confession => ({
          ...confession,
          userVote: null,
          isOwner: false,
        }));
        res.json({ ...result, confessions: guestConfessions });
      }
    } catch (error) {
      console.error("Error fetching confessions:", error);
      res.status(500).json({ message: "Failed to fetch confessions" });
    }
  });

  // GET /api/confessions/trending - Get trending confessions (allows guest access)
  app.get("/api/confessions/trending", async (req, res) => {
    try {
      const { limit } = req.query;
      const trending = await storage.getTrendingConfessions(
        limit ? parseInt(limit as string) : 10
      );
      res.json(trending);
    } catch (error) {
      console.error("Error fetching trending confessions:", error);
      res.status(500).json({ message: "Failed to fetch trending confessions" });
    }
  });

  // GET /api/confessions/:id - Get single confession with comments (allows guest access for approved confessions)
  app.get("/api/confessions/:id", async (req, res) => {
    try {
      const userId = getUserId(req);
      const { id } = req.params;

      const confession = await storage.getConfession(id);
      if (!confession) {
        return res.status(404).json({ message: "Confession not found" });
      }

      // Allow guest access only for approved confessions
      // Non-approved confessions can only be viewed by the owner
      if (confession.status !== "approved") {
        if (!userId || confession.authorId !== userId) {
          return res.status(404).json({ message: "Confession not found" });
        }
      }

      const comments = await storage.getConfessionComments(id);
      const userVote = userId ? await storage.getUserVote(id, userId) : null;

      res.json({
        ...confession,
        comments,
        userVote: userVote?.voteType || null,
        isOwner: userId ? confession.authorId === userId : false,
      });
    } catch (error) {
      console.error("Error fetching confession:", error);
      res.status(500).json({ message: "Failed to fetch confession" });
    }
  });

  // POST /api/confessions/:id/view - Track confession view (unique: 1 view per user per 24 hours)
  app.post("/api/confessions/:id/view", async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      
      // Verify confession exists
      const confession = await storage.getConfession(id);
      if (!confession || confession.status !== "approved") {
        return res.status(404).json({ message: "Confession not found" });
      }
      
      // For authenticated users, use unique view tracking
      if (userId) {
        const isNewView = await storage.recordUniqueConfessionView(id, userId);
        res.json({ success: true, isNewView });
      } else {
        // For anonymous users, use session-based tracking
        const sessionId = req.session?.id || req.ip;
        if (sessionId) {
          const viewerKey = `anon_${sessionId}`;
          const isNewView = await storage.recordUniqueConfessionView(id, viewerKey);
          res.json({ success: true, isNewView });
        } else {
          // Fallback: just increment without tracking (rare edge case)
          await storage.incrementConfessionViews(id);
          res.json({ success: true, isNewView: true });
        }
      }
    } catch (error) {
      console.error("Error tracking confession view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  // POST /api/confessions/:id/vote - Like or dislike a confession
  app.post("/api/confessions/:id/vote", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - please login to vote" });
      }

      const { id } = req.params;
      let { voteType } = req.body;
      
      // Accept both 'upvote'/'downvote' and 'like'/'dislike' for compatibility
      if (voteType === "upvote") voteType = "like";
      if (voteType === "downvote") voteType = "dislike";

      if (!voteType || !["like", "dislike"].includes(voteType)) {
        return res.status(400).json({ message: "Invalid vote type. Must be 'like', 'dislike', 'upvote', or 'downvote'" });
      }

      const confession = await storage.getConfession(id);
      if (!confession || confession.status !== "approved") {
        return res.status(404).json({ message: "Confession not found" });
      }

      const existingVote = await storage.getUserVote(id, userId);

      if (existingVote && existingVote.voteType === voteType) {
        await storage.removeVote(id, userId);
        const updated = await storage.getConfession(id);
        return res.json({ 
          message: "Vote removed", 
          likesCount: updated?.likesCount || 0,
          dislikesCount: updated?.dislikesCount || 0,
          userVote: null 
        });
      }

      const vote = await storage.voteConfession(id, userId, voteType as 'like' | 'dislike');
      const updated = await storage.getConfession(id);

      res.json({ 
        message: "Vote recorded", 
        likesCount: updated?.likesCount || 0,
        dislikesCount: updated?.dislikesCount || 0,
        userVote: vote.voteType 
      });
    } catch (error: any) {
      console.error("Error voting on confession:", error);
      res.status(500).json({ message: error.message || "Failed to vote on confession" });
    }
  });

  // POST /api/confessions/:id/comments - Add comment to confession
  app.post("/api/confessions/:id/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { content, isAnonymous, parentId } = req.body;

      if (!content || content.trim().length < 1) {
        return res.status(400).json({ message: "Comment content is required" });
      }

      if (content.length > 1000) {
        return res.status(400).json({ message: "Comment must not exceed 1000 characters" });
      }

      const confession = await storage.getConfession(id);
      if (!confession || confession.status !== "approved") {
        return res.status(404).json({ message: "Confession not found" });
      }

      const comment = await storage.createConfessionComment({
        confessionId: id,
        authorId: userId,
        content: content.trim(),
        isAnonymous: isAnonymous === true,
        parentId: parentId || undefined,
      });

      const user = await storage.getUser(userId);
      const commentWithAuthor = {
        ...comment,
        author: isAnonymous ? null : (user ? {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
        } : null),
      };

      res.status(201).json(commentWithAuthor);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // POST /api/confessions/:id/report - Report confession
  app.post("/api/confessions/:id/report", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { reason, description } = req.body;

      if (!reason || reason.trim().length < 1) {
        return res.status(400).json({ message: "Report reason is required" });
      }

      const validReasons = ["spam", "harassment", "inappropriate", "hate_speech", "self_harm", "other"];
      if (!validReasons.includes(reason)) {
        return res.status(400).json({ message: "Invalid report reason" });
      }

      const confession = await storage.getConfession(id);
      if (!confession) {
        return res.status(404).json({ message: "Confession not found" });
      }

      const report = await storage.createConfessionReport({
        confessionId: id,
        reporterId: userId,
        reason,
        description: description?.trim() || undefined,
      });

      res.status(201).json({ message: "Report submitted successfully", report });
    } catch (error) {
      console.error("Error reporting confession:", error);
      res.status(500).json({ message: "Failed to report confession" });
    }
  });

  // DELETE /api/confessions/:id - Delete own confession
  app.delete("/api/confessions/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;

      const confession = await storage.getConfession(id);
      if (!confession) {
        return res.status(404).json({ message: "Confession not found" });
      }

      if (confession.authorId !== userId && !await isAdminUser(userId)) {
        return res.status(403).json({ message: "Not authorized to delete this confession" });
      }

      await storage.deleteConfession(id);
      res.json({ message: "Confession deleted successfully" });
    } catch (error) {
      console.error("Error deleting confession:", error);
      res.status(500).json({ message: "Failed to delete confession" });
    }
  });

  // GET /api/confessions/:id/comments - Get comments for a confession (allows guest access)
  app.get("/api/confessions/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;

      const confession = await storage.getConfession(id);
      if (!confession || confession.status !== "approved") {
        return res.status(404).json({ message: "Confession not found" });
      }

      const comments = await storage.getConfessionComments(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // ========================================
  // Multiplayer Game Room API Routes
  // ========================================

  // POST /api/game-rooms - Create a new game room
  app.post("/api/game-rooms", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { gameType, stakeAmount, maxPlayers, isPrivate, password, settings } = req.body;

      if (!gameType) {
        return res.status(400).json({ message: "Game type is required" });
      }

      const validGameTypes = ["ludo", "whot", "word_battle", "trivia"];
      if (!validGameTypes.includes(gameType)) {
        return res.status(400).json({ message: "Invalid game type" });
      }

      const room = await storage.createGameRoom({
        hostId: userId,
        gameType,
        stakeAmount: stakeAmount || "0.00",
        maxPlayers: maxPlayers || (gameType === "trivia" ? 10 : 4),
        isPrivate: isPrivate || false,
        password: isPrivate ? password : undefined,
        settings,
      });

      const fullRoom = await storage.getGameRoom(room.id);
      res.status(201).json(fullRoom);
    } catch (error: any) {
      console.error("Error creating game room:", error);
      res.status(500).json({ message: error.message || "Failed to create game room" });
    }
  });

  // GET /api/game-rooms - List available public game rooms
  app.get("/api/game-rooms", async (req, res) => {
    try {
      const { gameType } = req.query;
      const rooms = await storage.getAvailableGameRooms(gameType as string | undefined);
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching game rooms:", error);
      res.status(500).json({ message: "Failed to fetch game rooms" });
    }
  });

  // GET /api/game-rooms/:code - Get room by code
  app.get("/api/game-rooms/:code", async (req, res) => {
    try {
      const { code } = req.params;
      const room = await storage.getGameRoomByCode(code);
      
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      // Don't send password in response
      const { password, ...safeRoom } = room;
      res.json({ ...safeRoom, hasPassword: !!password });
    } catch (error) {
      console.error("Error fetching game room:", error);
      res.status(500).json({ message: "Failed to fetch game room" });
    }
  });

  // POST /api/game-rooms/:code/join - Join a game room
  app.post("/api/game-rooms/:code/join", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;
      const { password } = req.body;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const player = await storage.joinGameRoom(room.id, userId, password);
      const updatedRoom = await storage.getGameRoom(room.id);

      res.json({ player, room: updatedRoom });
    } catch (error: any) {
      console.error("Error joining game room:", error);
      res.status(400).json({ message: error.message || "Failed to join game room" });
    }
  });

  // POST /api/game-rooms/:code/leave - Leave a game room
  app.post("/api/game-rooms/:code/leave", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      await storage.leaveGameRoom(room.id, userId);
      res.json({ message: "Left room successfully" });
    } catch (error: any) {
      console.error("Error leaving game room:", error);
      res.status(500).json({ message: error.message || "Failed to leave game room" });
    }
  });

  // POST /api/game-rooms/:code/ready - Toggle ready status
  app.post("/api/game-rooms/:code/ready", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const player = await storage.togglePlayerReady(room.id, userId);
      const updatedRoom = await storage.getGameRoom(room.id);

      res.json({ player, room: updatedRoom });
    } catch (error: any) {
      console.error("Error toggling ready status:", error);
      res.status(500).json({ message: error.message || "Failed to toggle ready status" });
    }
  });

  // POST /api/game-rooms/:code/start - Start the game (host only)
  app.post("/api/game-rooms/:code/start", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      if (room.hostId !== userId) {
        return res.status(403).json({ message: "Only the host can start the game" });
      }

      const startedRoom = await storage.startGameRoom(room.id);
      res.json(startedRoom);
    } catch (error: any) {
      console.error("Error starting game:", error);
      res.status(400).json({ message: error.message || "Failed to start game" });
    }
  });

  // POST /api/game-rooms/:code/chat - Send a chat message
  app.post("/api/game-rooms/:code/chat", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code } = req.params;
      const { content } = req.body;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: "Message content is required" });
      }

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const message = await storage.createGameChatMessage(room.id, userId, content.trim());
      const sender = await storage.getUser(userId);

      res.status(201).json({ ...message, sender });
    } catch (error: any) {
      console.error("Error sending chat message:", error);
      res.status(500).json({ message: error.message || "Failed to send message" });
    }
  });

  // GET /api/game-rooms/:code/chat - Get chat messages for a room
  app.get("/api/game-rooms/:code/chat", isAuthenticated, async (req, res) => {
    try {
      const { code } = req.params;
      const { limit } = req.query;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const messages = await storage.getGameRoomChatMessages(room.id, limit ? parseInt(limit as string) : 50);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // POST /api/game-rooms/:code/kick/:playerId - Kick a player (host only)
  app.post("/api/game-rooms/:code/kick/:playerId", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { code, playerId } = req.params;

      const room = await storage.getGameRoomByCode(code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      await storage.kickPlayerFromRoom(room.id, userId, playerId);
      const updatedRoom = await storage.getGameRoom(room.id);

      res.json({ message: "Player kicked", room: updatedRoom });
    } catch (error: any) {
      console.error("Error kicking player:", error);
      res.status(400).json({ message: error.message || "Failed to kick player" });
    }
  });

  // GET /api/game-rooms/user/my-rooms - Get user's active game rooms
  app.get("/api/game-rooms/user/my-rooms", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const rooms = await storage.getUserGameRooms(userId);
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching user game rooms:", error);
      res.status(500).json({ message: "Failed to fetch user game rooms" });
    }
  });

  // ===========================================
  // SECRET MESSAGE LINKS (Anonymous Messages)
  // ===========================================

  // Rate limiting for anonymous message submissions (by IP)
  const secretMessageRateLimit = new Map<string, { count: number; resetAt: Date }>();

  function checkSecretMessageRateLimit(ip: string): { allowed: boolean; remaining: number; resetAt: Date } {
    const now = new Date();
    const limit = secretMessageRateLimit.get(ip);
    
    if (!limit || now > limit.resetAt) {
      const resetAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour
      secretMessageRateLimit.set(ip, { count: 1, resetAt });
      return { allowed: true, remaining: 4, resetAt };
    }
    
    if (limit.count >= 5) {
      return { allowed: false, remaining: 0, resetAt: limit.resetAt };
    }
    
    limit.count++;
    return { allowed: true, remaining: 5 - limit.count, resetAt: limit.resetAt };
  }

  // POST /api/secret-links - Create new secret message link
  app.post("/api/secret-links", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const data = createSecretMessageLinkSchema.parse(req.body);
      const link = await storage.createSecretMessageLink(userId, data);
      res.status(201).json(link);
    } catch (error: any) {
      console.error("Error creating secret link:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create secret link" });
    }
  });

  // GET /api/secret-links/mine - Get user's secret message links
  app.get("/api/secret-links/mine", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const links = await storage.getUserSecretMessageLinks(userId);
      res.json(links);
    } catch (error) {
      console.error("Error fetching secret links:", error);
      res.status(500).json({ message: "Failed to fetch secret links" });
    }
  });

  // GET /api/secret-links/:code - Get link info by code (public)
  app.get("/api/secret-links/:code", async (req, res) => {
    try {
      const { code } = req.params;
      const link = await storage.getSecretMessageLinkByCode(code);
      
      if (!link) {
        return res.status(404).json({ message: "Link not found" });
      }

      if (!link.isActive) {
        return res.status(410).json({ message: "This link is no longer active" });
      }

      // Only return necessary info - no user id
      res.json({
        title: link.title,
        backgroundColor: link.backgroundColor,
        isActive: link.isActive,
      });
    } catch (error) {
      console.error("Error fetching secret link:", error);
      res.status(500).json({ message: "Failed to fetch link" });
    }
  });

  // POST /api/secret-messages/:code - Submit anonymous message (public)
  app.post("/api/secret-messages/:code", async (req, res) => {
    try {
      const { code } = req.params;
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      
      // Check rate limit
      const rateCheck = checkSecretMessageRateLimit(ip);
      if (!rateCheck.allowed) {
        return res.status(429).json({ 
          message: "Rate limit exceeded. Please try again later.",
          resetAt: rateCheck.resetAt,
        });
      }

      const link = await storage.getSecretMessageLinkByCode(code);
      if (!link) {
        return res.status(404).json({ message: "Link not found" });
      }

      if (!link.isActive) {
        return res.status(410).json({ message: "This link is no longer active" });
      }

      const data = sendSecretMessageSchema.parse(req.body);
      const message = await storage.createSecretMessage(link.id, data.content);
      
      res.status(201).json({ 
        success: true, 
        message: "Your anonymous message has been sent!",
        remaining: rateCheck.remaining,
      });
    } catch (error: any) {
      console.error("Error sending secret message:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // GET /api/secret-messages - Get messages received (authenticated)
  app.get("/api/secret-messages", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const messages = await storage.getSecretMessagesForUser(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching secret messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // GET /api/secret-messages/unread-count - Get unread count
  app.get("/api/secret-messages/unread-count", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const count = await storage.getUnreadSecretMessageCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  // PATCH /api/secret-messages/:id/read - Mark as read (authenticated)
  app.patch("/api/secret-messages/:id/read", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      
      // Verify message belongs to user through the link
      const messages = await storage.getSecretMessagesForUser(userId);
      const message = messages.find(m => m.id === id);
      
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      const updated = await storage.markSecretMessageRead(id);
      res.json(updated);
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark as read" });
    }
  });

  // DELETE /api/secret-messages/:id - Delete a message (authenticated)
  app.delete("/api/secret-messages/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      
      // Verify message belongs to user through the link
      const messages = await storage.getSecretMessagesForUser(userId);
      const message = messages.find(m => m.id === id);
      
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      await storage.deleteSecretMessage(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting message:", error);
      res.status(500).json({ message: "Failed to delete message" });
    }
  });

  // DELETE /api/secret-links/:id - Delete a link (authenticated)
  app.delete("/api/secret-links/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      
      // Verify link belongs to user
      const link = await storage.getSecretMessageLink(id);
      if (!link || link.userId !== userId) {
        return res.status(404).json({ message: "Link not found" });
      }

      await storage.deleteSecretMessageLink(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting secret link:", error);
      res.status(500).json({ message: "Failed to delete link" });
    }
  });

  // PATCH /api/secret-links/:id/toggle - Toggle link active status
  app.patch("/api/secret-links/:id/toggle", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { isActive } = req.body;
      
      // Verify link belongs to user
      const link = await storage.getSecretMessageLink(id);
      if (!link || link.userId !== userId) {
        return res.status(404).json({ message: "Link not found" });
      }

      const updated = await storage.toggleSecretMessageLink(id, isActive);
      res.json(updated);
    } catch (error) {
      console.error("Error toggling secret link:", error);
      res.status(500).json({ message: "Failed to toggle link" });
    }
  });

  // Hostels routes are now in ./routes/hostels/index.ts via registerHostelsRoutes(app)
  // Study Materials routes are now in ./routes/study-materials/index.ts via registerStudyMaterialsRoutes(app)

  // Admin test email route is now in ./routes/admin/index.ts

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
      const validatedData = createResellerSiteSchema.parse(req.body);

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
      const price = tierPrices[validatedData.tier];

      // Check wallet balance
      const wallet = await storage.getOrCreateWallet(userId);
      if (parseFloat(wallet.balance) < price) {
        return res.status(400).json({ 
          message: `Insufficient balance. You need ₦${price.toLocaleString()} for the ${validatedData.tier} plan.` 
        });
      }

      // Deduct from wallet
      await storage.updateWalletBalance(userId, price.toString(), "subtract");
      
      // Create transaction record
      await storage.createTransaction({
        walletId: wallet.id,
        type: "reseller_setup",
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
      });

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
      
      const updatedSite = await storage.updateResellerSite(site.id, validatedData);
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
      });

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

      const site = await storage.getResellerSite(userId);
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
        if (!wallet || parseFloat(wallet.balance) < 5000) {
          return res.status(400).json({ message: "Insufficient balance. API access costs ₦5,000" });
        }

        // Deduct API fee using updateWalletBalance
        await storage.updateWalletBalance(userId, "5000", "subtract");

        // Create transaction record
        await storage.createTransaction({
          walletId: wallet.id,
          type: "api_access_fee",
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
      });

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

      const site = await storage.getResellerSite(userId);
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
      });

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

      const site = await storage.getResellerSite(userId);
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
      });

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

      const site = await storage.getResellerSite(userId);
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
            .filter(w => w.status === "pending" || w.status === "processing")
            .reduce((sum, w) => sum + parseFloat(w.amount), 0),
        },
      });
    } catch (error) {
      console.error("Error fetching withdrawals:", error);
      res.status(500).json({ message: "Failed to fetch withdrawals" });
    }
  });

  // Admin reseller withdrawals routes are now in ./routes/admin/index.ts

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

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase());
      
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

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase());
      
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
      const customPricing = await storage.getResellerPricing(site.id);
      const customPriceMap = new Map(
        customPricing.map(p => [`${p.serviceType}:${p.serviceId}`, p])
      );

      // Get base data plans
      const basePlans = getAllDataPlans();
      
      // Apply reseller pricing
      const plans = basePlans.map(plan => {
        const customPrice = customPriceMap.get(`data:${plan.id}`);
        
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

      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase());
      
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
        const customPricing = await storage.getResellerPricing(site.id);
        const customPrice = customPricing.find(p => p.serviceType === "data" && p.serviceId === planId);
        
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
      });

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
      const verificationResult = await squad.verifyTransaction(transactionRef);

      if (verificationResult.transactionStatus !== "success") {
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Payment+not+completed`
        );
      }

      // Get transaction from database
      const transactions = await storage.getResellerTransactions(
        verificationResult.email?.includes("@guest.eksuplug.com") 
          ? undefined 
          : verificationResult.email
      );
      const transaction = transactions.find(t => t.reference === transactionRef);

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
        });
        return res.redirect(
          `/store/${subdomain}?status=failed&message=Service+delivery+failed`
        );
      }

      if (purchaseResult?.success) {
        // Update transaction as completed
        await storage.updateResellerTransaction(transaction.id, {
          status: "completed",
          apiResponse: purchaseResult,
        });

        return res.redirect(
          `/store/${subdomain}?status=success&ref=${transactionRef}&message=Purchase+successful`
        );
      } else {
        await storage.updateResellerTransaction(transaction.id, {
          status: "failed",
          apiResponse: purchaseResult,
        });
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
      const site = await storage.getResellerSiteBySubdomain(subdomain.toLowerCase());
      
      if (!site) {
        return res.status(404).json({ message: "Store not found" });
      }

      // Verify webhook signature if secret is set
      if (site.apiWebhookSecret && signature) {
        const isValid = squad.verifyWebhookSignature(
          JSON.stringify(payload), 
          signature, 
          site.apiWebhookSecret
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
          const transactions = await storage.getResellerTransactions(site.id);
          const transaction = transactions.find(t => t.reference === transactionRef);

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
            });
          }
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Error processing store webhook:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  return httpServer;
}
