import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { updateUserSettingsSchema, requestAccountDeletionSchema } from "../../../shared/schema";

export function registerSettingsRoutes(app: Express) {
  // Get user's settings
  app.get("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const settings = await storage.getOrCreateUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching user settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // Update user's settings
  app.patch("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = updateUserSettingsSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const settingsData = {
        ...validationResult.data,
        latitude: validationResult.data.latitude !== undefined ? String(validationResult.data.latitude) : undefined,
        longitude: validationResult.data.longitude !== undefined ? String(validationResult.data.longitude) : undefined,
      };

      const settings = await storage.updateUserSettings(userId, settingsData);
      res.json(settings);
    } catch (error) {
      console.error("Error updating user settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // Request account deletion
  app.post("/api/settings/delete-account", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = requestAccountDeletionSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const { usernameConfirmation } = validationResult.data;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const expectedConfirmation = user.email.split("@")[0].toLowerCase();
      if (usernameConfirmation.toLowerCase() !== expectedConfirmation && 
          usernameConfirmation.toLowerCase() !== user.email.toLowerCase()) {
        return res.status(400).json({ 
          message: "Username confirmation does not match" 
        });
      }

      const settings = await storage.requestAccountDeletion(userId);
      res.json({
        success: true,
        message: "Account deletion requested. Your account will be deleted after the grace period.",
        settings,
      });
    } catch (error) {
      console.error("Error requesting account deletion:", error);
      res.status(500).json({ message: "Failed to request account deletion" });
    }
  });

  // Cancel account deletion
  app.post("/api/settings/cancel-deletion", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const settings = await storage.cancelAccountDeletion(userId);
      res.json({
        success: true,
        message: "Account deletion cancelled successfully.",
        settings,
      });
    } catch (error) {
      console.error("Error cancelling account deletion:", error);
      res.status(500).json({ message: "Failed to cancel account deletion" });
    }
  });
}
