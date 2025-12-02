import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { uploadToObjectStorage, uploadVideoToStorage } from "../../object-storage";
import { sendNewPostFromFollowingEmail } from "../../email-service";
import {
  getUserId,
  isAdminUser,
  uploadMedia,
  requireEmailVerified,
  createAndBroadcastNotification,
} from "../common";

export function registerSocialRoutes(app: Express) {
  // ==================== SOCIAL POSTS ROUTES ("The Plug") ====================

  // Get all social posts (with optional following filter)
  app.get("/api/social-posts", async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const followingOnly = req.query.following === "true";
      const authorId = req.query.authorId as string | undefined;

      const posts = await storage.getSocialPosts({
        authorId,
        followingOnly,
        userId: userId || undefined,
      });

      res.json(posts);
    } catch (error) {
      console.error("Error fetching social posts:", error);
      res.status(500).json({ message: "Failed to fetch social posts" });
    }
  });

  // Create a new social post (supports images and videos)
  app.post("/api/social-posts", isAuthenticated, requireEmailVerified, uploadMedia.array("media", 10), async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { content, replyRestriction } = req.body;
      const hasMedia = req.files && Array.isArray(req.files) && req.files.length > 0;
      const hasContent = content && content.trim().length > 0;
      
      if (!hasContent && !hasMedia) {
        return res.status(400).json({ message: "Please add some text or media to your post" });
      }

      const images: string[] = [];
      const videos: string[] = [];
      
      if (req.files && Array.isArray(req.files)) {
        const prefix = `posts/${userId}/`;
        
        for (const file of req.files as Express.Multer.File[]) {
          let mediaUrl: string | null = null;
          
          if (file.mimetype.startsWith('video/')) {
            mediaUrl = await uploadVideoToStorage(file, prefix);
            if (mediaUrl) {
              videos.push(mediaUrl);
            }
          } else {
            mediaUrl = await uploadToObjectStorage(file, prefix);
            if (mediaUrl) {
              images.push(mediaUrl);
            }
          }
          
          if (!mediaUrl) {
            console.error("Failed to upload media file:", file.originalname);
          }
        }
      }

      const validRestrictions = ["everyone", "verified", "followers", "mentioned"];
      const post = await storage.createSocialPostWithOptions({
        authorId: userId,
        content: hasContent ? content.trim() : "",
        images,
        videos,
        replyRestriction: validRestrictions.includes(replyRestriction) ? replyRestriction : "everyone",
      });

      const fullPost = await storage.getSocialPost(post.id);
      
      (async () => {
        try {
          const author = await storage.getUser(userId);
          if (!author) return;
          
          const authorName = author.firstName && author.lastName 
            ? `${author.firstName} ${author.lastName}` 
            : author.username || author.email.split('@')[0];
          
          const authorUsername = author.username || author.email.split('@')[0];
          const postPreview = hasContent ? content.trim() : "[Media post]";
          
          const followers = await storage.getFollowers(userId);
          
          const followersToEmail = followers.slice(0, 50);
          
          for (const follow of followers) {
            await createAndBroadcastNotification({
              userId: follow.follower.id,
              type: "new_post",
              title: "New Post",
              message: `${authorName} shared a new post`,
              link: `/the-plug?post=${post.id}`,
              relatedUserId: userId,
            });
          }
          
          for (const follow of followersToEmail) {
            try {
              await sendNewPostFromFollowingEmail(
                follow.follower.email,
                authorName,
                authorUsername,
                postPreview,
                post.id
              );
            } catch (emailError: any) {
              console.error(`Error sending new post email to ${follow.follower.email}:`, emailError.message);
            }
          }
          
          console.log(`Notified ${followers.length} followers about new post from ${author.email}`);
        } catch (notifyError: any) {
          console.error("Error notifying followers about new post:", notifyError.message);
        }
      })();
      
      res.status(201).json(fullPost);
    } catch (error) {
      console.error("Error creating social post:", error);
      res.status(500).json({ message: "Failed to create social post" });
    }
  });

  // Toggle like on a post
  app.post("/api/social-posts/:id/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;

      const isLiked = await storage.isPostLiked(postId, userId);

      if (isLiked) {
        await storage.unlikeSocialPost(postId, userId);
        res.json({ liked: false });
      } else {
        await storage.likeSocialPost(postId, userId);
        res.json({ liked: true });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  // Get comments for a post
  app.get("/api/social-posts/:id/comments", async (req, res) => {
    try {
      const postId = req.params.id;
      const comments = await storage.getPostComments(postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Add a comment to a post (supports replies via parentId)
  app.post("/api/social-posts/:id/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const { content, parentId } = req.body;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: "Comment content is required" });
      }

      const comment = await storage.createPostComment({
        postId,
        authorId: userId,
        content: content.trim(),
        parentId: parentId || null,
      });

      const comments = await storage.getPostComments(postId);
      
      const findComment = (comments: any[], id: string): any => {
        for (const c of comments) {
          if (c.id === id) return c;
          if (c.replies && c.replies.length > 0) {
            const found = findComment(c.replies, id);
            if (found) return found;
          }
        }
        return null;
      };
      
      const fullComment = findComment(comments, comment.id);
      
      res.status(201).json(fullComment || comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Delete a social post (owner only)
  app.delete("/api/social-posts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const post = await storage.getSocialPost(postId);

      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (post.authorId !== userId && !(await isAdminUser(userId))) {
        return res.status(403).json({ message: "You can only delete your own posts" });
      }

      await storage.deleteSocialPost(postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Repost a social post (toggle)
  app.post("/api/social-posts/:id/repost", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const { quoteContent } = req.body;

      const isReposted = await storage.isPostReposted(postId, userId);
      
      if (isReposted) {
        await storage.unrepostSocialPost(postId, userId);
        res.json({ success: true, action: "unreposted" });
      } else {
        const repost = await storage.repostSocialPost(postId, userId, quoteContent);
        res.json({ success: true, action: "reposted", repost });
      }
    } catch (error) {
      console.error("Error toggling repost:", error);
      res.status(500).json({ message: "Failed to toggle repost" });
    }
  });

  // Get reposts for a post
  app.get("/api/social-posts/:id/reposts", async (req, res) => {
    try {
      const postId = req.params.id;
      const reposts = await storage.getPostReposts(postId);
      res.json(reposts);
    } catch (error) {
      console.error("Error fetching reposts:", error);
      res.status(500).json({ message: "Failed to fetch reposts" });
    }
  });

  // Report a social post
  app.post("/api/social-posts/:id/report", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const { reason, description } = req.body;

      if (!reason) {
        return res.status(400).json({ message: "Report reason is required" });
      }

      const validReasons = ["spam", "harassment", "hate_speech", "violence", "inappropriate", "misinformation", "other"];
      if (!validReasons.includes(reason)) {
        return res.status(400).json({ message: "Invalid report reason" });
      }

      const post = await storage.getSocialPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      if (post.authorId === userId) {
        return res.status(400).json({ message: "You cannot report your own post" });
      }

      const hasReported = await storage.hasUserReportedPost(postId, userId);
      if (hasReported) {
        return res.status(400).json({ message: "You have already reported this post" });
      }

      await storage.createSocialPostReport(postId, userId, reason, description);
      res.json({ message: "Report submitted successfully" });
    } catch (error) {
      console.error("Error reporting post:", error);
      res.status(500).json({ message: "Failed to submit report" });
    }
  });

  // Bookmark a post
  app.post("/api/social-posts/:id/bookmark", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const postId = req.params.id;
      const isBookmarked = await storage.isPostBookmarked(userId, postId);
      
      if (isBookmarked) {
        await storage.unbookmarkPost(userId, postId);
        res.json({ success: true, action: "unbookmarked" });
      } else {
        await storage.bookmarkPost(userId, postId);
        res.json({ success: true, action: "bookmarked" });
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      res.status(500).json({ message: "Failed to toggle bookmark" });
    }
  });

  // Track post view (unique: 1 view per user per 24 hours)
  app.post("/api/social-posts/:id/view", async (req: any, res) => {
    try {
      const postId = req.params.id;
      const userId = getUserId(req);
      
      if (userId) {
        const isNewView = await storage.recordUniquePostView(postId, userId);
        res.json({ success: true, isNewView });
      } else {
        const sessionId = req.session?.id || req.ip;
        if (sessionId) {
          const viewerKey = `anon_${sessionId}`;
          const isNewView = await storage.recordUniquePostView(postId, viewerKey);
          res.json({ success: true, isNewView });
        } else {
          await storage.incrementPostViews(postId);
          await storage.updatePostEngagementScore(postId);
          res.json({ success: true, isNewView: true });
        }
      }
    } catch (error) {
      console.error("Error tracking view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });
  
  // Track post share
  app.post("/api/social-posts/:id/share", async (req: any, res) => {
    try {
      const postId = req.params.id;
      await storage.incrementPostShares(postId);
      await storage.updatePostEngagementScore(postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking share:", error);
      res.status(500).json({ message: "Failed to track share" });
    }
  });

  // Pin a post
  app.post("/api/social-posts/:id/pin", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const postId = req.params.id;
      const post = await storage.getSocialPostById(postId);
      
      if (!post || post.authorId !== userId) {
        return res.status(403).json({ message: "You can only pin your own posts" });
      }
      
      await storage.pinSocialPost(postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error pinning post:", error);
      res.status(500).json({ message: "Failed to pin post" });
    }
  });
  
  // Unpin a post
  app.delete("/api/social-posts/:id/pin", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const postId = req.params.id;
      const post = await storage.getSocialPostById(postId);
      
      if (!post || post.authorId !== userId) {
        return res.status(403).json({ message: "You can only unpin your own posts" });
      }
      
      await storage.unpinSocialPost(postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unpinning post:", error);
      res.status(500).json({ message: "Failed to unpin post" });
    }
  });

  // Get user's bookmarks
  app.get("/api/users/me/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const bookmarks = await storage.getUserBookmarks(userId);
      res.json(bookmarks);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });

  // Get count of new posts since a timestamp (for "View X new posts" bar)
  app.get("/api/feed/new-count", async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const since = req.query.since as string;
      const feedType = req.query.type as string;
      const hashtag = req.query.hashtag as string | undefined;
      
      if (!since) {
        return res.status(400).json({ message: "since parameter is required" });
      }
      
      const count = await storage.getNewPostsCountSince({
        since,
        userId: userId || undefined,
        feedType: feedType === 'following' ? 'following' : 'for_you',
        hashtag: hashtag || undefined,
      });
      
      res.json({ count });
    } catch (error) {
      console.error("Error fetching new posts count:", error);
      res.status(500).json({ message: "Failed to fetch new posts count", count: 0 });
    }
  });

  // Get enhanced feed with algorithm
  app.get("/api/feed", async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const feedTypeParam = req.query.type as string;
      const userLat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
      const userLng = req.query.lng ? parseFloat(req.query.lng as string) : undefined;
      const hashtag = req.query.hashtag as string | undefined;
      
      if (feedTypeParam === 'bookmarks') {
        if (!userId) {
          return res.status(401).json({ message: "Login to view saved posts" });
        }
        const bookmarkedPostData = await storage.getUserBookmarks(userId);
        
        const followingList = await storage.getFollowing(userId);
        const followingIds = new Set(followingList.map((f: any) => f.followingId || f.following?.id));
        
        const postsWithBookmarks = await Promise.all(bookmarkedPostData.map(async (item) => {
          const [isLiked, isReposted] = await Promise.all([
            storage.isPostLiked(item.post.id, userId),
            storage.isPostReposted(item.post.id, userId)
          ]);
          
          return {
            ...item.post,
            author: item.author,
            isBookmarked: true,
            isLiked,
            isFollowingAuthor: followingIds.has(item.post.authorId),
            isReposted,
            engagementScore: "0",
          };
        }));
        return res.json(postsWithBookmarks);
      }
      
      const feedType = feedTypeParam === 'following' ? 'following' : 'for_you';
      
      const posts = await storage.getSocialPostsWithAlgorithm({
        userId: userId || undefined,
        feedType: feedType as 'for_you' | 'following',
        userLat: userLat && !isNaN(userLat) ? userLat : undefined,
        userLng: userLng && !isNaN(userLng) ? userLng : undefined,
        hashtag: hashtag || undefined
      });
      
      if (userId) {
        const postsWithBookmarks = await Promise.all(posts.map(async (post) => ({
          ...post,
          isBookmarked: await storage.isPostBookmarked(userId, post.id)
        })));
        res.json(postsWithBookmarks);
      } else {
        res.json(posts.map(p => ({ ...p, isBookmarked: false })));
      }
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ message: "Failed to fetch feed" });
    }
  });

  // Get user's pinned posts
  app.get("/api/users/:id/pinned-posts", async (req, res) => {
    try {
      const userId = req.params.id;
      const pinnedPosts = await storage.getUserPinnedPosts(userId);
      res.json(pinnedPosts);
    } catch (error) {
      console.error("Error fetching pinned posts:", error);
      res.status(500).json({ message: "Failed to fetch pinned posts" });
    }
  });

  // React to a post with different reaction types
  app.post("/api/social-posts/:id/react", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const { reactionType } = req.body;

      const validReactionTypes = ["like", "love", "laugh", "sad", "angry"];
      if (!reactionType || !validReactionTypes.includes(reactionType)) {
        return res.status(400).json({ message: "Invalid reaction type" });
      }

      const result = await storage.reactToPost(postId, userId, reactionType);
      res.json({ success: true, reaction: reactionType, action: result.action });
    } catch (error) {
      console.error("Error reacting to post:", error);
      res.status(500).json({ message: "Failed to react to post" });
    }
  });

  // Vote on a poll
  app.post("/api/social-posts/:id/vote", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const postId = req.params.id;
      const { optionId } = req.body;

      if (!optionId) {
        return res.status(400).json({ message: "Option ID is required" });
      }

      const result = await storage.voteOnPoll(postId, userId, optionId);
      if (result.error) {
        return res.status(400).json({ message: result.error });
      }
      
      res.json({ success: true, votedOption: optionId });
    } catch (error) {
      console.error("Error voting on poll:", error);
      res.status(500).json({ message: "Failed to vote on poll" });
    }
  });

  // Create a post with poll
  app.post("/api/social-posts/with-poll", isAuthenticated, requireEmailVerified, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { content, pollOptions, pollDuration } = req.body;

      if (!content || !pollOptions || !Array.isArray(pollOptions) || pollOptions.length < 2) {
        return res.status(400).json({ message: "Content and at least 2 poll options are required" });
      }

      if (pollOptions.length > 4) {
        return res.status(400).json({ message: "Maximum 4 poll options allowed" });
      }

      const post = await storage.createSocialPostWithPoll({
        authorId: userId,
        content: content.trim(),
        pollOptions,
        pollDuration: pollDuration || 24,
      });

      const fullPost = await storage.getSocialPost(post.id);
      res.status(201).json(fullPost);
    } catch (error) {
      console.error("Error creating post with poll:", error);
      res.status(500).json({ message: "Failed to create post with poll" });
    }
  });

  // Get trending topics/hashtags
  app.get("/api/social/trending-topics", async (req, res) => {
    try {
      const posts = await storage.getSocialPosts({});
      
      const hashtagCounts: Record<string, number> = {};
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      for (const post of posts) {
        if (!post.content) continue;
        
        const hashtags = post.content.match(/#(\w+)/g);
        if (hashtags && post.createdAt) {
          const postDate = new Date(post.createdAt);
          const weight = postDate > oneDayAgo ? 2 : 1;
          
          for (const tag of hashtags) {
            const cleanTag = tag.slice(1);
            hashtagCounts[cleanTag] = (hashtagCounts[cleanTag] || 0) + weight;
          }
        }
      }
      
      const topics = Object.entries(hashtagCounts)
        .map(([hashtag, count]) => ({
          id: hashtag.toLowerCase(),
          hashtag,
          postCount: count * 10 + Math.floor(Math.random() * 50),
          isHot: count >= 3,
          category: getCategoryForHashtag(hashtag),
        }))
        .sort((a, b) => b.postCount - a.postCount)
        .slice(0, 10);
      
      if (topics.length === 0) {
        const defaultTopics = [
          { id: "1", hashtag: "EKSUGist", postCount: 1247, isHot: true, category: "Campus" },
          { id: "2", hashtag: "ExamPrep", postCount: 892, isHot: true, category: "Academic" },
          { id: "3", hashtag: "CampusLife", postCount: 743, isHot: false, category: "Campus" },
          { id: "4", hashtag: "StudyGroup", postCount: 521, isHot: false, category: "Academic" },
          { id: "5", hashtag: "HostelVibes", postCount: 489, isHot: false, category: "Campus" },
          { id: "6", hashtag: "EKSU2024", postCount: 412, isHot: true, category: "Campus" },
        ];
        return res.json(defaultTopics);
      }
      
      res.json(topics);
    } catch (error) {
      console.error("Error fetching trending topics:", error);
      res.status(500).json({ message: "Failed to fetch trending topics" });
    }
  });
}

function getCategoryForHashtag(hashtag: string): string {
  const lowered = hashtag.toLowerCase();
  
  if (["exam", "study", "lecture", "class", "assignment", "project", "quiz", "test"].some(k => lowered.includes(k))) {
    return "Academic";
  }
  if (["campus", "eksu", "hostel", "cafe", "library", "school"].some(k => lowered.includes(k))) {
    return "Campus";
  }
  if (["market", "sell", "buy", "deal", "price", "shop"].some(k => lowered.includes(k))) {
    return "Marketplace";
  }
  if (["sports", "game", "football", "basketball", "match"].some(k => lowered.includes(k))) {
    return "Sports";
  }
  if (["event", "party", "concert", "show", "festival"].some(k => lowered.includes(k))) {
    return "Events";
  }
  
  return "General";
}
