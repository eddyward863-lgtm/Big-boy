import { db } from "../../db";
import {
  socialPosts,
  socialPostLikes,
  socialPostComments,
  socialPostReposts,
  socialPostReports,
  postBookmarks,
  feedEngagementScores,
  follows,
  users,
  type SocialPost,
  type SocialPostLike,
  type SocialPostComment,
  type SocialPostRepost,
  type SocialPostReport,
  type PostBookmark,
  type Follow,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export class SocialStorage {
  async getSocialPostById(postId: string): Promise<SocialPost | undefined> {
    const [post] = await db.select().from(socialPosts).where(eq(socialPosts.id, postId));
    return post;
  }

  async getSocialPosts(options?: { authorId?: string; followingOnly?: boolean; userId?: string }): Promise<(SocialPost & { author: User; isLiked?: boolean; isFollowingAuthor?: boolean; isReposted?: boolean })[]> {
    let query = db
      .select()
      .from(socialPosts)
      .leftJoin(users, eq(socialPosts.authorId, users.id))
      .where(eq(socialPosts.isVisible, true))
      .orderBy(desc(socialPosts.createdAt));

    const results = await query;
    let posts = results
      .filter(r => r.social_posts && r.users)
      .map(r => ({
        ...r.social_posts!,
        author: r.users!,
      }));

    if (options?.authorId) {
      posts = posts.filter(p => p.authorId === options.authorId);
    }

    let followingIds = new Set<string>();
    if (options?.userId) {
      const followingResult = await db
        .select({ followingId: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, options.userId));
      
      followingIds = new Set(followingResult.map(f => f.followingId));
    }

    if (options?.followingOnly && options?.userId) {
      posts = posts.filter(p => followingIds.has(p.authorId));
    }

    if (options?.userId) {
      const [likedPosts, repostedPosts] = await Promise.all([
        db.select({ postId: socialPostLikes.postId })
          .from(socialPostLikes)
          .where(eq(socialPostLikes.userId, options.userId)),
        db.select({ originalPostId: socialPostReposts.originalPostId })
          .from(socialPostReposts)
          .where(eq(socialPostReposts.reposterId, options.userId))
      ]);
      
      const likedPostIds = new Set(likedPosts.map(l => l.postId));
      const repostedPostIds = new Set(repostedPosts.map(r => r.originalPostId));
      
      return posts.map(p => ({
        ...p,
        isLiked: likedPostIds.has(p.id),
        isFollowingAuthor: followingIds.has(p.authorId),
        isReposted: repostedPostIds.has(p.id),
      }));
    }

    return posts;
  }

  async createSocialPost(post: { authorId: string; content: string; images?: string[]; videos?: string[] }): Promise<SocialPost> {
    const hashtags = this.extractHashtags(post.content);
    const mentionedUserIds = this.extractMentions(post.content);
    
    const [created] = await db
      .insert(socialPosts)
      .values({
        authorId: post.authorId,
        content: post.content,
        images: post.images || [],
        videos: post.videos || [],
        hashtags,
        mentionedUserIds,
      })
      .returning();
    return created;
  }

  private extractHashtags(content: string): string[] {
    if (!content) return [];
    const matches = content.match(/#(\w+)/g);
    if (!matches) return [];
    return Array.from(new Set(matches.map(tag => tag.slice(1).toLowerCase())));
  }

  private extractMentions(content: string): string[] {
    if (!content) return [];
    const matches = content.match(/@(\w+)/g);
    if (!matches) return [];
    return Array.from(new Set(matches.map(mention => mention.slice(1))));
  }

  async getSocialPost(id: string): Promise<(SocialPost & { author: User }) | undefined> {
    const [result] = await db
      .select()
      .from(socialPosts)
      .leftJoin(users, eq(socialPosts.authorId, users.id))
      .where(eq(socialPosts.id, id));
    
    if (!result || !result.social_posts || !result.users) return undefined;
    
    return {
      ...result.social_posts,
      author: result.users,
    };
  }

  async likeSocialPost(postId: string, userId: string): Promise<SocialPostLike> {
    const existing = await db
      .select()
      .from(socialPostLikes)
      .where(
        and(
          eq(socialPostLikes.postId, postId),
          eq(socialPostLikes.userId, userId)
        )
      );

    if (existing.length > 0) {
      return existing[0];
    }

    const [like] = await db
      .insert(socialPostLikes)
      .values({ postId, userId })
      .returning();

    await db
      .update(socialPosts)
      .set({ likesCount: sql`COALESCE(${socialPosts.likesCount}, 0) + 1` })
      .where(eq(socialPosts.id, postId));

    return like;
  }

  async unlikeSocialPost(postId: string, userId: string): Promise<void> {
    const result = await db
      .delete(socialPostLikes)
      .where(
        and(
          eq(socialPostLikes.postId, postId),
          eq(socialPostLikes.userId, userId)
        )
      )
      .returning();

    if (result.length > 0) {
      await db
        .update(socialPosts)
        .set({ likesCount: sql`GREATEST(COALESCE(${socialPosts.likesCount}, 0) - 1, 0)` })
        .where(eq(socialPosts.id, postId));
    }
  }

  async isPostLiked(postId: string, userId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(socialPostLikes)
      .where(
        and(
          eq(socialPostLikes.postId, postId),
          eq(socialPostLikes.userId, userId)
        )
      );
    return !!result;
  }

  async getPostComments(postId: string): Promise<(SocialPostComment & { author: User; replies?: (SocialPostComment & { author: User })[] })[]> {
    const results = await db
      .select()
      .from(socialPostComments)
      .leftJoin(users, eq(socialPostComments.authorId, users.id))
      .where(eq(socialPostComments.postId, postId))
      .orderBy(socialPostComments.createdAt);

    const allComments = results
      .filter(r => r.social_post_comments && r.users)
      .map(r => ({
        ...r.social_post_comments!,
        author: r.users!,
        replies: [] as (SocialPostComment & { author: User })[],
      }));

    const commentMap = new Map<string, SocialPostComment & { author: User; replies: (SocialPostComment & { author: User })[] }>();
    for (const comment of allComments) {
      commentMap.set(comment.id, comment);
    }

    const topLevelComments: (SocialPostComment & { author: User; replies: (SocialPostComment & { author: User })[] })[] = [];

    for (const comment of allComments) {
      if (comment.parentId && commentMap.has(comment.parentId)) {
        const parent = commentMap.get(comment.parentId)!;
        parent.replies.push(comment);
      } else if (!comment.parentId) {
        topLevelComments.push(comment);
      } else {
        topLevelComments.push(comment);
      }
    }

    return topLevelComments;
  }

  async createPostComment(comment: { postId: string; authorId: string; content: string; parentId?: string | null }): Promise<SocialPostComment> {
    const [created] = await db
      .insert(socialPostComments)
      .values({
        postId: comment.postId,
        authorId: comment.authorId,
        content: comment.content,
        parentId: comment.parentId || null,
      })
      .returning();

    await db
      .update(socialPosts)
      .set({ commentsCount: sql`COALESCE(${socialPosts.commentsCount}, 0) + 1` })
      .where(eq(socialPosts.id, comment.postId));

    if (comment.parentId) {
      await db
        .update(socialPostComments)
        .set({ repliesCount: sql`COALESCE(${socialPostComments.repliesCount}, 0) + 1` })
        .where(eq(socialPostComments.id, comment.parentId));
    }

    return created;
  }

  async deleteSocialPost(postId: string): Promise<void> {
    await db.delete(socialPosts).where(eq(socialPosts.id, postId));
  }

  async repostSocialPost(postId: string, userId: string, quoteContent?: string): Promise<SocialPostRepost> {
    const existing = await db
      .select()
      .from(socialPostReposts)
      .where(
        and(
          eq(socialPostReposts.originalPostId, postId),
          eq(socialPostReposts.reposterId, userId)
        )
      );

    if (existing.length > 0) {
      return existing[0];
    }

    const [repost] = await db
      .insert(socialPostReposts)
      .values({ originalPostId: postId, reposterId: userId, quoteContent })
      .returning();

    await db
      .update(socialPosts)
      .set({ repostsCount: sql`COALESCE(${socialPosts.repostsCount}, 0) + 1` })
      .where(eq(socialPosts.id, postId));

    return repost;
  }

  async unrepostSocialPost(postId: string, userId: string): Promise<void> {
    const result = await db
      .delete(socialPostReposts)
      .where(
        and(
          eq(socialPostReposts.originalPostId, postId),
          eq(socialPostReposts.reposterId, userId)
        )
      )
      .returning();

    if (result.length > 0) {
      await db
        .update(socialPosts)
        .set({ repostsCount: sql`GREATEST(COALESCE(${socialPosts.repostsCount}, 0) - 1, 0)` })
        .where(eq(socialPosts.id, postId));
    }
  }

  async isPostReposted(postId: string, userId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(socialPostReposts)
      .where(
        and(
          eq(socialPostReposts.originalPostId, postId),
          eq(socialPostReposts.reposterId, userId)
        )
      );
    return !!result;
  }

  async getPostReposts(postId: string): Promise<(SocialPostRepost & { reposter: User })[]> {
    const results = await db
      .select()
      .from(socialPostReposts)
      .leftJoin(users, eq(socialPostReposts.reposterId, users.id))
      .where(eq(socialPostReposts.originalPostId, postId))
      .orderBy(desc(socialPostReposts.createdAt));

    return results
      .filter(r => r.social_post_reposts && r.users)
      .map(r => ({
        ...r.social_post_reposts!,
        reposter: r.users!,
      }));
  }

  async bookmarkPost(userId: string, postId: string): Promise<PostBookmark> {
    const [existing] = await db
      .select()
      .from(postBookmarks)
      .where(and(eq(postBookmarks.userId, userId), eq(postBookmarks.postId, postId)));
    
    if (existing) return existing;
    
    const [bookmark] = await db.insert(postBookmarks).values({ userId, postId }).returning();
    return bookmark;
  }

  async unbookmarkPost(userId: string, postId: string): Promise<void> {
    await db
      .delete(postBookmarks)
      .where(and(eq(postBookmarks.userId, userId), eq(postBookmarks.postId, postId)));
  }

  async isPostBookmarked(userId: string, postId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(postBookmarks)
      .where(and(eq(postBookmarks.userId, userId), eq(postBookmarks.postId, postId)));
    return !!result;
  }

  async getUserBookmarks(userId: string): Promise<(PostBookmark & { post: SocialPost; author: User })[]> {
    const results = await db
      .select()
      .from(postBookmarks)
      .leftJoin(socialPosts, eq(postBookmarks.postId, socialPosts.id))
      .leftJoin(users, eq(socialPosts.authorId, users.id))
      .where(eq(postBookmarks.userId, userId))
      .orderBy(desc(postBookmarks.createdAt));

    return results
      .filter(r => r.post_bookmarks && r.social_posts && r.users)
      .map(r => ({
        ...r.post_bookmarks!,
        post: r.social_posts!,
        author: r.users!,
      }));
  }

  async getSocialPostsWithAlgorithm(options?: { userId?: string; feedType?: 'for_you' | 'following'; userLat?: number; userLng?: number; hashtag?: string }): Promise<(SocialPost & { author: User; isLiked?: boolean; isFollowingAuthor?: boolean; isReposted?: boolean; engagementScore?: string; authorDistance?: number | null })[]> {
    const feedType = options?.feedType || 'for_you';
    
    const EKSU_LAT = 7.6451;
    const EKSU_LNG = 5.2247;
    const CAMPUS_RADIUS_KM = 1.5;
    
    let query = db
      .select()
      .from(socialPosts)
      .leftJoin(users, eq(socialPosts.authorId, users.id))
      .leftJoin(feedEngagementScores, eq(socialPosts.id, feedEngagementScores.postId))
      .where(eq(socialPosts.isVisible, true));
    
    let followingIds: string[] = [];
    if (options?.userId) {
      const followingList = await db
        .select({ followingId: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, options.userId));
      followingIds = followingList.map(f => f.followingId);
    }
    
    const results = await query.orderBy(desc(socialPosts.createdAt)).limit(100);
    
    let filteredResults = results;
    if (options?.hashtag) {
      const hashtagLower = options.hashtag.toLowerCase();
      filteredResults = results.filter(r => {
        if (!r.social_posts) return false;
        if (r.social_posts.hashtags && Array.isArray(r.social_posts.hashtags)) {
          return r.social_posts.hashtags.some(tag => tag.toLowerCase() === hashtagLower);
        }
        if (r.social_posts.content) {
          const contentHashtags = r.social_posts.content.match(/#(\w+)/g);
          if (contentHashtags) {
            return contentHashtags.some(tag => tag.slice(1).toLowerCase() === hashtagLower);
          }
        }
        return false;
      });
    }

    let likedPostIds: string[] = [];
    let repostedPostIds: string[] = [];
    
    if (options?.userId) {
      const [likedResult, repostedResult] = await Promise.all([
        db.select({ postId: socialPostLikes.postId })
          .from(socialPostLikes)
          .where(eq(socialPostLikes.userId, options.userId)),
        db.select({ originalPostId: socialPostReposts.originalPostId })
          .from(socialPostReposts)
          .where(eq(socialPostReposts.reposterId, options.userId))
      ]);
      likedPostIds = likedResult.map(l => l.postId);
      repostedPostIds = repostedResult.map(r => r.originalPostId);
    }

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return R * c;
    };

    const postsWithDistance = filteredResults
      .filter(r => r.social_posts && r.users)
      .filter(r => {
        if (feedType === 'following' && options?.userId) {
          return followingIds.includes(r.social_posts!.authorId) || r.social_posts!.authorId === options.userId;
        }
        return true;
      })
      .map(r => {
        const authorLat = r.users!.latitude ? parseFloat(r.users!.latitude) : null;
        const authorLng = r.users!.longitude ? parseFloat(r.users!.longitude) : null;
        
        let authorDistance: number | null = null;
        let isOnCampus = false;
        
        if (authorLat !== null && authorLng !== null) {
          const distFromCampus = calculateDistance(authorLat, authorLng, EKSU_LAT, EKSU_LNG);
          authorDistance = distFromCampus;
          isOnCampus = distFromCampus <= CAMPUS_RADIUS_KM;
        }
        
        let distanceFromUser: number | null = null;
        if (options?.userLat && options?.userLng && authorLat !== null && authorLng !== null) {
          distanceFromUser = calculateDistance(options.userLat, options.userLng, authorLat, authorLng);
        }
        
        const engagementScore = parseFloat(r.feed_engagement_scores?.engagementScore || "0");
        const recencyScore = r.feed_engagement_scores?.recencyScore ? parseFloat(r.feed_engagement_scores.recencyScore) : 0;
        
        let rankingScore = engagementScore + recencyScore;
        
        if (isOnCampus) {
          rankingScore += 1000;
        } else if (authorDistance !== null && authorDistance <= 5) {
          rankingScore += 500;
        } else if (authorDistance !== null && authorDistance <= 15) {
          rankingScore += 200;
        } else if (authorDistance !== null && authorDistance <= 100) {
          rankingScore += 50;
        }
        
        if (distanceFromUser !== null && distanceFromUser <= 3) {
          rankingScore += 100;
        }
        
        return {
          ...r.social_posts!,
          author: r.users!,
          isLiked: likedPostIds.includes(r.social_posts!.id),
          isFollowingAuthor: followingIds.includes(r.social_posts!.authorId),
          isReposted: repostedPostIds.includes(r.social_posts!.id),
          engagementScore: r.feed_engagement_scores?.engagementScore || null,
          authorDistance,
          rankingScore,
        };
      });

    return postsWithDistance
      .sort((a, b) => (b as any).rankingScore - (a as any).rankingScore)
      .map(p => {
        const { rankingScore, ...rest } = p as any;
        return rest;
      });
  }

  async reportSocialPost(postId: string, userId: string, reason: string, description?: string): Promise<SocialPostReport> {
    const [report] = await db
      .insert(socialPostReports)
      .values({
        postId,
        reporterId: userId,
        reason,
        description,
      })
      .returning();
    
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(socialPostReports)
      .where(eq(socialPostReports.postId, postId));
    
    if (count >= 3) {
      await this.hideSocialPost(postId);
    }
    
    return report;
  }
  
  async getSocialPostReports(postId: string): Promise<SocialPostReport[]> {
    return db.select().from(socialPostReports).where(eq(socialPostReports.postId, postId)).orderBy(desc(socialPostReports.createdAt));
  }
  
  async getPostReportCount(postId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(socialPostReports).where(eq(socialPostReports.postId, postId));
    return result[0]?.count || 0;
  }
  
  async hasUserReportedPost(postId: string, userId: string): Promise<boolean> {
    const result = await db.select().from(socialPostReports).where(and(eq(socialPostReports.postId, postId), eq(socialPostReports.reporterId, userId)));
    return result.length > 0;
  }
  
  async hideSocialPost(postId: string): Promise<void> {
    await db.update(socialPosts).set({ isVisible: false }).where(eq(socialPosts.id, postId));
  }

  async followUser(followerId: string, followingId: string): Promise<Follow> {
    if (followerId === followingId) {
      throw new Error("Cannot follow yourself");
    }

    const existing = await db
      .select()
      .from(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));

    if (existing.length > 0) {
      return existing[0];
    }

    const [created] = await db
      .insert(follows)
      .values({ followerId, followingId })
      .returning();
    return created;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
  }

  async getFollowers(userId: string): Promise<(Follow & { follower: User })[]> {
    const result = await db
      .select()
      .from(follows)
      .leftJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId))
      .orderBy(desc(follows.createdAt));

    return result.map(r => ({ ...r.follows, follower: r.users! }));
  }

  async getFollowing(userId: string): Promise<(Follow & { following: User })[]> {
    const result = await db
      .select()
      .from(follows)
      .leftJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId))
      .orderBy(desc(follows.createdAt));

    return result.map(r => ({ ...r.follows, following: r.users! }));
  }

  async getFollowerCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followingId, userId));
    return result[0]?.count || 0;
  }

  async getFollowingCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followerId, userId));
    return result[0]?.count || 0;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
    return result.length > 0;
  }

  async reactToPost(postId: string, userId: string, reactionType: string): Promise<{ action: 'added' | 'updated' | 'removed' }> {
    const existing = await db
      .select()
      .from(socialPostLikes)
      .where(
        and(
          eq(socialPostLikes.postId, postId),
          eq(socialPostLikes.userId, userId)
        )
      );

    if (existing.length > 0) {
      const currentReaction = (existing[0] as any).reactionType || 'like';
      if (currentReaction === reactionType) {
        await db.delete(socialPostLikes).where(
          and(
            eq(socialPostLikes.postId, postId),
            eq(socialPostLikes.userId, userId)
          )
        );
        await db.update(socialPosts)
          .set({ likesCount: sql`GREATEST(${socialPosts.likesCount} - 1, 0)` })
          .where(eq(socialPosts.id, postId));
        return { action: 'removed' };
      } else {
        return { action: 'updated' };
      }
    } else {
      await db.insert(socialPostLikes).values({ postId, userId });
      await db.update(socialPosts)
        .set({ likesCount: sql`${socialPosts.likesCount} + 1` })
        .where(eq(socialPosts.id, postId));
      return { action: 'added' };
    }
  }

  async getPostReaction(postId: string, userId: string): Promise<string | undefined> {
    const result = await db
      .select()
      .from(socialPostLikes)
      .where(
        and(
          eq(socialPostLikes.postId, postId),
          eq(socialPostLikes.userId, userId)
        )
      );
    if (result.length > 0) {
      return 'like';
    }
    return undefined;
  }

  async createSocialPostWithPoll(post: { authorId: string; content: string; pollOptions: string[]; pollDuration: number }): Promise<SocialPost> {
    const pollId = crypto.randomUUID();
    const endsAt = new Date(Date.now() + post.pollDuration * 60 * 60 * 1000);
    
    const pollData = {
      id: pollId,
      options: post.pollOptions.map((text, index) => ({
        id: `${pollId}-${index}`,
        text,
        votes: 0,
      })),
      totalVotes: 0,
      endsAt: endsAt.toISOString(),
      userVotedOption: null,
    };

    const [created] = await db
      .insert(socialPosts)
      .values({
        authorId: post.authorId,
        content: post.content,
        images: [],
        videos: [],
      })
      .returning();
    
    return created;
  }

  async voteOnPoll(postId: string, userId: string, optionId: string): Promise<{ error?: string }> {
    return { error: 'Polls are currently stored client-side for demo purposes' };
  }

  async getNewPostsCountSince(options: { since: string; userId?: string; feedType: 'for_you' | 'following'; hashtag?: string }): Promise<number> {
    try {
      const sinceDate = new Date(options.since);
      
      if (isNaN(sinceDate.getTime())) {
        return 0;
      }

      let followingIds: string[] = [];
      if (options.feedType === 'following' && options.userId) {
        const followingList = await db
          .select({ followingId: follows.followingId })
          .from(follows)
          .where(eq(follows.followerId, options.userId));
        followingIds = followingList.map(f => f.followingId);
        
        if (followingIds.length === 0) {
          return 0;
        }
      }

      const results = await db
        .select({ id: socialPosts.id, createdAt: socialPosts.createdAt, authorId: socialPosts.authorId, hashtags: socialPosts.hashtags, content: socialPosts.content })
        .from(socialPosts)
        .where(eq(socialPosts.isVisible, true))
        .orderBy(desc(socialPosts.createdAt))
        .limit(50);

      let filteredPosts = results.filter(post => {
        if (!post.createdAt) return false;
        const postDate = new Date(post.createdAt);
        return postDate > sinceDate;
      });

      if (options.feedType === 'following' && options.userId) {
        filteredPosts = filteredPosts.filter(post => 
          followingIds.includes(post.authorId) || post.authorId === options.userId
        );
      }

      if (options.hashtag) {
        const hashtagLower = options.hashtag.toLowerCase();
        filteredPosts = filteredPosts.filter(post => {
          if (post.hashtags && Array.isArray(post.hashtags)) {
            return post.hashtags.some(tag => tag.toLowerCase() === hashtagLower);
          }
          if (post.content) {
            const contentHashtags = post.content.match(/#(\w+)/g);
            if (contentHashtags) {
              return contentHashtags.some(tag => tag.slice(1).toLowerCase() === hashtagLower);
            }
          }
          return false;
        });
      }

      return filteredPosts.length;
    } catch (error) {
      console.error("Error counting new posts:", error);
      return 0;
    }
  }
}
