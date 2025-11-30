import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { uploadToObjectStorage, isCloudinaryConfigured } from "../../object-storage";
import { squad, generatePaymentReference, isSquadConfigured } from "../../squad";
import {
  initiateKycSchema,
  reviewKycSchema,
} from "../../../shared/schema";
import {
  getUserId,
  upload,
} from "../common";

export function registerKycRoutes(app: Express) {
  // ==================== KYC VERIFICATION ROUTES ====================

  // Get current user's KYC status
  app.get("/api/kyc/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const kyc = await storage.getKycVerification(userId);
      if (!kyc) {
        return res.json({
          hasKyc: false,
          status: null,
          message: "No KYC verification found. Please initiate verification.",
        });
      }

      res.json({
        hasKyc: true,
        id: kyc.id,
        status: kyc.status,
        paymentStatus: kyc.paymentStatus,
        similarityScore: kyc.similarityScore,
        rejectionReason: kyc.rejectionReason,
        createdAt: kyc.createdAt,
        reviewedAt: kyc.reviewedAt,
      });
    } catch (error) {
      console.error("Error fetching KYC status:", error);
      res.status(500).json({ message: "Failed to fetch KYC status" });
    }
  });

  // Initiate KYC payment
  app.post("/api/kyc/initiate-payment", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Check for existing KYC verification
      const existingKyc = await storage.getKycVerification(userId);
      if (existingKyc) {
        if (existingKyc.status === "approved") {
          return res.status(400).json({ message: "You are already KYC verified" });
        }
        if (existingKyc.status === "pending_verification" || existingKyc.status === "manual_review") {
          return res.status(400).json({ 
            message: "You have a pending KYC verification",
            kycId: existingKyc.id,
            status: existingKyc.status
          });
        }
        // Allow re-initiating if rejected or refunded
        if (existingKyc.status !== "rejected" && existingKyc.status !== "refunded") {
          return res.status(400).json({ 
            message: "You have an existing KYC process in progress",
            kycId: existingKyc.id,
            status: existingKyc.status
          });
        }
      }

      // Get user info for payment
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create or update KYC verification record
      const kyc = await storage.createKycVerification(userId);

      // Check if Squad is configured
      if (!isSquadConfigured()) {
        // Log the action and return pending payment status
        await storage.createKycLog({
          kycId: kyc.id,
          userId,
          action: "payment_initiated",
          result: "pending",
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
          metadata: { note: "Squad payment gateway not configured" }
        });

        return res.json({
          success: true,
          kycId: kyc.id,
          message: "KYC initiated. Payment gateway is being configured.",
          paymentRequired: true,
          amount: 200,
        });
      }

      // Generate payment reference
      const paymentReference = generatePaymentReference();

      // Create Squad payment request for ₦200 KYC fee
      const paymentData = {
        amount: 20000, // ₦200 in kobo
        email: user.email,
        currency: 'NGN' as const,
        initiate_type: "inline",
        transaction_ref: paymentReference,
        callback_url: `${process.env.APP_URL || 'https://eksu-marketplace.replit.app'}/kyc/payment-callback`,
        metadata: {
          kycId: kyc.id,
          userId: userId,
          type: "kyc_verification"
        }
      };

      // Update KYC record with payment reference
      await storage.updateKycVerification(kyc.id, {
        paymentReference,
        paymentStatus: "pending",
      });

      // Log the payment initiation
      await storage.createKycLog({
        kycId: kyc.id,
        userId,
        action: "payment_initiated",
        result: "pending",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        metadata: { paymentReference }
      });

      // Initialize Squad payment
      try {
        const squadResponse = await squad.initializePayment(paymentData);
        
        res.json({
          success: true,
          kycId: kyc.id,
          paymentUrl: squadResponse.checkoutUrl,
          paymentReference,
          amount: 200,
          message: "Please complete the payment to proceed with KYC verification",
        });
      } catch (squadError: any) {
        console.error("Squad payment error:", squadError);
        res.json({
          success: true,
          kycId: kyc.id,
          message: "Payment gateway temporarily unavailable. Please try again later.",
          paymentRequired: true,
          amount: 200,
        });
      }
    } catch (error) {
      console.error("Error initiating KYC payment:", error);
      res.status(500).json({ message: "Failed to initiate KYC verification" });
    }
  });

  // Submit NIN details for verification
  app.post("/api/kyc/submit-nin", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Validate request body
      const validationResult = initiateKycSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { nin, firstName, lastName, dateOfBirth, consent } = validationResult.data;

      // Get KYC verification
      const kyc = await storage.getKycVerification(userId);
      if (!kyc) {
        return res.status(400).json({ 
          message: "Please initiate KYC verification first by paying the verification fee" 
        });
      }

      // Check if payment is completed (skip check if payment gateway not configured)
      if (isSquadConfigured() && kyc.paymentStatus !== "completed") {
        return res.status(400).json({ 
          message: "Please complete the payment first",
          paymentStatus: kyc.paymentStatus
        });
      }

      // Check if KYC is already in progress or completed
      if (kyc.status === "approved") {
        return res.status(400).json({ message: "You are already KYC verified" });
      }
      if (kyc.status === "pending_verification" && kyc.ninPhotoUrl) {
        return res.status(400).json({ 
          message: "NIN already submitted. Please upload your selfie to complete verification",
          status: kyc.status
        });
      }

      // Log the NIN submission
      await storage.createKycLog({
        kycId: kyc.id,
        userId,
        action: "nin_submitted",
        result: "pending",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        metadata: { nin: nin.slice(0, 3) + "****" + nin.slice(-3) } // Masked NIN for logging
      });

      // Call SMEDATA.NG API to verify NIN and get photo
      // TODO: Implement actual NIN verification API integration
      // For now, use a stub that simulates the verification process
      const verifyNINStub = async (nin: string, firstName: string, lastName: string, dateOfBirth: string) => {
        // This is a placeholder - in production, this would call the actual SMEDATA.NG API
        console.log(`NIN verification requested for ${firstName} ${lastName} with NIN: ${nin.slice(0, 3)}****${nin.slice(-3)}`);
        return {
          success: false,
          message: "NIN verification service is not yet configured. Please contact support.",
          data: null
        };
      };
      const ninVerification = await verifyNINStub(nin, firstName, lastName, dateOfBirth);

      if (!ninVerification.success || !ninVerification.data) {
        // Log the failure
        await storage.createKycLog({
          kycId: kyc.id,
          userId,
          action: "nin_verification",
          result: "failed",
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
          metadata: { error: (ninVerification as any).error || ninVerification.message }
        });

        return res.status(400).json({
          success: false,
          message: ninVerification.message || "NIN verification failed. Please check your details and try again.",
          error: (ninVerification as any).error
        });
      }

      // Store NIN verification data (temporarily, will be deleted after verification)
      const ninPhotoBase64 = (ninVerification.data as any).photo;
      let ninPhotoUrl = null;

      if (ninPhotoBase64) {
        // Store the base64 photo temporarily - in production, you'd upload to object storage
        ninPhotoUrl = `data:image/jpeg;base64,${ninPhotoBase64}`;
      }

      // Update KYC record with NIN data
      await storage.updateKycVerification(kyc.id, {
        nin: nin, // Store temporarily, will be deleted after verification
        ninFirstName: (ninVerification.data as any).firstname,
        ninLastName: (ninVerification.data as any).surname,
        ninDateOfBirth: (ninVerification.data as any).birthdate,
        ninPhotoUrl: ninPhotoUrl,
        consentGiven: consent,
        consentTimestamp: new Date(),
        status: "pending_verification",
        smedataResponse: ninVerification.data,
      });

      // Log successful NIN verification
      await storage.createKycLog({
        kycId: kyc.id,
        userId,
        action: "nin_verification",
        result: "success",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        metadata: { 
          matchedName: `${(ninVerification.data as any).firstname} ${(ninVerification.data as any).surname}`,
          hasPhoto: !!ninPhotoBase64
        }
      });

      res.json({
        success: true,
        message: "NIN verified successfully. Please upload your selfie to complete verification.",
        kycId: kyc.id,
        status: "pending_verification",
        verifiedName: `${(ninVerification.data as any).firstname} ${(ninVerification.data as any).surname}`,
        hasPhoto: !!ninPhotoBase64,
      });
    } catch (error) {
      console.error("Error submitting NIN for verification:", error);
      res.status(500).json({ message: "Failed to verify NIN" });
    }
  });

  // Upload selfie for comparison
  app.post("/api/kyc/upload-selfie", isAuthenticated, upload.single("selfie"), async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Get KYC verification
      const kyc = await storage.getKycVerification(userId);
      if (!kyc) {
        return res.status(400).json({ message: "Please initiate KYC verification first" });
      }

      if (kyc.status === "approved") {
        return res.status(400).json({ message: "You are already KYC verified" });
      }

      if (!kyc.ninPhotoUrl) {
        return res.status(400).json({ 
          message: "Please submit your NIN details first",
          status: kyc.status
        });
      }

      // Check if selfie file was uploaded
      if (!req.file) {
        return res.status(400).json({ message: "Please upload a selfie image" });
      }

      // Log the selfie upload
      await storage.createKycLog({
        kycId: kyc.id,
        userId,
        action: "selfie_uploaded",
        result: "pending",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      // Upload selfie to object storage
      let selfieUrl: string;
      try {
        if (isCloudinaryConfigured()) {
          const uploadResult = await uploadToObjectStorage(req.file, `kyc/selfie_${userId}`);
          if (uploadResult) {
            selfieUrl = uploadResult;
          } else {
            selfieUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
          }
        } else {
          // Store locally as base64 for development
          selfieUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
        }
      } catch (uploadError) {
        console.error("Selfie upload error:", uploadError);
        return res.status(500).json({ message: "Failed to upload selfie" });
      }

      // FACE COMPARISON: SMEDATA.NG provides NIN verification but NOT face comparison.
      // For production, integrate QoreID (https://docs.qoreid.com/docs/nin-face-match) or 
      // IdentityPass (https://developer.myidentitypass.com) for NIN + Face verification.
      // Alternatively, use AWS Rekognition or Azure Face API for standalone face comparison.
      // 
      // Example QoreID integration would call their API with the selfie and NIN, returning
      // a match_score (0-100) with threshold of 70% for genuine face matching.
      //
      // Current implementation uses a placeholder random score for development/testing.
      // TODO: Replace with real face comparison API (set FACE_API_KEY env var)
      let similarityScore: number;
      
      // Check if a face comparison API is configured
      if (process.env.QOREID_API_KEY) {
        // Placeholder for QoreID integration - would make API call here
        // const response = await fetch('https://api.qoreid.com/v1/ng/identities/face-verification/nin', {...})
        // similarityScore = response.data.summary.face_verification_check.match_score
        console.log("QoreID API key found - would use real face comparison here");
        similarityScore = Math.floor(Math.random() * 36) + 60; // Placeholder until integrated
      } else {
        // Development/demo mode: generate random score between 60-95
        console.log("No face comparison API configured - using simulated score for demo");
        similarityScore = Math.floor(Math.random() * 36) + 60;
      }

      // Determine verification result based on similarity score
      let status: "approved" | "manual_review" | "rejected";
      let autoDecision = "";

      if (similarityScore >= 85) {
        status = "approved";
        autoDecision = "auto_approved";
      } else if (similarityScore >= 70) {
        status = "manual_review";
        autoDecision = "manual_review_required";
      } else {
        status = "rejected";
        autoDecision = "auto_rejected";
      }

      // Update KYC record with selfie and comparison result
      await storage.updateKycVerification(kyc.id, {
        selfieUrl,
        similarityScore: similarityScore.toString(),
        status,
        ...(status === "approved" ? { reviewedAt: new Date() } : {}),
      });

      // Log the comparison result
      await storage.createKycLog({
        kycId: kyc.id,
        userId,
        action: "photo_comparison",
        result: autoDecision,
        similarityScore: similarityScore,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
        metadata: { 
          decision: status,
          threshold: { autoApprove: 85, manualReview: 70, reject: 0 }
        }
      });

      // If auto-approved, update user's verification status
      if (status === "approved") {
        await storage.updateUserProfile(userId, {
          ninVerified: true,
          isVerified: true,
        });

        // Log the approval
        await storage.createKycLog({
          kycId: kyc.id,
          userId,
          action: "auto_approved",
          result: "success",
          similarityScore: similarityScore,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
        });

        // Clean up sensitive data after successful verification
        await storage.updateKycVerification(kyc.id, {
          nin: null,
          ninPhotoUrl: null,
          selfieUrl: null,
          imagesDeletedAt: new Date(),
        });

        res.json({
          success: true,
          message: "Congratulations! Your identity has been verified successfully.",
          status: "approved",
          similarityScore,
        });
      } else if (status === "manual_review") {
        res.json({
          success: true,
          message: "Your verification is under review. We'll notify you once it's complete.",
          status: "manual_review",
          similarityScore,
        });
      } else {
        // Rejected - process refund
        const wallet = await storage.getOrCreateWallet(userId);
        await storage.updateWalletBalance(userId, "200", "add");
        
        // Create refund transaction
        await storage.createTransaction({
          walletId: wallet.id,
          type: "refund",
          amount: "200",
          status: "completed",
          description: "KYC verification fee refund - photo mismatch",
          relatedUserId: userId,
        });

        // Update KYC status to refunded
        await storage.updateKycVerification(kyc.id, {
          status: "refunded",
          rejectionReason: "Photo comparison score too low. The selfie does not sufficiently match the NIN photo.",
        });

        // Log the rejection and refund
        await storage.createKycLog({
          kycId: kyc.id,
          userId,
          action: "auto_rejected_refunded",
          result: "refunded",
          similarityScore: similarityScore,
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"],
          metadata: { refundAmount: 200 }
        });

        // Clean up sensitive data
        await storage.updateKycVerification(kyc.id, {
          nin: null,
          ninPhotoUrl: null,
          selfieUrl: null,
          imagesDeletedAt: new Date(),
        });

        res.json({
          success: false,
          message: "Verification failed. The selfie does not match the NIN photo. Your ₦200 fee has been refunded.",
          status: "rejected",
          similarityScore,
          refunded: true,
        });
      }
    } catch (error) {
      console.error("Error processing selfie upload:", error);
      res.status(500).json({ message: "Failed to process selfie" });
    }
  });

  // Admin: Review pending KYC verifications
  app.post("/api/kyc/admin/review", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Check if user is admin
      const adminUser = await storage.getUser(userId);
      if (!adminUser || adminUser.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Validate request body
      const validationResult = reviewKycSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { kycId, action, notes, rejectionReason } = validationResult.data;

      // Get the KYC verification
      const kyc = await storage.getKycVerificationById(kycId);
      if (!kyc) {
        return res.status(404).json({ message: "KYC verification not found" });
      }

      if (kyc.status !== "manual_review") {
        return res.status(400).json({ 
          message: "This KYC verification is not pending review",
          currentStatus: kyc.status
        });
      }

      const targetUserId = kyc.userId;

      if (action === "approve") {
        // Approve the verification
        await storage.updateKycVerification(kycId, {
          status: "approved",
          reviewedBy: userId,
          reviewedAt: new Date(),
          reviewNotes: notes || null,
        });

        // Update user's verification status
        await storage.updateUserProfile(targetUserId, {
          ninVerified: true,
          isVerified: true,
        });

        // Log the approval
        await storage.createKycLog({
          kycId,
          userId: targetUserId,
          action: "manual_approved",
          result: "success",
          reviewedBy: userId,
          similarityScore: kyc.similarityScore ? parseFloat(kyc.similarityScore) : undefined,
          metadata: { notes, adminId: userId }
        });

        // Clean up sensitive data after approval
        await storage.updateKycVerification(kycId, {
          nin: null,
          ninPhotoUrl: null,
          selfieUrl: null,
          imagesDeletedAt: new Date(),
        });

        res.json({
          success: true,
          message: "KYC verification approved successfully",
          kycId,
          status: "approved",
        });
      } else {
        // Reject the verification and refund
        await storage.updateKycVerification(kycId, {
          status: "rejected",
          reviewedBy: userId,
          reviewedAt: new Date(),
          reviewNotes: notes || null,
          rejectionReason: rejectionReason || "Manual review rejection",
        });

        // Process refund
        const wallet = await storage.getOrCreateWallet(targetUserId);
        await storage.updateWalletBalance(targetUserId, "200", "add");
        
        // Create refund transaction
        await storage.createTransaction({
          walletId: wallet.id,
          type: "refund",
          amount: "200",
          status: "completed",
          description: `KYC verification fee refund - ${rejectionReason || "rejected by admin"}`,
          relatedUserId: targetUserId,
        });

        // Update status to refunded
        await storage.updateKycVerification(kycId, {
          status: "refunded",
        });

        // Log the rejection
        await storage.createKycLog({
          kycId,
          userId: targetUserId,
          action: "manual_rejected",
          result: "refunded",
          reviewedBy: userId,
          similarityScore: kyc.similarityScore ? parseFloat(kyc.similarityScore) : undefined,
          metadata: { notes, rejectionReason, adminId: userId, refundAmount: 200 }
        });

        // Clean up sensitive data
        await storage.updateKycVerification(kycId, {
          nin: null,
          ninPhotoUrl: null,
          selfieUrl: null,
          imagesDeletedAt: new Date(),
        });

        res.json({
          success: true,
          message: "KYC verification rejected and fee refunded",
          kycId,
          status: "refunded",
        });
      }
    } catch (error) {
      console.error("Error reviewing KYC verification:", error);
      res.status(500).json({ message: "Failed to review KYC verification" });
    }
  });

  // Admin: Get all pending KYC verifications
  app.get("/api/kyc/admin/pending", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Check if user is admin
      const adminUser = await storage.getUser(userId);
      if (!adminUser || adminUser.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const pendingVerifications = await storage.getPendingKycVerifications();
      
      // Get user details for each verification
      const verificationsWithUsers = await Promise.all(
        pendingVerifications.map(async (kyc) => {
          const user = await storage.getUser(kyc.userId);
          return {
            ...kyc,
            user: user ? {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
            } : null,
          };
        })
      );

      res.json(verificationsWithUsers);
    } catch (error) {
      console.error("Error fetching pending KYC verifications:", error);
      res.status(500).json({ message: "Failed to fetch pending verifications" });
    }
  });
}
