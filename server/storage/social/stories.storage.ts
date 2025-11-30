import { db } from "../../db";
import {
  stories,
  storyViews,
  storyReactions,
  storyReplies,
  follows,
  users,
  type Story,
  type StoryView,
  type StoryReaction,
  type StoryReply,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, gt, sql } from "drizzle-orm";

export class StoriesStorage {
  async createStory(data: { authorId: string; type: "image" | "video" | "text"; mediaUrl?: string; textContent?: string; backgroundColor?: string; fontStyle?: string }): Promise<Story> {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    const [story] = await db.insert(stories).values({
      ...data,
      expiresAt,
    }).returning();
    return story;
  }

  async getStory(id: string): Promise<(Story & { author: User }) | undefined> {
    const result = await db
      .select()
      .from(stories)
      .innerJoin(users, eq(stories.authorId, users.id))
      .where(eq(stories.id, id));
    
    if (!result.length) return undefined;
    return { ...result[0].stories, author: result[0].users };
  }

  async getActiveStories(userId: string): Promise<(Story & { author: User; hasViewed: boolean })[]> {
    const now = new Date();
    
    const followedUserIds = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId));
    
    const followedIds = followedUserIds.map(f => f.followingId);
    followedIds.push(userId);
    
    if (followedIds.length === 0) {
      return [];
    }
    
    const activeStories = await db
      .select()
      .from(stories)
      .innerJoin(users, eq(stories.authorId, users.id))
      .leftJoin(storyViews, and(
        eq(storyViews.storyId, stories.id),
        eq(storyViews.viewerId, userId)
      ))
      .where(and(
        gt(stories.expiresAt, now),
        sql`${stories.authorId} IN (${sql.join(followedIds.map(id => sql`${id}`), sql`, `)})`
      ))
      .orderBy(desc(stories.createdAt));
    
    return activeStories.map(row => ({
      ...row.stories,
      author: row.users,
      hasViewed: row.story_views !== null,
    }));
  }

  async getUserActiveStories(userId: string): Promise<(Story & { author: User })[]> {
    const now = new Date();
    
    const activeStories = await db
      .select()
      .from(stories)
      .innerJoin(users, eq(stories.authorId, users.id))
      .where(and(
        eq(stories.authorId, userId),
        gt(stories.expiresAt, now)
      ))
      .orderBy(desc(stories.createdAt));
    
    return activeStories.map(row => ({
      ...row.stories,
      author: row.users,
    }));
  }

  async deleteStory(id: string): Promise<void> {
    await db.delete(stories).where(eq(stories.id, id));
  }

  async viewStory(storyId: string, viewerId: string): Promise<StoryView> {
    const existing = await db
      .select()
      .from(storyViews)
      .where(and(
        eq(storyViews.storyId, storyId),
        eq(storyViews.viewerId, viewerId)
      ));
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const [view] = await db.insert(storyViews).values({
      storyId,
      viewerId,
    }).returning();
    
    await this.incrementStoryViews(storyId);
    
    return view;
  }

  async hasViewedStory(storyId: string, viewerId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(storyViews)
      .where(and(
        eq(storyViews.storyId, storyId),
        eq(storyViews.viewerId, viewerId)
      ));
    return result.length > 0;
  }

  async getStoryViews(storyId: string): Promise<(StoryView & { viewer: User })[]> {
    const views = await db
      .select()
      .from(storyViews)
      .innerJoin(users, eq(storyViews.viewerId, users.id))
      .where(eq(storyViews.storyId, storyId))
      .orderBy(desc(storyViews.viewedAt));
    
    return views.map(row => ({
      ...row.story_views,
      viewer: row.users,
    }));
  }

  async reactToStory(storyId: string, reactorId: string, reaction: string): Promise<StoryReaction> {
    const existing = await db
      .select()
      .from(storyReactions)
      .where(and(
        eq(storyReactions.storyId, storyId),
        eq(storyReactions.reactorId, reactorId)
      ));
    
    if (existing.length > 0) {
      const [updated] = await db
        .update(storyReactions)
        .set({ reaction })
        .where(eq(storyReactions.id, existing[0].id))
        .returning();
      return updated;
    }
    
    const [reactionRecord] = await db.insert(storyReactions).values({
      storyId,
      reactorId,
      reaction,
    }).returning();
    
    await this.incrementStoryLikes(storyId);
    
    return reactionRecord;
  }

  async getStoryReactions(storyId: string): Promise<(StoryReaction & { reactor: User })[]> {
    const reactions = await db
      .select()
      .from(storyReactions)
      .innerJoin(users, eq(storyReactions.reactorId, users.id))
      .where(eq(storyReactions.storyId, storyId))
      .orderBy(desc(storyReactions.createdAt));
    
    return reactions.map(row => ({
      ...row.story_reactions,
      reactor: row.users,
    }));
  }

  async replyToStory(storyId: string, senderId: string, content: string): Promise<StoryReply> {
    const [reply] = await db.insert(storyReplies).values({
      storyId,
      senderId,
      content,
    }).returning();
    return reply;
  }

  async getStoryReplies(storyId: string): Promise<(StoryReply & { sender: User })[]> {
    const replies = await db
      .select()
      .from(storyReplies)
      .innerJoin(users, eq(storyReplies.senderId, users.id))
      .where(eq(storyReplies.storyId, storyId))
      .orderBy(desc(storyReplies.createdAt));
    
    return replies.map(row => ({
      ...row.story_replies,
      sender: row.users,
    }));
  }

  async getUsersWithActiveStories(currentUserId: string): Promise<{ user: User; storyCount: number; hasUnviewed: boolean; latestStoryAt: Date }[]> {
    const now = new Date();
    
    const followedUserIds = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, currentUserId));
    
    const followedIds = followedUserIds.map(f => f.followingId);
    followedIds.push(currentUserId);
    
    if (followedIds.length === 0) {
      return [];
    }
    
    const usersWithStories = await db
      .select({
        user: users,
        storyCount: sql<number>`count(distinct ${stories.id})::int`,
        unviewedCount: sql<number>`count(distinct case when ${storyViews.id} is null then ${stories.id} end)::int`,
        latestStoryAt: sql<Date>`max(${stories.createdAt})`,
      })
      .from(users)
      .innerJoin(stories, and(
        eq(stories.authorId, users.id),
        gt(stories.expiresAt, now)
      ))
      .leftJoin(storyViews, and(
        eq(storyViews.storyId, stories.id),
        eq(storyViews.viewerId, currentUserId)
      ))
      .where(sql`${users.id} IN (${sql.join(followedIds.map(id => sql`${id}`), sql`, `)})`)
      .groupBy(users.id)
      .orderBy(sql`max(${stories.createdAt}) desc`);
    
    return usersWithStories.map(row => ({
      user: row.user,
      storyCount: row.storyCount,
      hasUnviewed: row.unviewedCount > 0,
      latestStoryAt: row.latestStoryAt,
    }));
  }

  async incrementStoryViews(storyId: string): Promise<void> {
    await db
      .update(stories)
      .set({ viewsCount: sql`${stories.viewsCount} + 1` })
      .where(eq(stories.id, storyId));
  }

  async incrementStoryLikes(storyId: string): Promise<void> {
    await db
      .update(stories)
      .set({ likesCount: sql`${stories.likesCount} + 1` })
      .where(eq(stories.id, storyId));
  }

  async decrementStoryLikes(storyId: string): Promise<void> {
    await db
      .update(stories)
      .set({ likesCount: sql`GREATEST(${stories.likesCount} - 1, 0)` })
      .where(eq(stories.id, storyId));
  }
}
