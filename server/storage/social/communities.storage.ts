import { db } from "../../db";
import {
  communities,
  communityMembers,
  communityPosts,
  communityPostLikes,
  communityPostComments,
  users,
  type Community,
  type CommunityMember,
  type CommunityPost,
  type CommunityPostLike,
  type CommunityPostComment,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export class CommunitiesStorage {
  async createCommunity(data: { name: string; slug: string; description?: string; iconUrl?: string; coverUrl?: string; type?: "public" | "private" | "invite_only"; category?: string; rules?: string[]; ownerId: string }): Promise<Community> {
    const [community] = await db.insert(communities).values({
      name: data.name,
      slug: data.slug.toLowerCase(),
      description: data.description || null,
      iconUrl: data.iconUrl || null,
      coverUrl: data.coverUrl || null,
      type: data.type || "public",
      category: data.category || null,
      rules: data.rules || [],
      ownerId: data.ownerId,
      membersCount: 1,
    }).returning();

    await db.insert(communityMembers).values({
      communityId: community.id,
      userId: data.ownerId,
      role: "owner",
    });

    return community;
  }

  async getCommunity(id: string): Promise<(Community & { owner: User }) | undefined> {
    const result = await db
      .select()
      .from(communities)
      .innerJoin(users, eq(communities.ownerId, users.id))
      .where(eq(communities.id, id));

    if (result.length === 0) return undefined;
    return { ...result[0].communities, owner: result[0].users };
  }

  async getCommunityBySlug(slug: string): Promise<(Community & { owner: User }) | undefined> {
    const result = await db
      .select()
      .from(communities)
      .innerJoin(users, eq(communities.ownerId, users.id))
      .where(eq(communities.slug, slug.toLowerCase()));

    if (result.length === 0) return undefined;
    return { ...result[0].communities, owner: result[0].users };
  }

  async getPublicCommunities(): Promise<(Community & { owner: User })[]> {
    const result = await db
      .select()
      .from(communities)
      .innerJoin(users, eq(communities.ownerId, users.id))
      .where(and(
        eq(communities.isActive, true),
        eq(communities.type, "public")
      ))
      .orderBy(desc(communities.membersCount));

    return result.map(row => ({ ...row.communities, owner: row.users }));
  }

  async getUserJoinedCommunities(userId: string): Promise<(Community & { owner: User; membership: CommunityMember })[]> {
    const result = await db
      .select()
      .from(communities)
      .innerJoin(users, eq(communities.ownerId, users.id))
      .innerJoin(communityMembers, eq(communities.id, communityMembers.communityId))
      .where(and(
        eq(communityMembers.userId, userId),
        eq(communityMembers.isBanned, false)
      ))
      .orderBy(desc(communityMembers.joinedAt));

    return result.map(row => ({
      ...row.communities,
      owner: row.users,
      membership: row.community_members,
    }));
  }

  async updateCommunity(id: string, data: Partial<Community>): Promise<Community> {
    const [community] = await db
      .update(communities)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(communities.id, id))
      .returning();
    return community;
  }

  async deleteCommunity(id: string): Promise<void> {
    await db.delete(communities).where(eq(communities.id, id));
  }

  async joinCommunity(communityId: string, userId: string): Promise<CommunityMember> {
    const [member] = await db.insert(communityMembers).values({
      communityId,
      userId,
      role: "member",
    }).returning();

    await db.update(communities)
      .set({ membersCount: sql`${communities.membersCount} + 1` })
      .where(eq(communities.id, communityId));

    return member;
  }

  async leaveCommunity(communityId: string, userId: string): Promise<void> {
    await db.delete(communityMembers).where(and(
      eq(communityMembers.communityId, communityId),
      eq(communityMembers.userId, userId)
    ));

    await db.update(communities)
      .set({ membersCount: sql`GREATEST(${communities.membersCount} - 1, 0)` })
      .where(eq(communities.id, communityId));
  }

  async getCommunityMember(communityId: string, userId: string): Promise<CommunityMember | undefined> {
    const [member] = await db
      .select()
      .from(communityMembers)
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ));
    return member;
  }

  async getCommunityMembers(communityId: string): Promise<(CommunityMember & { user: User })[]> {
    const result = await db
      .select()
      .from(communityMembers)
      .innerJoin(users, eq(communityMembers.userId, users.id))
      .where(eq(communityMembers.communityId, communityId))
      .orderBy(communityMembers.joinedAt);

    return result.map(row => ({ ...row.community_members, user: row.users }));
  }

  async updateMemberRole(communityId: string, userId: string, role: "member" | "moderator" | "admin" | "owner"): Promise<CommunityMember> {
    const [member] = await db
      .update(communityMembers)
      .set({ role })
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ))
      .returning();
    return member;
  }

  async banMember(communityId: string, userId: string, reason: string, until?: Date): Promise<CommunityMember> {
    const [member] = await db
      .update(communityMembers)
      .set({ isBanned: true, banReason: reason, bannedUntil: until || null })
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ))
      .returning();
    return member;
  }

  async createCommunityPost(data: { communityId: string; authorId: string; title?: string; content: string; images?: string[] }): Promise<CommunityPost> {
    const [post] = await db.insert(communityPosts).values({
      communityId: data.communityId,
      authorId: data.authorId,
      title: data.title || null,
      content: data.content,
      images: data.images || [],
    }).returning();

    await db.update(communities)
      .set({ postsCount: sql`${communities.postsCount} + 1` })
      .where(eq(communities.id, data.communityId));

    return post;
  }

  async getCommunityPost(id: string): Promise<(CommunityPost & { author: User; community: Community }) | undefined> {
    const result = await db
      .select()
      .from(communityPosts)
      .innerJoin(users, eq(communityPosts.authorId, users.id))
      .innerJoin(communities, eq(communityPosts.communityId, communities.id))
      .where(eq(communityPosts.id, id));

    if (result.length === 0) return undefined;
    return { ...result[0].community_posts, author: result[0].users, community: result[0].communities };
  }

  async getCommunityPosts(communityId: string): Promise<(CommunityPost & { author: User; isLiked?: boolean })[]> {
    const result = await db
      .select()
      .from(communityPosts)
      .innerJoin(users, eq(communityPosts.authorId, users.id))
      .where(eq(communityPosts.communityId, communityId))
      .orderBy(desc(communityPosts.isPinned), desc(communityPosts.createdAt));

    return result.map(row => ({ ...row.community_posts, author: row.users }));
  }

  async updateCommunityPost(id: string, data: Partial<CommunityPost>): Promise<CommunityPost> {
    const [post] = await db
      .update(communityPosts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(communityPosts.id, id))
      .returning();
    return post;
  }

  async deleteCommunityPost(id: string): Promise<void> {
    const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
    
    if (post) {
      await db.delete(communityPosts).where(eq(communityPosts.id, id));
      await db.update(communities)
        .set({ postsCount: sql`GREATEST(${communities.postsCount} - 1, 0)` })
        .where(eq(communities.id, post.communityId));
    }
  }

  async pinCommunityPost(id: string, isPinned: boolean): Promise<CommunityPost> {
    const [post] = await db
      .update(communityPosts)
      .set({ isPinned })
      .where(eq(communityPosts.id, id))
      .returning();
    return post;
  }

  async lockPost(id: string, isLocked: boolean): Promise<CommunityPost> {
    const [post] = await db
      .update(communityPosts)
      .set({ isLocked })
      .where(eq(communityPosts.id, id))
      .returning();
    return post;
  }

  async likeCommunityPost(postId: string, userId: string): Promise<CommunityPostLike> {
    const existing = await this.hasLikedCommunityPost(postId, userId);
    if (existing) {
      throw new Error("Already liked this post");
    }

    const [like] = await db.insert(communityPostLikes).values({
      postId,
      userId,
    }).returning();

    await db.update(communityPosts)
      .set({ likesCount: sql`${communityPosts.likesCount} + 1` })
      .where(eq(communityPosts.id, postId));

    return like;
  }

  async unlikeCommunityPost(postId: string, userId: string): Promise<void> {
    await db.delete(communityPostLikes).where(and(
      eq(communityPostLikes.postId, postId),
      eq(communityPostLikes.userId, userId)
    ));

    await db.update(communityPosts)
      .set({ likesCount: sql`GREATEST(${communityPosts.likesCount} - 1, 0)` })
      .where(eq(communityPosts.id, postId));
  }

  async hasLikedCommunityPost(postId: string, userId: string): Promise<boolean> {
    const [like] = await db
      .select()
      .from(communityPostLikes)
      .where(and(
        eq(communityPostLikes.postId, postId),
        eq(communityPostLikes.userId, userId)
      ));
    return !!like;
  }

  async createCommunityPostComment(data: { postId: string; authorId: string; content: string; parentId?: string }): Promise<CommunityPostComment> {
    const [comment] = await db.insert(communityPostComments).values({
      postId: data.postId,
      authorId: data.authorId,
      content: data.content,
      parentId: data.parentId || null,
    }).returning();

    await db.update(communityPosts)
      .set({ commentsCount: sql`${communityPosts.commentsCount} + 1` })
      .where(eq(communityPosts.id, data.postId));

    return comment;
  }

  async getCommunityPostComments(postId: string): Promise<(CommunityPostComment & { author: User })[]> {
    const result = await db
      .select()
      .from(communityPostComments)
      .innerJoin(users, eq(communityPostComments.authorId, users.id))
      .where(eq(communityPostComments.postId, postId))
      .orderBy(communityPostComments.createdAt);

    return result.map(row => ({ ...row.community_post_comments, author: row.users }));
  }

  async deleteCommunityPostComment(id: string): Promise<void> {
    const [comment] = await db.select().from(communityPostComments).where(eq(communityPostComments.id, id));
    
    if (comment) {
      await db.delete(communityPostComments).where(eq(communityPostComments.id, id));
      await db.update(communityPosts)
        .set({ commentsCount: sql`GREATEST(${communityPosts.commentsCount} - 1, 0)` })
        .where(eq(communityPosts.id, comment.postId));
    }
  }
}
