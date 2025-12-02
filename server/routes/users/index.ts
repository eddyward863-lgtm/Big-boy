import { Router, type Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { uploadToObjectStorage } from "../../object-storage";
import { sendNewFollowerEmail } from "../../email-service";
import { roleUpdateSchema, vacationModeSchema } from "../../../shared/schema";
import {
  getUserId,
  upload,
  createAndBroadcastNotification,
  getOnlineUserIds,
  isSystemAccount,
} from "../common";

const router = Router();

router.get("/users/online-status", async (req, res) => {
  try {
    const onlineUserIds = getOnlineUserIds();
    res.json({ onlineUserIds });
  } catch (error) {
    console.error("Error fetching online status:", error);
    res.status(500).json({ message: "Failed to fetch online status" });
  }
});

router.get("/users/blocked", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const blockedUsers = await storage.getBlockedUsers(userId);
    res.json(blockedUsers);
  } catch (error) {
    console.error("Error fetching blocked users:", error);
    res.status(500).json({ message: "Failed to fetch blocked users" });
  }
});

router.get("/users/muted", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const mutedUsers = await storage.getMutedUsers(userId);
    res.json(mutedUsers);
  } catch (error) {
    console.error("Error fetching muted users:", error);
    res.status(500).json({ message: "Failed to fetch muted users" });
  }
});

router.get("/users/search", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const query = (req.query.q as string) || (req.query.query as string) || "";
    if (query.length < 2) {
      return res.json([]);
    }

    const users = await storage.searchUsers(query, 10);
    const filteredUsers = users.filter((u: { id: string }) => u.id !== userId);
    res.json(filteredUsers);
  } catch (error) {
    console.error("Error searching users:", error);
    res.status(500).json({ message: "Failed to search users" });
  }
});

router.get("/users/username/:username", async (req, res) => {
  try {
    const username = req.params.username;
    const user = await storage.getUserByUsername(username);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error("Error fetching user by username:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

router.get("/users/:id", async (req: any, res) => {
  try {
    const targetUserId = req.params.id;
    const user = await storage.getUser(targetUserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const viewerId = getUserId(req);
    if (viewerId && viewerId !== targetUserId) {
      const isBlockedByTarget = await storage.isUserBlocked(targetUserId, viewerId);
      
      if (isBlockedByTarget) {
        return res.json({
          id: user.id,
          firstName: "Blocked User",
          lastName: "",
          profileImageUrl: null,
          isBlocked: true,
          blockedByUser: true,
        });
      }
    }
    
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

router.put("/users/:id", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || userId !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (req.body.username && req.body.username !== user.username) {
      const USERNAME_CHANGE_COOLDOWN_DAYS = 30;
      const lastUsernameChangeAt = user.lastUsernameChangeAt;
      
      if (lastUsernameChangeAt) {
        const daysSinceLastChange = Math.floor(
          (Date.now() - new Date(lastUsernameChangeAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceLastChange < USERNAME_CHANGE_COOLDOWN_DAYS) {
          const daysRemaining = USERNAME_CHANGE_COOLDOWN_DAYS - daysSinceLastChange;
          return res.status(400).json({
            message: `You can change your username again in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}.`,
            daysRemaining,
            lastUsernameChangeAt,
            cooldownDays: USERNAME_CHANGE_COOLDOWN_DAYS
          });
        }
      }
      
      req.body.lastUsernameChangeAt = new Date();
      req.body.usernameChangeCount = (user.usernameChangeCount || 0) + 1;
    }

    const updated = await storage.updateUserProfile(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
});

router.post("/upload", isAuthenticated, upload.single("image"), async (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const userId = getUserId(req);
    const prefix = userId ? `profiles/${userId}/` : "uploads/";
    
    const imageUrl = await uploadToObjectStorage(req.file, prefix);
    
    if (!imageUrl) {
      return res.status(500).json({ message: "Failed to upload image to storage" });
    }

    res.json({ url: imageUrl });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ message: "Failed to upload image" });
  }
});

router.put("/users/:id/profile-image", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || userId !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { profileImageUrl } = req.body;
    if (!profileImageUrl) {
      return res.status(400).json({ message: "Profile image URL is required" });
    }

    const updated = await storage.updateUserProfile(req.params.id, { profileImageUrl });
    const { password: _, ...safeUser } = updated;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating profile image:", error);
    res.status(500).json({ message: "Failed to update profile image" });
  }
});

router.put("/users/:id/cover-image", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || userId !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { coverImageUrl } = req.body;
    if (!coverImageUrl) {
      return res.status(400).json({ message: "Cover image URL is required" });
    }

    const updated = await storage.updateUserProfile(req.params.id, { coverImageUrl });
    const { password: _, ...safeUser } = updated;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating cover image:", error);
    res.status(500).json({ message: "Failed to update cover image" });
  }
});

router.put("/users/:id/role", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || userId !== req.params.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const validationResult = roleUpdateSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: "Invalid role",
        errors: validationResult.error.flatten().fieldErrors
      });
    }

    const { role } = validationResult.data;
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const MAX_ROLE_CHANGES = 3;
    const roleChangeCount = user.roleChangeCount || 0;
    
    if (roleChangeCount >= MAX_ROLE_CHANGES) {
      return res.status(400).json({ 
        message: `You have reached the maximum number of role changes (${MAX_ROLE_CHANGES}). Please contact support if you need to change your role.`,
        roleChangeCount,
        maxRoleChanges: MAX_ROLE_CHANGES
      });
    }

    const updated = await storage.updateUserProfile(req.params.id, { 
      role,
      roleChangeCount: roleChangeCount + 1,
      lastRoleChangeAt: new Date()
    });
    const { password: _, ...safeUser } = updated;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating user role:", error);
    res.status(500).json({ message: "Failed to update role" });
  }
});

router.post("/users/verify-account", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { phoneNumber, location, ninNumber } = req.body;

    if (!phoneNumber && !location && !ninNumber) {
      return res.status(400).json({ 
        message: "Please provide at least one verification field (phone number, location, or NIN)" 
      });
    }

    const updateData: Record<string, any> = {
      isVerified: true,
    };

    const existingUser = await storage.getUser(userId);
    const existingBadges = existingUser?.verificationBadges || [];
    const newBadges = [...existingBadges];

    if (phoneNumber && phoneNumber.trim()) {
      updateData.phoneNumber = phoneNumber.trim();
      if (!newBadges.includes("phone")) {
        newBadges.push("phone");
      }
    }

    if (location && location.trim()) {
      updateData.location = location.trim();
      if (!newBadges.includes("location")) {
        newBadges.push("location");
      }
    }

    if (ninNumber && ninNumber.trim()) {
      const crypto = await import("crypto");
      const ninHash = crypto.createHash("sha256").update(ninNumber.trim()).digest("hex");
      updateData.ninHash = ninHash;
      updateData.ninVerified = true;
      updateData.ninVerificationDate = new Date();
      if (!newBadges.includes("nin")) {
        newBadges.push("nin");
      }
    }

    updateData.verificationBadges = newBadges;

    const updated = await storage.updateUserProfile(userId, updateData);
    const { password: _, ...safeUser } = updated;
    
    console.log(`User ${userId} verified with badges: ${newBadges.join(", ")}`);
    res.json(safeUser);
  } catch (error: any) {
    console.error("Error verifying user account:", error);
    res.status(500).json({ message: error.message || "Failed to verify account" });
  }
});

router.post("/users/:id/follow", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetUserId = req.params.id;
    
    if (isSystemAccount(targetUserId) && !isSystemAccount(userId)) {
      return res.status(403).json({ 
        message: "You cannot follow the official Campus Hub account. You are already following it!" 
      });
    }
    
    const follow = await storage.followUser(userId, targetUserId);
    
    const follower = await storage.getUser(userId);
    const followedUser = await storage.getUser(targetUserId);
    
    if (follower && followedUser && targetUserId !== userId) {
      const followerName = follower.firstName && follower.lastName 
        ? `${follower.firstName} ${follower.lastName}` 
        : follower.email;
      
      await createAndBroadcastNotification({
        userId: targetUserId,
        type: "follow",
        title: "New Follower",
        message: `${followerName} started following you`,
        link: `/profile/${userId}`,
        relatedUserId: userId,
      });
      
      try {
        await sendNewFollowerEmail(
          followedUser.email,
          followerName,
          follower.username || follower.email.split('@')[0]
        );
        console.log(`New follower email sent to ${followedUser.email}`);
      } catch (emailError: any) {
        console.error("Error sending new follower email:", emailError.message);
      }
    }
    
    res.json(follow);
  } catch (error: any) {
    console.error("Error following user:", error);
    res.status(400).json({ message: error.message || "Failed to follow user" });
  }
});

router.delete("/users/:id/follow", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await storage.unfollowUser(userId, req.params.id);
    res.json({ message: "Unfollowed successfully" });
  } catch (error) {
    console.error("Error unfollowing user:", error);
    res.status(500).json({ message: "Failed to unfollow user" });
  }
});

router.get("/users/:id/followers", async (req: any, res) => {
  try {
    const currentUserId = getUserId(req);
    const targetUserId = req.params.id;
    const isOwnProfile = currentUserId === targetUserId;
    
    // Check privacy settings for non-owners
    if (!isOwnProfile) {
      const targetUserSettings = await storage.getOrCreateUserSettings(targetUserId);
      if (targetUserSettings.privateFollowList) {
        return res.json({ 
          isPrivate: true, 
          message: "This user has made their followers list private" 
        });
      }
    }
    
    const followersData = await storage.getFollowers(targetUserId);
    const users = followersData.map(f => f.follower).filter(Boolean);
    res.json(users);
  } catch (error) {
    console.error("Error fetching followers:", error);
    res.status(500).json({ message: "Failed to fetch followers" });
  }
});

router.get("/users/:id/following", async (req: any, res) => {
  try {
    const currentUserId = getUserId(req);
    const targetUserId = req.params.id;
    const isOwnProfile = currentUserId === targetUserId;
    
    // Check privacy settings for non-owners
    if (!isOwnProfile) {
      const targetUserSettings = await storage.getOrCreateUserSettings(targetUserId);
      if (targetUserSettings.privateFollowList) {
        return res.json({ 
          isPrivate: true, 
          message: "This user has made their following list private" 
        });
      }
    }
    
    const followingData = await storage.getFollowing(targetUserId);
    const users = followingData.map(f => f.following).filter(Boolean);
    res.json(users);
  } catch (error) {
    console.error("Error fetching following:", error);
    res.status(500).json({ message: "Failed to fetch following" });
  }
});

router.get("/users/:id/follow-stats", async (req: any, res) => {
  try {
    const userId = getUserId(req);
    const targetUserId = req.params.id;
    const isOwnProfile = userId === targetUserId;
    
    const [followerCount, followingCount, isFollowing, profileStats, targetUserSettings] = await Promise.all([
      storage.getFollowerCount(targetUserId),
      storage.getFollowingCount(targetUserId),
      userId ? storage.isFollowing(userId, targetUserId) : Promise.resolve(false),
      storage.getProfileStats(targetUserId),
      storage.getOrCreateUserSettings(targetUserId),
    ]);

    // Prepare response with privacy filtering for non-owners
    const response: any = {
      followerCount,
      followingCount,
      isFollowing,
      likesReceivedCount: profileStats.likesReceivedCount,
      profileViewsCount: profileStats.profileViewsCount,
    };
    
    // Include privacy settings so the client can handle display logic
    if (!isOwnProfile) {
      response.privacySettings = {
        hideProfileViews: targetUserSettings.hideProfileViews || false,
        hideFollowersCount: targetUserSettings.hideFollowersCount || false,
        hideLikesCount: targetUserSettings.hideLikesCount || false,
        privateFollowList: targetUserSettings.privateFollowList || false,
      };
    }
    
    // For own profile, always include full stats
    response.isOwnProfile = isOwnProfile;

    res.json(response);
  } catch (error) {
    console.error("Error fetching follow stats:", error);
    res.status(500).json({ message: "Failed to fetch follow stats" });
  }
});

router.get("/users/:id/profile-view", async (req: any, res) => {
  try {
    const viewerId = getUserId(req);
    const targetUserId = req.params.id;
    
    if (viewerId === targetUserId) {
      return res.json({ success: false, message: "Cannot count own profile views" });
    }
    
    const targetUser = await storage.getUser(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const newCount = await storage.incrementProfileViews(targetUserId);
    res.json({ success: true, profileViewsCount: newCount });
  } catch (error) {
    console.error("Error incrementing profile views:", error);
    res.status(500).json({ message: "Failed to record profile view" });
  }
});

router.post("/users/:id/block", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetUserId = req.params.id;
    
    if (userId === targetUserId) {
      return res.status(400).json({ message: "You cannot block yourself" });
    }

    await storage.blockUser(userId, targetUserId);
    
    try {
      await storage.unfollowUser(userId, targetUserId);
      await storage.unfollowUser(targetUserId, userId);
    } catch (e) {
    }

    res.json({ message: "User blocked successfully" });
  } catch (error: any) {
    console.error("Error blocking user:", error);
    res.status(400).json({ message: error.message || "Failed to block user" });
  }
});

router.delete("/users/:id/block", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await storage.unblockUser(userId, req.params.id);
    res.json({ message: "User unblocked successfully" });
  } catch (error: any) {
    console.error("Error unblocking user:", error);
    res.status(400).json({ message: error.message || "Failed to unblock user" });
  }
});

router.post("/users/:id/mute", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetId = req.params.id;
    if (targetId === userId) {
      return res.status(400).json({ message: "You cannot mute yourself" });
    }

    const targetUser = await storage.getUser(targetId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const mute = await storage.muteUser(userId, targetId);
    res.json({ success: true, mute });
  } catch (error) {
    console.error("Error muting user:", error);
    res.status(500).json({ message: "Failed to mute user" });
  }
});

router.delete("/users/:id/mute", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetId = req.params.id;
    await storage.unmuteUser(userId, targetId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error unmuting user:", error);
    res.status(500).json({ message: "Failed to unmute user" });
  }
});

router.post("/users/:id/report", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetUserId = req.params.id;
    const { reason, description } = req.body;

    if (userId === targetUserId) {
      return res.status(400).json({ message: "You cannot report yourself" });
    }

    if (!reason) {
      return res.status(400).json({ message: "Report reason is required" });
    }

    await storage.reportUser(userId, targetUserId, reason, description || "");
    res.json({ message: "Report submitted successfully" });
  } catch (error: any) {
    console.error("Error reporting user:", error);
    res.status(400).json({ message: error.message || "Failed to submit report" });
  }
});

router.get("/users/:id/relationship", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetId = req.params.id;
    const relationship = await storage.getUserRelationship(userId, targetId);
    res.json(relationship);
  } catch (error) {
    console.error("Error fetching user relationship:", error);
    res.status(500).json({ message: "Failed to fetch user relationship" });
  }
});

router.get("/blocked-users", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const blockedUsersWithRelation = await storage.getBlockedUsers(userId);
    
    const blockedUsers = blockedUsersWithRelation.map(block => ({
      id: block.blockedUser.id,
      firstName: block.blockedUser.firstName,
      lastName: block.blockedUser.lastName,
      profileImageUrl: block.blockedUser.profileImageUrl,
      email: block.blockedUser.email,
    }));
    
    res.json(blockedUsers);
  } catch (error: any) {
    console.error("Error getting blocked users:", error);
    res.status(500).json({ message: "Failed to get blocked users" });
  }
});

router.patch("/users/me/username", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { username } = req.body;

    if (!username || typeof username !== "string") {
      return res.status(400).json({ message: "Username is required" });
    }

    const trimmedUsername = username.trim().toLowerCase();

    if (trimmedUsername.length < 3) {
      return res.status(400).json({ message: "Username must be at least 3 characters" });
    }

    if (trimmedUsername.length > 20) {
      return res.status(400).json({ message: "Username must be at most 20 characters" });
    }

    if (!/^[a-z0-9_]+$/.test(trimmedUsername)) {
      return res.status(400).json({ message: "Username can only contain lowercase letters, numbers, and underscores" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.username === trimmedUsername) {
      return res.status(400).json({ message: "This is already your current username" });
    }

    const existingUser = await storage.getUserByUsername(trimmedUsername);
    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({ message: "Username is already taken" });
    }

    const USERNAME_CHANGE_COOLDOWN_DAYS = 30;
    const lastUsernameChangeAt = user.lastUsernameChangeAt;

    if (lastUsernameChangeAt) {
      const daysSinceLastChange = Math.floor(
        (Date.now() - new Date(lastUsernameChangeAt).getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceLastChange < USERNAME_CHANGE_COOLDOWN_DAYS) {
        const daysRemaining = USERNAME_CHANGE_COOLDOWN_DAYS - daysSinceLastChange;
        return res.status(400).json({
          message: `You can change your username again in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}.`,
          daysRemaining,
          lastUsernameChangeAt,
          cooldownDays: USERNAME_CHANGE_COOLDOWN_DAYS
        });
      }
    }

    const updated = await storage.updateUserProfile(userId, {
      username: trimmedUsername,
      lastUsernameChangeAt: new Date(),
      usernameChangeCount: (user.usernameChangeCount || 0) + 1
    });

    const { password: _, ...safeUser } = updated;
    res.json(safeUser);
  } catch (error: any) {
    console.error("Error updating username:", error);
    if (error.code === '23505') {
      return res.status(400).json({ message: "Username is already taken" });
    }
    res.status(500).json({ message: "Failed to update username" });
  }
});

router.patch("/users/me/location", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const { latitude, longitude, locationName } = req.body;
    
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }
    
    const user = await storage.updateUserLocation(userId, lat.toString(), lng.toString(), locationName);
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating location:", error);
    res.status(500).json({ message: "Failed to update location" });
  }
});

router.put("/users/me/location", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const { latitude, longitude, locationName } = req.body;
    
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }
    
    const user = await storage.updateUserLocation(userId, lat.toString(), lng.toString(), locationName);
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating location:", error);
    res.status(500).json({ message: "Failed to update location" });
  }
});

router.patch("/users/me/location-privacy", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const { privacy } = req.body;
    
    if (!privacy || !['exact', 'area', 'hidden'].includes(privacy)) {
      return res.status(400).json({ message: "Privacy must be 'exact', 'area', or 'hidden'" });
    }
    
    const user = await storage.updateUserLocationPrivacy(userId, privacy);
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating location privacy:", error);
    res.status(500).json({ message: "Failed to update location privacy" });
  }
});

router.get("/users/:id/location", async (req: any, res) => {
  try {
    const targetUserId = req.params.id;
    const location = await storage.getUserLocation(targetUserId);
    
    if (!location) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const privacy = (location.locationPrivacy as 'exact' | 'area' | 'hidden') || 'hidden';
    
    if (privacy === 'hidden') {
      return res.json({
        latitude: null,
        longitude: null,
        locationName: null,
        canShowDistance: false,
        privacy: 'hidden',
      });
    }
    
    if (privacy === 'area') {
      return res.json({
        latitude: null,
        longitude: null,
        locationName: location.location,
        canShowDistance: false,
        privacy: 'area',
      });
    }
    
    res.json({
      latitude: location.latitude,
      longitude: location.longitude,
      locationName: location.location,
      lastLocationUpdate: location.lastLocationUpdate,
      canShowDistance: true,
      privacy: 'exact',
    });
  } catch (error) {
    console.error("Error fetching user location:", error);
    res.status(500).json({ message: "Failed to fetch user location" });
  }
});

router.patch("/users/me/username", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const { username } = req.body;
    if (!username || username.length < 3 || username.length > 20) {
      return res.status(400).json({ message: "Username must be 3-20 characters" });
    }
    
    const currentUser = await storage.getUser(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (username.toLowerCase() === currentUser.username?.toLowerCase()) {
      return res.json({ ...currentUser, password: undefined });
    }
    
    const USERNAME_CHANGE_COOLDOWN_DAYS = 30;
    const lastUsernameChangeAt = currentUser.lastUsernameChangeAt;
    
    if (lastUsernameChangeAt) {
      const daysSinceLastChange = Math.floor(
        (Date.now() - new Date(lastUsernameChangeAt).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceLastChange < USERNAME_CHANGE_COOLDOWN_DAYS) {
        const daysRemaining = USERNAME_CHANGE_COOLDOWN_DAYS - daysSinceLastChange;
        return res.status(400).json({
          message: `You can change your username again in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}.`,
          daysRemaining,
          lastUsernameChangeAt,
          cooldownDays: USERNAME_CHANGE_COOLDOWN_DAYS
        });
      }
    }
    
    const existing = await storage.getUserByUsername(username);
    if (existing && existing.id !== userId) {
      return res.status(409).json({ message: "Username already taken" });
    }
    
    const updatedUser = await storage.updateUserProfile(userId, {
      username: username.toLowerCase(),
      lastUsernameChangeAt: new Date(),
      usernameChangeCount: (currentUser.usernameChangeCount || 0) + 1
    });
    
    const { password, ...safeUser } = updatedUser;
    res.json(safeUser);
  } catch (error) {
    console.error("Error updating username:", error);
    res.status(500).json({ message: "Failed to update username" });
  }
});

router.get("/users/:id/badges", async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const badges: { type: string; label: string; description: string }[] = [];
    
    if (user.role === 'admin') {
      badges.push({
        type: 'admin',
        label: 'Admin',
        description: 'Platform administrator'
      });
    }
    
    if (user.ninVerified || user.isVerified) {
      badges.push({
        type: 'verified',
        label: 'Verified User',
        description: 'Identity has been verified'
      });
    }
    
    const kycVerifications = await storage.getUserKycVerifications(userId);
    const hasStudentIdVerification = kycVerifications.some(
      (kyc: any) => kyc.documentType === 'student_id' && kyc.status === 'approved'
    );
    
    if (hasStudentIdVerification) {
      badges.push({
        type: 'verified_student',
        label: 'Verified Student',
        description: 'Student status has been verified'
      });
    }
    
    const totalSales = user.totalSales || 0;
    if (totalSales >= 100) {
      badges.push({
        type: 'top_seller',
        label: 'Top Seller',
        description: '100+ successful sales on the marketplace'
      });
    } else if (totalSales >= 50) {
      badges.push({
        type: 'trusted_seller',
        label: 'Trusted Seller',
        description: '50+ successful sales on the marketplace'
      });
    }
    
    if (user.isTrustedSeller) {
      if (!badges.some(b => b.type === 'trusted_seller' || b.type === 'top_seller')) {
        badges.push({
          type: 'trusted_seller',
          label: 'Trusted Seller',
          description: 'Recognized for excellent service'
        });
      }
    }
    
    res.json({
      userId,
      badges,
      stats: {
        totalSales: user.totalSales || 0,
        trustScore: user.trustScore || '5.0',
        totalRatings: user.totalRatings || 0,
      }
    });
  } catch (error) {
    console.error("Error fetching user badges:", error);
    res.status(500).json({ message: "Failed to fetch user badges" });
  }
});

router.put("/users/me/vacation-mode", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const validationResult = vacationModeSchema.safeParse(req.body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten();
      return res.status(400).json({ 
        message: "Validation failed",
        errors: errors.fieldErrors
      });
    }
    
    const { enabled, endDate, message } = validationResult.data;
    
    const updateData: any = {
      vacationMode: enabled,
      vacationMessage: message || null,
      vacationEndDate: endDate ? new Date(endDate) : null,
    };
    
    const updatedUser = await storage.updateUserProfile(userId, updateData);
    
    if (enabled) {
      await storage.hideAllUserProducts(userId);
    } else {
      await storage.showAllUserProducts(userId);
    }
    
    const { password, ...safeUser } = updatedUser;
    res.json({
      message: enabled ? "Vacation mode enabled" : "Vacation mode disabled",
      user: safeUser
    });
  } catch (error) {
    console.error("Error updating vacation mode:", error);
    res.status(500).json({ message: "Failed to update vacation mode" });
  }
});

router.get("/users/me/vacation-mode", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({
      enabled: user.vacationMode || false,
      endDate: user.vacationEndDate?.toISOString() || null,
      message: user.vacationMessage || null,
    });
  } catch (error) {
    console.error("Error fetching vacation mode:", error);
    res.status(500).json({ message: "Failed to fetch vacation mode" });
  }
});

export function registerUsersRoutes(app: Express) {
  app.use("/api", router);
}
