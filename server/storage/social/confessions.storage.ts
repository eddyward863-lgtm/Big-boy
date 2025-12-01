import { db } from "../../db";
import {
  confessions,
  confessionVotes,
  confessionComments,
  confessionViews,
  confessionReports,
  confessionMeToos,
  confessionUserReactions,
  users,
  type Confession,
  type ConfessionVote,
  type ConfessionComment,
  type ConfessionMeToo,
  type ConfessionUserReaction,
  type ConfessionReactions,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, gt, sql, max } from "drizzle-orm";

export class ConfessionsStorage {
  async getNextConfessionNumber(): Promise<number> {
    const result = await db
      .select({ maxNum: max(confessions.confessionNumber) })
      .from(confessions);
    return (result[0]?.maxNum || 0) + 1;
  }

  async createConfession(data: { authorId?: string; content: string; category?: string; isAnonymous?: boolean; mood?: string; hasContentWarning?: boolean }): Promise<Confession> {
    const confessionNumber = await this.getNextConfessionNumber();
    const [confession] = await db.insert(confessions).values({
      authorId: data.authorId || null,
      content: data.content,
      category: data.category || "general",
      mood: data.mood || null,
      hasContentWarning: data.hasContentWarning ?? false,
      isAnonymous: data.isAnonymous ?? true,
      status: "approved",
      confessionNumber,
    }).returning();
    return confession;
  }

  async getConfession(id: string): Promise<(Confession & { author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null }) | undefined> {
    const result = await db
      .select()
      .from(confessions)
      .leftJoin(users, eq(confessions.authorId, users.id))
      .where(eq(confessions.id, id));
    
    if (result.length === 0) return undefined;
    
    const confession = result[0].confessions;
    const author = result[0].users;
    
    if (confession.isAnonymous || !author) {
      return { ...confession, author: null };
    }
    
    return {
      ...confession,
      author: {
        id: author.id,
        firstName: author.firstName,
        lastName: author.lastName,
        profileImageUrl: author.profileImageUrl,
      },
    };
  }

  async getConfessions(options?: { category?: string; status?: string; page?: number; limit?: number }): Promise<{ confessions: Confession[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const offset = (page - 1) * limit;
    
    let conditions = [];
    
    if (options?.category && options.category !== 'all') {
      conditions.push(eq(confessions.category, options.category));
    }
    
    if (options?.status) {
      conditions.push(sql`${confessions.status} = ${options.status}`);
    } else {
      conditions.push(sql`${confessions.status} = 'approved'`);
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(confessions)
      .where(whereClause);
    
    const confessionList = await db
      .select()
      .from(confessions)
      .where(whereClause)
      .orderBy(desc(confessions.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      confessions: confessionList,
      total: countResult?.count || 0,
    };
  }

  async getTrendingConfessions(limit: number = 10): Promise<Confession[]> {
    return await db
      .select()
      .from(confessions)
      .where(and(
        sql`${confessions.status} = 'approved'`,
        eq(confessions.isTrending, true)
      ))
      .orderBy(desc(sql`${confessions.likesCount} + ${confessions.commentsCount}`))
      .limit(limit);
  }

  async deleteConfession(id: string): Promise<void> {
    await db.delete(confessions).where(eq(confessions.id, id));
  }

  async approveConfession(id: string, moderatedBy: string): Promise<Confession> {
    const [updated] = await db
      .update(confessions)
      .set({ 
        status: "approved",
        moderatedBy,
        moderatedAt: new Date(),
      })
      .where(eq(confessions.id, id))
      .returning();
    return updated;
  }

  async rejectConfession(id: string, moderatedBy: string): Promise<Confession> {
    const [updated] = await db
      .update(confessions)
      .set({ 
        status: "rejected",
        moderatedBy,
        moderatedAt: new Date(),
      })
      .where(eq(confessions.id, id))
      .returning();
    return updated;
  }

  async flagConfession(id: string): Promise<Confession> {
    const [updated] = await db
      .update(confessions)
      .set({ status: "flagged" })
      .where(eq(confessions.id, id))
      .returning();
    return updated;
  }

  async hasViewedConfession(confessionId: string, viewerId: string): Promise<boolean> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await db
      .select()
      .from(confessionViews)
      .where(
        and(
          eq(confessionViews.confessionId, confessionId),
          eq(confessionViews.viewerId, viewerId),
          gt(confessionViews.createdAt, twentyFourHoursAgo)
        )
      )
      .limit(1);
    return existing.length > 0;
  }

  async incrementConfessionViews(confessionId: string): Promise<void> {
    await db
      .update(confessions)
      .set({ viewsCount: sql`COALESCE(${confessions.viewsCount}, 0) + 1` })
      .where(eq(confessions.id, confessionId));
  }

  async recordUniqueConfessionView(confessionId: string, viewerId: string): Promise<boolean> {
    const hasViewed = await this.hasViewedConfession(confessionId, viewerId);
    
    if (!hasViewed) {
      await db.insert(confessionViews).values({
        confessionId,
        viewerId,
      });
      await this.incrementConfessionViews(confessionId);
      return true;
    }
    
    return false;
  }

  async voteConfession(confessionId: string, voterId: string, voteType: 'like' | 'dislike'): Promise<ConfessionVote> {
    const existing = await this.getUserVote(confessionId, voterId);
    
    if (existing) {
      if (existing.voteType === voteType) {
        throw new Error("Already voted with this type");
      }
      
      await db.delete(confessionVotes).where(eq(confessionVotes.id, existing.id));
      
      if (existing.voteType === 'like') {
        await db.update(confessions).set({ 
          likesCount: sql`GREATEST(${confessions.likesCount} - 1, 0)` 
        }).where(eq(confessions.id, confessionId));
      } else {
        await db.update(confessions).set({ 
          dislikesCount: sql`GREATEST(${confessions.dislikesCount} - 1, 0)` 
        }).where(eq(confessions.id, confessionId));
      }
    }
    
    const [vote] = await db.insert(confessionVotes).values({
      confessionId,
      voterId,
      voteType,
    }).returning();
    
    if (voteType === 'like') {
      await db.update(confessions).set({ 
        likesCount: sql`${confessions.likesCount} + 1` 
      }).where(eq(confessions.id, confessionId));
      
      const [confession] = await db.select().from(confessions).where(eq(confessions.id, confessionId));
      if (confession && (confession.likesCount || 0) >= 5) {
        await db.update(confessions).set({ isTrending: true }).where(eq(confessions.id, confessionId));
      }
    } else {
      await db.update(confessions).set({ 
        dislikesCount: sql`${confessions.dislikesCount} + 1` 
      }).where(eq(confessions.id, confessionId));
    }
    
    return vote;
  }

  async removeVote(confessionId: string, voterId: string): Promise<void> {
    const existing = await this.getUserVote(confessionId, voterId);
    
    if (existing) {
      await db.delete(confessionVotes).where(eq(confessionVotes.id, existing.id));
      
      if (existing.voteType === 'like') {
        await db.update(confessions).set({ 
          likesCount: sql`GREATEST(${confessions.likesCount} - 1, 0)` 
        }).where(eq(confessions.id, confessionId));
      } else {
        await db.update(confessions).set({ 
          dislikesCount: sql`GREATEST(${confessions.dislikesCount} - 1, 0)` 
        }).where(eq(confessions.id, confessionId));
      }
    }
  }

  async getUserVote(confessionId: string, voterId: string): Promise<ConfessionVote | undefined> {
    const [vote] = await db
      .select()
      .from(confessionVotes)
      .where(and(
        eq(confessionVotes.confessionId, confessionId),
        eq(confessionVotes.voterId, voterId)
      ));
    return vote;
  }

  async getConfessionComments(confessionId: string): Promise<(ConfessionComment & { author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null })[]> {
    const result = await db
      .select()
      .from(confessionComments)
      .leftJoin(users, eq(confessionComments.authorId, users.id))
      .where(eq(confessionComments.confessionId, confessionId))
      .orderBy(desc(confessionComments.createdAt));
    
    return result.map(row => {
      const comment = row.confession_comments;
      const author = row.users;
      
      if (comment.isAnonymous || !author) {
        return { ...comment, author: null };
      }
      
      return {
        ...comment,
        author: {
          id: author.id,
          firstName: author.firstName,
          lastName: author.lastName,
          profileImageUrl: author.profileImageUrl,
        },
      };
    });
  }

  async createConfessionComment(data: { confessionId: string; authorId?: string; content: string; isAnonymous?: boolean; parentId?: string }): Promise<ConfessionComment> {
    const [comment] = await db.insert(confessionComments).values({
      confessionId: data.confessionId,
      authorId: data.authorId || null,
      content: data.content,
      isAnonymous: data.isAnonymous ?? false,
      parentId: data.parentId || null,
    }).returning();
    
    await db.update(confessions).set({
      commentsCount: sql`${confessions.commentsCount} + 1`
    }).where(eq(confessions.id, data.confessionId));
    
    return comment;
  }

  async deleteConfessionComment(id: string): Promise<void> {
    const [comment] = await db.select().from(confessionComments).where(eq(confessionComments.id, id));
    
    if (comment) {
      await db.delete(confessionComments).where(eq(confessionComments.id, id));
      
      await db.update(confessions).set({
        commentsCount: sql`GREATEST(${confessions.commentsCount} - 1, 0)`
      }).where(eq(confessions.id, comment.confessionId));
    }
  }

  async createConfessionReport(data: { confessionId: string; reporterId: string; reason: string; description?: string }): Promise<any> {
    const [report] = await db.insert(confessionReports).values({
      confessionId: data.confessionId,
      reporterId: data.reporterId,
      reason: data.reason,
      description: data.description || null,
    }).returning();
    
    const [reportsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(confessionReports)
      .where(eq(confessionReports.confessionId, data.confessionId));
    
    if ((reportsCount?.count || 0) >= 3) {
      await this.flagConfession(data.confessionId);
    }
    
    return report;
  }

  async getConfessionReports(confessionId: string): Promise<any[]> {
    return await db
      .select()
      .from(confessionReports)
      .where(eq(confessionReports.confessionId, confessionId))
      .orderBy(desc(confessionReports.createdAt));
  }

  async toggleMeToo(confessionId: string, userId: string): Promise<{ meTooCount: number; userMeToo: boolean }> {
    const existing = await this.getUserMeToo(confessionId, userId);
    
    if (existing) {
      await db.delete(confessionMeToos).where(eq(confessionMeToos.id, existing.id));
      await db.update(confessions).set({ 
        meTooCount: sql`GREATEST(COALESCE(${confessions.meTooCount}, 0) - 1, 0)` 
      }).where(eq(confessions.id, confessionId));
      
      const [confession] = await db.select().from(confessions).where(eq(confessions.id, confessionId));
      return { meTooCount: confession?.meTooCount || 0, userMeToo: false };
    } else {
      await db.insert(confessionMeToos).values({
        confessionId,
        userId,
      });
      await db.update(confessions).set({ 
        meTooCount: sql`COALESCE(${confessions.meTooCount}, 0) + 1` 
      }).where(eq(confessions.id, confessionId));
      
      const [confession] = await db.select().from(confessions).where(eq(confessions.id, confessionId));
      return { meTooCount: confession?.meTooCount || 0, userMeToo: true };
    }
  }

  async getUserMeToo(confessionId: string, userId: string): Promise<ConfessionMeToo | undefined> {
    const [meToo] = await db
      .select()
      .from(confessionMeToos)
      .where(and(
        eq(confessionMeToos.confessionId, confessionId),
        eq(confessionMeToos.userId, userId)
      ));
    return meToo;
  }

  async addConfessionReaction(confessionId: string, userId: string, reactionType: string): Promise<{ added: boolean; removed: boolean; reactions: ConfessionReactions }> {
    const validReactions = ['heart', 'fire', 'laugh', 'cry', 'mindblown', 'clap'];
    if (!validReactions.includes(reactionType)) {
      throw new Error(`Invalid reaction type: ${reactionType}`);
    }

    const existing = await db
      .select()
      .from(confessionUserReactions)
      .where(and(
        eq(confessionUserReactions.confessionId, confessionId),
        eq(confessionUserReactions.userId, userId),
        eq(confessionUserReactions.reactionType, reactionType)
      ));

    const [confession] = await db.select().from(confessions).where(eq(confessions.id, confessionId));
    if (!confession) {
      throw new Error('Confession not found');
    }

    let currentReactions = confession.reactions as ConfessionReactions || { heart: 0, fire: 0, laugh: 0, cry: 0, mindblown: 0, clap: 0 };
    let added = false;
    let removed = false;

    if (existing.length > 0) {
      await db.delete(confessionUserReactions).where(eq(confessionUserReactions.id, existing[0].id));
      currentReactions[reactionType as keyof ConfessionReactions] = Math.max(0, (currentReactions[reactionType as keyof ConfessionReactions] || 0) - 1);
      removed = true;
    } else {
      await db.insert(confessionUserReactions).values({
        confessionId,
        userId,
        reactionType,
      });
      currentReactions[reactionType as keyof ConfessionReactions] = (currentReactions[reactionType as keyof ConfessionReactions] || 0) + 1;
      added = true;
    }

    await db.update(confessions).set({ reactions: currentReactions }).where(eq(confessions.id, confessionId));

    return { added, removed, reactions: currentReactions };
  }

  async getUserConfessionReactions(confessionId: string, userId: string): Promise<string[]> {
    const reactions = await db
      .select()
      .from(confessionUserReactions)
      .where(and(
        eq(confessionUserReactions.confessionId, confessionId),
        eq(confessionUserReactions.userId, userId)
      ));
    
    return reactions.map(r => r.reactionType);
  }

  async autoApproveOldConfessions(): Promise<number> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    const result = await db
      .update(confessions)
      .set({ status: 'approved' })
      .where(and(
        sql`${confessions.status} = 'pending'`,
        sql`${confessions.createdAt} < ${fiveMinutesAgo}`
      ))
      .returning();
    
    return result.length;
  }
}
