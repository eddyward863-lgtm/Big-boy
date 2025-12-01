import { Router, type Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import {
  submitStudentVerificationSchema,
  submitProductAuthenticationSchema,
} from "../../../shared/schema";
import {
  getUserId,
  isSuperAdmin,
  hasSupportAccess,
} from "../common";

const router = Router();

router.post("/student", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const validationResult = submitStudentVerificationSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        message: "Invalid request data",
        errors: validationResult.error.errors,
      });
    }

    const existingVerification = await storage.getStudentVerification(userId);
    if (existingVerification?.status === "approved") {
      return res.status(400).json({
        message: "Your student verification has already been approved",
      });
    }

    const verification = await storage.submitStudentVerification(userId, validationResult.data);
    res.status(201).json(verification);
  } catch (error) {
    console.error("Error submitting student verification:", error);
    res.status(500).json({ message: "Failed to submit student verification" });
  }
});

router.get("/student", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const verification = await storage.getStudentVerification(userId);
    if (!verification) {
      return res.status(404).json({ message: "No verification request found" });
    }

    res.json(verification);
  } catch (error) {
    console.error("Error fetching student verification:", error);
    res.status(500).json({ message: "Failed to fetch student verification" });
  }
});

router.get("/admin/pending", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(userId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const pendingVerifications = await storage.getPendingStudentVerifications();
    res.json(pendingVerifications);
  } catch (error) {
    console.error("Error fetching pending verifications:", error);
    res.status(500).json({ message: "Failed to fetch pending verifications" });
  }
});

router.put("/admin/:id/approve", isAuthenticated, async (req, res) => {
  try {
    const adminId = getUserId(req);
    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(adminId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { note } = req.body;

    const verification = await storage.getStudentVerificationById(id);
    if (!verification) {
      return res.status(404).json({ message: "Verification request not found" });
    }

    if (verification.status !== "pending") {
      return res.status(400).json({ message: "Verification request has already been processed" });
    }

    const approved = await storage.approveStudentVerification(id, adminId, note);
    res.json(approved);
  } catch (error) {
    console.error("Error approving verification:", error);
    res.status(500).json({ message: "Failed to approve verification" });
  }
});

router.put("/admin/:id/reject", isAuthenticated, async (req, res) => {
  try {
    const adminId = getUserId(req);
    if (!adminId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(adminId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || typeof reason !== "string" || reason.trim().length === 0) {
      return res.status(400).json({ message: "Rejection reason is required" });
    }

    const verification = await storage.getStudentVerificationById(id);
    if (!verification) {
      return res.status(404).json({ message: "Verification request not found" });
    }

    if (verification.status !== "pending") {
      return res.status(400).json({ message: "Verification request has already been processed" });
    }

    const rejected = await storage.rejectStudentVerification(id, adminId, reason.trim());
    res.json(rejected);
  } catch (error) {
    console.error("Error rejecting verification:", error);
    res.status(500).json({ message: "Failed to reject verification" });
  }
});

router.get("/badges/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const badges = await storage.getUserBadges(userId);
    res.json(badges);
  } catch (error) {
    console.error("Error fetching user badges:", error);
    res.status(500).json({ message: "Failed to fetch user badges" });
  }
});

router.get("/badges", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const badges = await storage.getUserBadges(userId);
    res.json(badges);
  } catch (error) {
    console.error("Error fetching user badges:", error);
    res.status(500).json({ message: "Failed to fetch user badges" });
  }
});

router.post("/products/:productId/authenticate", isAuthenticated, async (req, res) => {
  try {
    const requesterId = getUserId(req);
    if (!requesterId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { productId } = req.params;

    const product = await storage.getProduct(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const validationResult = submitProductAuthenticationSchema.safeParse(req.body);
    const authData = validationResult.success ? validationResult.data : undefined;

    const existingAuth = await storage.getProductAuthentication(productId);
    if (existingAuth?.status === "verified") {
      return res.status(400).json({ message: "Product has already been verified" });
    }

    const authentication = await storage.submitProductAuthentication(productId, requesterId, authData);
    res.status(201).json(authentication);
  } catch (error) {
    console.error("Error submitting product authentication:", error);
    res.status(500).json({ message: "Failed to submit product authentication request" });
  }
});

router.get("/products/:productId/status", async (req, res) => {
  try {
    const { productId } = req.params;
    const authentication = await storage.getProductAuthentication(productId);
    
    if (!authentication) {
      return res.json({ authenticated: false, status: null });
    }

    res.json({
      authenticated: authentication.status === "verified",
      status: authentication.status,
      verifiedAt: authentication.verifiedAt,
    });
  } catch (error) {
    console.error("Error fetching product authentication status:", error);
    res.status(500).json({ message: "Failed to fetch product authentication status" });
  }
});

router.get("/admin/products/pending", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(userId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const pendingAuthentications = await storage.getPendingProductAuthentications();
    res.json(pendingAuthentications);
  } catch (error) {
    console.error("Error fetching pending product authentications:", error);
    res.status(500).json({ message: "Failed to fetch pending product authentications" });
  }
});

router.put("/admin/products/:id/verify", isAuthenticated, async (req, res) => {
  try {
    const verifierId = getUserId(req);
    if (!verifierId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(verifierId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { notes } = req.body;

    const authentication = await storage.getProductAuthenticationById(id);
    if (!authentication) {
      return res.status(404).json({ message: "Authentication request not found" });
    }

    if (authentication.status !== "pending") {
      return res.status(400).json({ message: "Authentication request has already been processed" });
    }

    const verified = await storage.updateProductAuthentication(id, "verified", verifierId, notes);
    res.json(verified);
  } catch (error) {
    console.error("Error verifying product:", error);
    res.status(500).json({ message: "Failed to verify product" });
  }
});

router.put("/admin/products/:id/reject", isAuthenticated, async (req, res) => {
  try {
    const verifierId = getUserId(req);
    if (!verifierId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasAccess = await hasSupportAccess(verifierId);
    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { notes } = req.body;

    if (!notes || typeof notes !== "string" || notes.trim().length === 0) {
      return res.status(400).json({ message: "Rejection notes are required" });
    }

    const authentication = await storage.getProductAuthenticationById(id);
    if (!authentication) {
      return res.status(404).json({ message: "Authentication request not found" });
    }

    if (authentication.status !== "pending") {
      return res.status(400).json({ message: "Authentication request has already been processed" });
    }

    const rejected = await storage.updateProductAuthentication(id, "rejected", verifierId, notes.trim());
    res.json(rejected);
  } catch (error) {
    console.error("Error rejecting product authentication:", error);
    res.status(500).json({ message: "Failed to reject product authentication" });
  }
});

router.post("/recalculate-tiers", isAuthenticated, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [sellerTier, buyerTier] = await Promise.all([
      storage.recalculateSellerTier(userId),
      storage.recalculateBuyerTier(userId),
    ]);

    res.json({
      sellerTier,
      buyerTier,
    });
  } catch (error) {
    console.error("Error recalculating tiers:", error);
    res.status(500).json({ message: "Failed to recalculate tiers" });
  }
});

export function registerVerificationRoutes(app: Express) {
  app.use("/api/verification", router);
}
