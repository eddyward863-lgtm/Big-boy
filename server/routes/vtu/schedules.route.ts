import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { createScheduledPurchaseApiSchema } from "../../../shared/schema";
import { isValidNigerianPhone } from "../../inlomax";

export function registerScheduleRoutes(app: Express): void {
  app.get("/api/vtu/scheduled-purchases", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const purchases = await storage.getScheduledPurchases(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching scheduled purchases:", error);
      res.status(500).json({ message: "Failed to fetch scheduled purchases" });
    }
  });

  app.post("/api/vtu/scheduled-purchases", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = createScheduledPurchaseApiSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors,
        });
      }

      const { serviceType, planId, network, phoneNumber, amount, frequency, dayOfWeek, dayOfMonth, timeOfDay } = validationResult.data;

      if (!isValidNigerianPhone(phoneNumber)) {
        return res.status(400).json({ message: "Invalid Nigerian phone number" });
      }

      if (serviceType === "data" && !planId) {
        return res.status(400).json({ message: "Plan ID is required for data purchases" });
      }

      if (serviceType === "airtime" && !amount) {
        return res.status(400).json({ message: "Amount is required for airtime purchases" });
      }

      if (frequency === "weekly" && (dayOfWeek === undefined || dayOfWeek < 0 || dayOfWeek > 6)) {
        return res.status(400).json({ message: "Day of week (0-6) is required for weekly frequency" });
      }
      if (frequency === "monthly" && (dayOfMonth === undefined || dayOfMonth < 1 || dayOfMonth > 28)) {
        return res.status(400).json({ message: "Day of month (1-28) is required for monthly frequency" });
      }

      const now = new Date();
      let nextRunAt = new Date();
      const [hours, minutes] = (timeOfDay || "09:00").split(":").map(Number);
      nextRunAt.setHours(hours, minutes, 0, 0);

      if (frequency === "daily") {
        if (nextRunAt <= now) {
          nextRunAt.setDate(nextRunAt.getDate() + 1);
        }
      } else if (frequency === "weekly") {
        const currentDay = now.getDay();
        let daysUntilTarget = (dayOfWeek! - currentDay + 7) % 7;
        if (daysUntilTarget === 0 && nextRunAt <= now) {
          daysUntilTarget = 7;
        }
        nextRunAt.setDate(now.getDate() + daysUntilTarget);
      } else if (frequency === "monthly") {
        nextRunAt.setDate(dayOfMonth!);
        if (nextRunAt <= now) {
          nextRunAt.setMonth(nextRunAt.getMonth() + 1);
        }
      }

      const purchase = await storage.createScheduledPurchase({
        userId,
        serviceType,
        planId: planId || null,
        network,
        phoneNumber,
        amount: amount?.toString() || null,
        frequency,
        dayOfWeek: dayOfWeek ?? null,
        dayOfMonth: dayOfMonth ?? null,
        timeOfDay: timeOfDay || "09:00",
        nextRunAt,
        status: "active",
      });

      res.status(201).json(purchase);
    } catch (error) {
      console.error("Error creating scheduled purchase:", error);
      res.status(500).json({ message: "Failed to create scheduled purchase" });
    }
  });

  app.put("/api/vtu/scheduled-purchases/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const existing = await storage.getScheduledPurchase(id);
      
      if (!existing) {
        return res.status(404).json({ message: "Scheduled purchase not found" });
      }

      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this scheduled purchase" });
      }

      const updateData: Record<string, any> = {};
      const { status, phoneNumber, timeOfDay, frequency, dayOfWeek, dayOfMonth } = req.body;

      if (status && ["active", "paused", "cancelled"].includes(status)) {
        updateData.status = status;
      }

      if (phoneNumber) {
        if (!isValidNigerianPhone(phoneNumber)) {
          return res.status(400).json({ message: "Invalid Nigerian phone number" });
        }
        updateData.phoneNumber = phoneNumber;
      }

      if (timeOfDay) {
        updateData.timeOfDay = timeOfDay;
      }

      if (frequency) {
        updateData.frequency = frequency;
        if (frequency === "weekly" && dayOfWeek !== undefined) {
          updateData.dayOfWeek = dayOfWeek;
        }
        if (frequency === "monthly" && dayOfMonth !== undefined) {
          updateData.dayOfMonth = dayOfMonth;
        }
      }

      const updated = await storage.updateScheduledPurchase(id, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating scheduled purchase:", error);
      res.status(500).json({ message: "Failed to update scheduled purchase" });
    }
  });

  app.delete("/api/vtu/scheduled-purchases/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const existing = await storage.getScheduledPurchase(id);
      
      if (!existing) {
        return res.status(404).json({ message: "Scheduled purchase not found" });
      }

      if (existing.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this scheduled purchase" });
      }

      await storage.deleteScheduledPurchase(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting scheduled purchase:", error);
      res.status(500).json({ message: "Failed to delete scheduled purchase" });
    }
  });
}
