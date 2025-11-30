import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

export function registerTransactionRoutes(app: Express): void {
  app.get("/api/vtu/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { status, network, startDate, endDate } = req.query;
      
      const filters: { status?: string; network?: string; startDate?: Date; endDate?: Date } = {};
      if (status && typeof status === "string") filters.status = status;
      if (network && typeof network === "string") filters.network = network;
      if (startDate && typeof startDate === "string") filters.startDate = new Date(startDate);
      if (endDate && typeof endDate === "string") filters.endDate = new Date(endDate);

      const transactions = await storage.getUserVtuTransactions(userId, filters);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching VTU transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get("/api/vtu/transactions/export", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { status, network, startDate, endDate, format = "json" } = req.query;
      
      const filters: { status?: string; network?: string; startDate?: Date; endDate?: Date } = {};
      if (status && typeof status === "string" && status !== "all") filters.status = status;
      if (network && typeof network === "string" && network !== "all") filters.network = network;
      if (startDate && typeof startDate === "string") filters.startDate = new Date(startDate);
      if (endDate && typeof endDate === "string") filters.endDate = new Date(endDate);

      const transactions = await storage.getUserVtuTransactions(userId, filters);
      const user = await storage.getUser(userId);

      res.json({
        success: true,
        exportData: {
          userName: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User" : "User",
          exportDate: new Date().toISOString(),
          filters: {
            status: filters.status || "all",
            network: filters.network || "all",
            startDate: filters.startDate?.toISOString() || null,
            endDate: filters.endDate?.toISOString() || null,
          },
          transactions: transactions.map((tx: any) => ({
            id: tx.id,
            date: tx.createdAt,
            type: tx.serviceType || "data",
            network: tx.network,
            phoneNumber: tx.phoneNumber,
            plan: tx.planName || tx.planId || "N/A",
            amount: tx.amount,
            status: tx.status,
            reference: tx.apiReference || tx.id,
          })),
          summary: {
            totalTransactions: transactions.length,
            totalAmount: transactions.reduce((sum: number, tx: any) => sum + parseFloat(tx.amount || 0), 0),
            successfulCount: transactions.filter((tx: any) => tx.status === "success" || tx.status === "completed").length,
            pendingCount: transactions.filter((tx: any) => tx.status === "pending").length,
            failedCount: transactions.filter((tx: any) => tx.status === "failed").length,
          },
        },
      });
    } catch (error) {
      console.error("Error exporting VTU transactions:", error);
      res.status(500).json({ message: "Failed to export transactions" });
    }
  });
}
