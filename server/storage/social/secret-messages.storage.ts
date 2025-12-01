import { db } from "../../db";
import {
  secretMessageLinks,
  secretMessages,
  users,
  type SecretMessageLink,
  type SecretMessage,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

function generateLinkCode(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export class SecretMessagesStorage {
  async createSecretMessageLink(userId: string, data: { title?: string; backgroundColor?: string; prompt?: string }): Promise<SecretMessageLink> {
    let linkCode = generateLinkCode();
    let attempts = 0;
    
    while (attempts < 10) {
      const existing = await this.getSecretMessageLinkByCode(linkCode);
      if (!existing) break;
      linkCode = generateLinkCode();
      attempts++;
    }
    
    const [link] = await db.insert(secretMessageLinks).values({
      userId,
      linkCode,
      title: data.title || null,
      backgroundColor: data.backgroundColor || "#8B5CF6",
      prompt: data.prompt || "Send me an anonymous message!",
      isActive: true,
    }).returning();
    
    return link;
  }

  async getSecretMessageLink(id: string): Promise<SecretMessageLink | undefined> {
    const [link] = await db
      .select()
      .from(secretMessageLinks)
      .where(eq(secretMessageLinks.id, id));
    return link;
  }

  async getSecretMessageLinkByCode(code: string): Promise<(SecretMessageLink & { user?: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } }) | undefined> {
    const result = await db
      .select()
      .from(secretMessageLinks)
      .leftJoin(users, eq(secretMessageLinks.userId, users.id))
      .where(eq(secretMessageLinks.linkCode, code));
    
    if (!result[0]) return undefined;
    
    const link = result[0].secret_message_links;
    const user = result[0].users;
    
    return {
      ...link,
      user: user ? {
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
      } : undefined,
    };
  }

  async getUserSecretMessageLinks(userId: string): Promise<SecretMessageLink[]> {
    return await db
      .select()
      .from(secretMessageLinks)
      .where(eq(secretMessageLinks.userId, userId))
      .orderBy(desc(secretMessageLinks.createdAt));
  }

  async updateSecretMessageLink(id: string, data: Partial<SecretMessageLink>): Promise<SecretMessageLink> {
    const [updated] = await db
      .update(secretMessageLinks)
      .set(data)
      .where(eq(secretMessageLinks.id, id))
      .returning();
    return updated;
  }

  async deleteSecretMessageLink(id: string): Promise<void> {
    await db.delete(secretMessageLinks).where(eq(secretMessageLinks.id, id));
  }

  async toggleSecretMessageLink(id: string, isActive: boolean): Promise<SecretMessageLink> {
    const [updated] = await db
      .update(secretMessageLinks)
      .set({ isActive })
      .where(eq(secretMessageLinks.id, id))
      .returning();
    return updated;
  }

  async createSecretMessage(linkId: string, content: string, mood?: string, senderHint?: string): Promise<SecretMessage> {
    const [message] = await db.insert(secretMessages).values({
      linkId,
      content,
      mood: mood || null,
      senderHint: senderHint || null,
      isAnonymous: true,
      isRead: false,
    }).returning();
    
    await db
      .update(secretMessageLinks)
      .set({ messagesCount: sql`COALESCE(${secretMessageLinks.messagesCount}, 0) + 1` })
      .where(eq(secretMessageLinks.id, linkId));
    
    return message;
  }

  async getSecretMessagesForUser(userId: string): Promise<(SecretMessage & { link: SecretMessageLink })[]> {
    const result = await db
      .select()
      .from(secretMessages)
      .innerJoin(secretMessageLinks, eq(secretMessages.linkId, secretMessageLinks.id))
      .where(eq(secretMessageLinks.userId, userId))
      .orderBy(desc(secretMessages.createdAt));
    
    return result.map(row => ({
      ...row.secret_messages,
      link: row.secret_message_links,
    }));
  }

  async getSecretMessages(linkId: string): Promise<SecretMessage[]> {
    return await db
      .select()
      .from(secretMessages)
      .where(eq(secretMessages.linkId, linkId))
      .orderBy(desc(secretMessages.createdAt));
  }

  async markSecretMessageRead(id: string): Promise<SecretMessage> {
    const [updated] = await db
      .update(secretMessages)
      .set({ isRead: true })
      .where(eq(secretMessages.id, id))
      .returning();
    return updated;
  }

  async deleteSecretMessage(id: string): Promise<void> {
    const [message] = await db.select().from(secretMessages).where(eq(secretMessages.id, id));
    
    if (message) {
      await db.delete(secretMessages).where(eq(secretMessages.id, id));
      
      await db
        .update(secretMessageLinks)
        .set({ messagesCount: sql`GREATEST(COALESCE(${secretMessageLinks.messagesCount}, 0) - 1, 0)` })
        .where(eq(secretMessageLinks.id, message.linkId));
    }
  }

  async getUnreadSecretMessageCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(secretMessages)
      .innerJoin(secretMessageLinks, eq(secretMessages.linkId, secretMessageLinks.id))
      .where(and(
        eq(secretMessageLinks.userId, userId),
        eq(secretMessages.isRead, false)
      ));
    
    return result[0]?.count || 0;
  }
}
