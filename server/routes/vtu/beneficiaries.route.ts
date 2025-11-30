import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";
import { createBeneficiarySchema } from "../../../shared/schema";

export function registerBeneficiaryRoutes(app: Express): void {
  app.get("/api/vtu/beneficiaries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const beneficiaries = await storage.getUserBeneficiaries(userId);
      res.json(beneficiaries);
    } catch (error) {
      console.error("Error fetching beneficiaries:", error);
      res.status(500).json({ message: "Failed to fetch beneficiaries" });
    }
  });

  app.post("/api/vtu/beneficiaries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validationResult = createBeneficiarySchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors
        });
      }

      const beneficiary = await storage.createBeneficiary({
        userId,
        ...validationResult.data,
      });
      res.json(beneficiary);
    } catch (error) {
      console.error("Error creating beneficiary:", error);
      res.status(500).json({ message: "Failed to create beneficiary" });
    }
  });

  app.put("/api/vtu/beneficiaries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const beneficiary = await storage.getBeneficiary(id);
      
      if (!beneficiary) {
        return res.status(404).json({ message: "Beneficiary not found" });
      }
      
      if (beneficiary.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this beneficiary" });
      }

      const updated = await storage.updateBeneficiary(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating beneficiary:", error);
      res.status(500).json({ message: "Failed to update beneficiary" });
    }
  });

  app.delete("/api/vtu/beneficiaries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const beneficiary = await storage.getBeneficiary(id);
      
      if (!beneficiary) {
        return res.status(404).json({ message: "Beneficiary not found" });
      }
      
      if (beneficiary.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this beneficiary" });
      }

      await storage.deleteBeneficiary(id);
      res.json({ success: true, message: "Beneficiary deleted" });
    } catch (error) {
      console.error("Error deleting beneficiary:", error);
      res.status(500).json({ message: "Failed to delete beneficiary" });
    }
  });
}
