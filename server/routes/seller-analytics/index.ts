import { Router, type Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

const router = Router();

router.get("/seller/stats", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user || (user.role !== "seller" && user.role !== "both" && user.role !== "admin")) {
      return res.status(403).json({ message: "Not authorized as seller" });
    }

    const products = await storage.getSellerProducts(userId);
    const orders = await storage.getSellerOrders(userId);
    const reviews = await storage.getSellerReviews(userId);
    const wallet = await storage.getOrCreateWallet(userId);

    const totalListings = products.length;
    const activeListings = products.filter((p) => p.isAvailable && !p.isSold).length;
    const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalInquiries = products.reduce((sum, p) => sum + (p.inquiries || 0), 0);

    const completedOrders = orders.filter((o) => 
      o.status === "completed" || o.status === "delivered" || o.status === "buyer_confirmed"
    );
    const totalSales = completedOrders.length;
    const totalRevenue = completedOrders.reduce(
      (sum, o) => sum + parseFloat(o.sellerEarnings || "0"),
      0
    );

    const ratings = reviews.filter((r) => r.rating).map((r) => r.rating);
    const averageRating = ratings.length > 0 
      ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length 
      : 0;
    const totalReviews = ratings.length;

    const pendingOrders = orders.filter((o) => 
      o.status === "pending" || o.status === "paid" || o.status === "seller_confirmed" || o.status === "preparing"
    ).length;

    res.json({
      totalListings,
      activeListings,
      totalViews,
      totalInquiries,
      totalSales,
      totalRevenue,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews,
      pendingOrders,
      walletBalance: parseFloat(wallet.balance),
      escrowBalance: parseFloat(wallet.escrowBalance || "0"),
    });
  } catch (error) {
    console.error("Error fetching seller stats:", error);
    res.status(500).json({ message: "Failed to fetch seller stats" });
  }
});

router.get("/seller/sales", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { period = "7" } = req.query;
    const days = parseInt(period as string) || 7;

    const user = await storage.getUser(userId);
    if (!user || (user.role !== "seller" && user.role !== "both" && user.role !== "admin")) {
      return res.status(403).json({ message: "Not authorized as seller" });
    }

    const orders = await storage.getSellerOrders(userId);
    
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const salesData: { date: string; sales: number; revenue: number }[] = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      
      const dayOrders = orders.filter((o) => {
        const orderDate = new Date(o.createdAt!).toISOString().split("T")[0];
        const isCompleted = o.status === "completed" || o.status === "delivered" || o.status === "buyer_confirmed";
        return orderDate === dateStr && isCompleted;
      });

      salesData.push({
        date: dateStr,
        sales: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + parseFloat(o.sellerEarnings || "0"), 0),
      });
    }

    res.json(salesData);
  } catch (error) {
    console.error("Error fetching sales data:", error);
    res.status(500).json({ message: "Failed to fetch sales data" });
  }
});

router.get("/seller/top-products", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user || (user.role !== "seller" && user.role !== "both" && user.role !== "admin")) {
      return res.status(403).json({ message: "Not authorized as seller" });
    }

    const products = await storage.getSellerProductsWithAnalytics(userId);
    const orders = await storage.getSellerOrders(userId);

    const productSalesMap = new Map<string, number>();
    orders.forEach((order) => {
      if (order.status === "completed" || order.status === "delivered" || order.status === "buyer_confirmed") {
        const current = productSalesMap.get(order.productId) || 0;
        productSalesMap.set(order.productId, current + 1);
      }
    });

    const productsWithStats = products.map((product) => ({
      ...product,
      salesCount: productSalesMap.get(product.id) || 0,
      score: (product.views || 0) + (product.inquiryCount || 0) * 2 + (productSalesMap.get(product.id) || 0) * 10,
    }));

    const topProducts = productsWithStats
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json(topProducts);
  } catch (error) {
    console.error("Error fetching top products:", error);
    res.status(500).json({ message: "Failed to fetch top products" });
  }
});

router.get("/seller/recent-inquiries", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user || (user.role !== "seller" && user.role !== "both" && user.role !== "admin")) {
      return res.status(403).json({ message: "Not authorized as seller" });
    }

    const inquiries = await storage.getSellerProductInquiries(userId, 10);
    res.json(inquiries);
  } catch (error) {
    console.error("Error fetching recent inquiries:", error);
    res.status(500).json({ message: "Failed to fetch recent inquiries" });
  }
});

router.get("/seller/recent-orders", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user || (user.role !== "seller" && user.role !== "both" && user.role !== "admin")) {
      return res.status(403).json({ message: "Not authorized as seller" });
    }

    const orders = await storage.getSellerOrders(userId);
    const recentOrders = orders.slice(0, 5);

    const ordersWithDetails = await Promise.all(
      recentOrders.map(async (order) => {
        const product = await storage.getProduct(order.productId);
        const buyer = await storage.getUser(order.buyerId);
        return {
          ...order,
          product: product ? { id: product.id, title: product.title, images: product.images } : null,
          buyer: buyer ? { 
            id: buyer.id, 
            firstName: buyer.firstName, 
            lastName: buyer.lastName,
            profileImageUrl: buyer.profileImageUrl 
          } : null,
        };
      })
    );

    res.json(ordersWithDetails);
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    res.status(500).json({ message: "Failed to fetch recent orders" });
  }
});

export function registerSellerAnalyticsRoutes(app: Express) {
  app.use("/api", router);
}
