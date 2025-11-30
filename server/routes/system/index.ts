import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId, isAdminUser } from "../common";

export function registerSystemRoutes(app: Express) {
  // Get or create Marketplace system account
  app.get("/api/system/marketplace", async (req, res) => {
    try {
      let marketplace = await storage.getSystemAccount("marketplace");
      
      if (!marketplace) {
        marketplace = await storage.createSystemAccount({
          email: "system@eksucampusmarketplace.com",
          username: "EksuMarketplaceOfficial",
          firstName: "EKSU",
          lastName: "Marketplace",
          type: "marketplace",
          bio: "Official EKSU Campus Marketplace. Your trusted platform for campus trading, announcements, and community updates.",
          profileImageUrl: "/eksu-marketplace-avatar.png"
        });
      }
      
      const { password, ...safeUser } = marketplace;
      res.json(safeUser);
    } catch (error) {
      console.error("Error getting Marketplace account:", error);
      res.status(500).json({ message: "Failed to get Marketplace account" });
    }
  });
  
  // Post as Marketplace (Admin only)
  app.post("/api/system/marketplace/post", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      if (!(await isAdminUser(userId))) {
        return res.status(403).json({ message: "Only admins can post as Marketplace" });
      }
      
      let marketplace = await storage.getSystemAccount("marketplace");
      if (!marketplace) {
        marketplace = await storage.createSystemAccount({
          email: "system@eksucampusmarketplace.com",
          username: "EksuMarketplaceOfficial",
          firstName: "EKSU",
          lastName: "Marketplace",
          type: "marketplace",
          bio: "Official EKSU Campus Marketplace. Your trusted platform for campus trading, announcements, and community updates.",
        });
      }
      
      const { content, images, videos, replyRestriction } = req.body;
      
      const hashtags = (content.match(/#\w+/g) || []).map((h: string) => h.slice(1).toLowerCase());
      
      const mentionMatches = content.match(/@\w+/g) || [];
      const mentionedUsernames = mentionMatches.map((m: string) => m.slice(1).toLowerCase());
      const mentionedUserIds: string[] = [];
      
      for (const username of mentionedUsernames) {
        const user = await storage.getUserByUsername(username);
        if (user) mentionedUserIds.push(user.id);
      }
      
      const post = await storage.createSocialPostWithOptions({
        authorId: marketplace.id,
        content,
        images: images || [],
        videos: videos || [],
        replyRestriction: replyRestriction || 'everyone',
        mentionedUserIds,
        hashtags,
        isFromSystemAccount: true
      });
      
      res.json(post);
    } catch (error) {
      console.error("Error posting as Marketplace:", error);
      res.status(500).json({ message: "Failed to post as Marketplace" });
    }
  });
  
  // Auto-follow Marketplace on user registration (called internally)
  app.post("/api/system/marketplace/auto-follow", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      let marketplace = await storage.getSystemAccount("marketplace");
      if (!marketplace) {
        marketplace = await storage.createSystemAccount({
          email: "system@eksucampusmarketplace.com",
          username: "EksuMarketplaceOfficial", 
          firstName: "EKSU",
          lastName: "Marketplace",
          type: "marketplace",
          bio: "Official EKSU Campus Marketplace. Your trusted platform for campus trading, announcements, and community updates.",
        });
      }
      
      const isFollowing = await storage.isFollowing(userId, marketplace.id);
      if (!isFollowing) {
        await storage.followUser(userId, marketplace.id);
      }
      
      res.json({ success: true, following: true });
    } catch (error) {
      console.error("Error auto-following Marketplace:", error);
      res.status(500).json({ message: "Failed to auto-follow Marketplace" });
    }
  });
}
