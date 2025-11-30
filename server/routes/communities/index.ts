import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import {
  getUserId,
} from "../common";

export function registerCommunitiesRoutes(app: Express) {
  // =====================================================
  // COMMUNITY ROUTES
  // =====================================================

  // POST /api/communities - Create new community
  app.post("/api/communities", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { name, slug, description, iconUrl, coverUrl, type, category, rules } = req.body;

      if (!name || name.trim().length < 3) {
        return res.status(400).json({ message: "Community name must be at least 3 characters" });
      }

      if (!slug || slug.trim().length < 3) {
        return res.status(400).json({ message: "Community slug must be at least 3 characters" });
      }

      const slugRegex = /^[a-z0-9-]+$/;
      if (!slugRegex.test(slug.toLowerCase())) {
        return res.status(400).json({ message: "Slug can only contain lowercase letters, numbers, and hyphens" });
      }

      const existing = await storage.getCommunityBySlug(slug);
      if (existing) {
        return res.status(400).json({ message: "A community with this slug already exists" });
      }

      const community = await storage.createCommunity({
        name: name.trim(),
        slug: slug.toLowerCase().trim(),
        description: description?.trim() || undefined,
        iconUrl: iconUrl || undefined,
        coverUrl: coverUrl || undefined,
        type: type || "public",
        category: category || undefined,
        rules: rules || [],
        ownerId: userId,
      });

      const communityWithOwner = await storage.getCommunity(community.id);
      res.status(201).json(communityWithOwner);
    } catch (error: any) {
      console.error("Error creating community:", error);
      res.status(500).json({ message: error.message || "Failed to create community" });
    }
  });

  // GET /api/communities - List all public communities
  app.get("/api/communities", async (req, res) => {
    try {
      const communities = await storage.getPublicCommunities();
      res.json(communities);
    } catch (error) {
      console.error("Error fetching communities:", error);
      res.status(500).json({ message: "Failed to fetch communities" });
    }
  });

  // GET /api/communities/joined - Get user's joined communities
  app.get("/api/communities/joined", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const communities = await storage.getUserJoinedCommunities(userId);
      res.json(communities);
    } catch (error) {
      console.error("Error fetching joined communities:", error);
      res.status(500).json({ message: "Failed to fetch joined communities" });
    }
  });

  // GET /api/communities/:slug - Get community details by slug
  app.get("/api/communities/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const userId = getUserId(req);

      const community = await storage.getCommunityBySlug(slug);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      let membership = null;
      if (userId) {
        membership = await storage.getCommunityMember(community.id, userId);
      }

      res.json({ ...community, membership });
    } catch (error) {
      console.error("Error fetching community:", error);
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  // POST /api/communities/:id/join - Join a community
  app.post("/api/communities/:id/join", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;

      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      const existingMember = await storage.getCommunityMember(id, userId);
      if (existingMember) {
        if (existingMember.isBanned) {
          return res.status(403).json({ message: "You are banned from this community" });
        }
        return res.status(400).json({ message: "Already a member of this community" });
      }

      if (community.type === "invite_only") {
        return res.status(403).json({ message: "This community is invite-only" });
      }

      const membership = await storage.joinCommunity(id, userId);
      res.status(201).json({ message: "Successfully joined the community", membership });
    } catch (error: any) {
      console.error("Error joining community:", error);
      res.status(500).json({ message: error.message || "Failed to join community" });
    }
  });

  // POST /api/communities/:id/leave - Leave a community
  app.post("/api/communities/:id/leave", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;

      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      const membership = await storage.getCommunityMember(id, userId);
      if (!membership) {
        return res.status(400).json({ message: "Not a member of this community" });
      }

      if (membership.role === "owner") {
        return res.status(400).json({ message: "Owner cannot leave the community. Transfer ownership first." });
      }

      await storage.leaveCommunity(id, userId);
      res.json({ message: "Successfully left the community" });
    } catch (error: any) {
      console.error("Error leaving community:", error);
      res.status(500).json({ message: error.message || "Failed to leave community" });
    }
  });

  // GET /api/communities/:id/posts - Get community posts
  app.get("/api/communities/:id/posts", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);

      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      const posts = await storage.getCommunityPosts(id);

      const postsWithLikeStatus = await Promise.all(posts.map(async (post) => {
        let isLiked = false;
        if (userId) {
          isLiked = await storage.hasLikedCommunityPost(post.id, userId);
        }
        return { ...post, isLiked };
      }));

      res.json(postsWithLikeStatus);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  // POST /api/communities/:id/posts - Create post in community
  app.post("/api/communities/:id/posts", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { title, content, images } = req.body;

      if (!content || content.trim().length < 1) {
        return res.status(400).json({ message: "Post content is required" });
      }

      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      const membership = await storage.getCommunityMember(id, userId);
      if (!membership) {
        return res.status(403).json({ message: "Must be a member to post in this community" });
      }

      if (membership.isBanned) {
        return res.status(403).json({ message: "You are banned from this community" });
      }

      const post = await storage.createCommunityPost({
        communityId: id,
        authorId: userId,
        title: title?.trim() || undefined,
        content: content.trim(),
        images: images || [],
      });

      const postWithAuthor = await storage.getCommunityPost(post.id);
      res.status(201).json(postWithAuthor);
    } catch (error: any) {
      console.error("Error creating community post:", error);
      res.status(500).json({ message: error.message || "Failed to create post" });
    }
  });

  // POST /api/community-posts/:id/like - Like/unlike a community post
  app.post("/api/community-posts/:id/like", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;

      const post = await storage.getCommunityPost(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const hasLiked = await storage.hasLikedCommunityPost(id, userId);

      if (hasLiked) {
        await storage.unlikeCommunityPost(id, userId);
        const updated = await storage.getCommunityPost(id);
        return res.json({ message: "Post unliked", isLiked: false, likesCount: updated?.likesCount || 0 });
      } else {
        await storage.likeCommunityPost(id, userId);
        const updated = await storage.getCommunityPost(id);
        return res.json({ message: "Post liked", isLiked: true, likesCount: updated?.likesCount || 0 });
      }
    } catch (error: any) {
      console.error("Error liking post:", error);
      res.status(500).json({ message: error.message || "Failed to like post" });
    }
  });

  // GET /api/community-posts/:id/comments - Get comments for a post
  app.get("/api/community-posts/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;

      const post = await storage.getCommunityPost(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const comments = await storage.getCommunityPostComments(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching post comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // POST /api/community-posts/:id/comments - Comment on post
  app.post("/api/community-posts/:id/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { id } = req.params;
      const { content, parentId } = req.body;

      if (!content || content.trim().length < 1) {
        return res.status(400).json({ message: "Comment content is required" });
      }

      if (content.length > 2000) {
        return res.status(400).json({ message: "Comment must not exceed 2000 characters" });
      }

      const post = await storage.getCommunityPost(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (post.isLocked) {
        return res.status(403).json({ message: "This post is locked and cannot receive new comments" });
      }

      const membership = await storage.getCommunityMember(post.communityId, userId);
      if (!membership) {
        return res.status(403).json({ message: "Must be a member to comment" });
      }

      if (membership.isBanned) {
        return res.status(403).json({ message: "You are banned from this community" });
      }

      const comment = await storage.createCommunityPostComment({
        postId: id,
        authorId: userId,
        content: content.trim(),
        parentId: parentId || undefined,
      });

      const user = await storage.getUser(userId);
      res.status(201).json({ 
        ...comment, 
        author: user ? {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
        } : null 
      });
    } catch (error: any) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: error.message || "Failed to create comment" });
    }
  });

  // GET /api/communities/:id/members - Get community members
  app.get("/api/communities/:id/members", async (req, res) => {
    try {
      const { id } = req.params;

      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }

      const members = await storage.getCommunityMembers(id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching community members:", error);
      res.status(500).json({ message: "Failed to fetch members" });
    }
  });
}
