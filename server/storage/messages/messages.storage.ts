import { db } from "../../db";
import {
  messages,
  users,
  messageReactions,
  archivedConversations,
  disappearingMessageSettings,
  messageReadReceipts,
  type Message,
  type InsertMessage,
  type User,
  type MessageReaction,
  type ArchivedConversation,
  type DisappearingMessageSetting,
  type MessageReadReceipt,
} from "../../../shared/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";

export class MessagesStorage {
  async getMessageThread(userId1: string, userId2: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      )
      .orderBy(messages.createdAt);
  }

  async getMessageThreads(userId: string): Promise<any[]> {
    const sentMessages = await db
      .select({ userId: messages.receiverId })
      .from(messages)
      .where(eq(messages.senderId, userId));

    const receivedMessages = await db
      .select({ userId: messages.senderId })
      .from(messages)
      .where(eq(messages.receiverId, userId));

    const userIds = Array.from(new Set([
      ...sentMessages.map(m => m.userId),
      ...receivedMessages.map(m => m.userId),
    ]));

    const threads = await Promise.all(
      userIds.map(async (otherUserId) => {
        const [user] = await db.select().from(users).where(eq(users.id, otherUserId));
        const thread = await this.getMessageThread(userId, otherUserId);
        const lastMessage = thread[thread.length - 1];
        const unreadCount = thread.filter(
          m => m.receiverId === userId && !m.isRead
        ).length;

        return {
          user,
          lastMessage,
          unreadCount,
        };
      })
    );

    return threads.sort((a, b) => {
      if (!a.lastMessage) return 1;
      if (!b.lastMessage) return -1;
      return new Date(b.lastMessage.createdAt!).getTime() - new Date(a.lastMessage.createdAt!).getTime();
    });
  }

  async getTotalUnreadMessageCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(messages)
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.isRead, false)
        )
      );
    return result[0]?.count || 0;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getMessage(id: string): Promise<Message | undefined> {
    const [message] = await db.select().from(messages).where(eq(messages.id, id));
    return message;
  }

  async deleteMessage(id: string, userId: string): Promise<void> {
    const [message] = await db.select().from(messages).where(eq(messages.id, id));
    if (!message) {
      throw new Error("Message not found");
    }
    if (message.senderId !== userId) {
      throw new Error("You can only delete your own messages");
    }
    await db.delete(messages).where(eq(messages.id, id));
  }

  async markMessagesAsRead(userId: string, fromUserId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.senderId, fromUserId)
        )
      );
  }

  async addMessageReaction(messageId: string, userId: string, reaction: string): Promise<MessageReaction> {
    await db.delete(messageReactions).where(
      and(
        eq(messageReactions.messageId, messageId),
        eq(messageReactions.userId, userId)
      )
    );
    
    const [created] = await db.insert(messageReactions).values({
      messageId,
      userId,
      emoji: reaction,
    }).returning();
    
    return created;
  }

  async removeMessageReaction(messageId: string, userId: string): Promise<void> {
    await db.delete(messageReactions).where(
      and(
        eq(messageReactions.messageId, messageId),
        eq(messageReactions.userId, userId)
      )
    );
  }

  async getMessageReactions(messageId: string): Promise<(MessageReaction & { user: User })[]> {
    const result = await db
      .select()
      .from(messageReactions)
      .innerJoin(users, eq(messageReactions.userId, users.id))
      .where(eq(messageReactions.messageId, messageId));
    
    return result.map(row => ({ ...row.message_reactions, user: row.users }));
  }

  async archiveConversation(userId: string, otherUserId: string): Promise<ArchivedConversation> {
    const existing = await db.select().from(archivedConversations).where(
      and(
        eq(archivedConversations.userId, userId),
        eq(archivedConversations.otherUserId, otherUserId)
      )
    );
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const [created] = await db.insert(archivedConversations).values({
      userId,
      otherUserId,
    }).returning();
    
    return created;
  }

  async unarchiveConversation(userId: string, otherUserId: string): Promise<void> {
    await db.delete(archivedConversations).where(
      and(
        eq(archivedConversations.userId, userId),
        eq(archivedConversations.otherUserId, otherUserId)
      )
    );
  }

  async getArchivedConversations(userId: string): Promise<(ArchivedConversation & { otherUser: User })[]> {
    const result = await db
      .select()
      .from(archivedConversations)
      .innerJoin(users, eq(archivedConversations.otherUserId, users.id))
      .where(eq(archivedConversations.userId, userId))
      .orderBy(desc(archivedConversations.archivedAt));
    
    return result.map(row => ({ ...row.archived_conversations, otherUser: row.users }));
  }

  async isConversationArchived(userId: string, otherUserId: string): Promise<boolean> {
    const [result] = await db.select().from(archivedConversations).where(
      and(
        eq(archivedConversations.userId, userId),
        eq(archivedConversations.otherUserId, otherUserId)
      )
    );
    return !!result;
  }

  async setDisappearingMessages(userId: string, otherUserId: string, duration: number): Promise<DisappearingMessageSetting> {
    const existing = await db.select().from(disappearingMessageSettings).where(
      and(
        eq(disappearingMessageSettings.userId, userId),
        eq(disappearingMessageSettings.otherUserId, otherUserId)
      )
    );
    
    if (existing.length > 0) {
      const [updated] = await db.update(disappearingMessageSettings)
        .set({ 
          duration, 
          isEnabled: duration > 0 
        })
        .where(eq(disappearingMessageSettings.id, existing[0].id))
        .returning();
      return updated;
    }
    
    const [created] = await db.insert(disappearingMessageSettings).values({
      userId,
      otherUserId,
      duration,
      isEnabled: duration > 0,
    }).returning();
    
    return created;
  }

  async getDisappearingMessageSettings(userId: string, otherUserId: string): Promise<DisappearingMessageSetting | undefined> {
    const [result] = await db.select().from(disappearingMessageSettings).where(
      and(
        eq(disappearingMessageSettings.userId, userId),
        eq(disappearingMessageSettings.otherUserId, otherUserId)
      )
    );
    return result;
  }

  async createReadReceipt(messageId: string, readerId: string): Promise<MessageReadReceipt> {
    const existing = await db.select().from(messageReadReceipts).where(
      and(
        eq(messageReadReceipts.messageId, messageId),
        eq(messageReadReceipts.readerId, readerId)
      )
    );
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const [created] = await db.insert(messageReadReceipts).values({
      messageId,
      readerId,
    }).returning();
    
    return created;
  }

  async getReadReceipts(messageId: string): Promise<(MessageReadReceipt & { reader: User })[]> {
    const result = await db
      .select()
      .from(messageReadReceipts)
      .innerJoin(users, eq(messageReadReceipts.readerId, users.id))
      .where(eq(messageReadReceipts.messageId, messageId));
    
    return result.map(row => ({ ...row.message_read_receipts, reader: row.users }));
  }

  async getSellerProductInquiries(sellerId: string, limit: number = 10): Promise<any[]> {
    const result = await db
      .select()
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.receiverId, sellerId))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    
    const inquiriesWithProducts = await Promise.all(
      result.map(async (row) => {
        let product = null;
        if (row.messages.productId) {
          const { products } = await import("../../../shared/schema");
          const [p] = await db.select().from(products).where(eq(products.id, row.messages.productId));
          product = p ? { id: p.id, title: p.title, images: p.images, price: p.price } : null;
        }
        return {
          id: row.messages.id,
          content: row.messages.content,
          createdAt: row.messages.createdAt,
          isRead: row.messages.isRead,
          product,
          sender: {
            id: row.users.id,
            firstName: row.users.firstName,
            lastName: row.users.lastName,
            profileImageUrl: row.users.profileImageUrl,
          },
        };
      })
    );
    
    return inquiriesWithProducts.filter(i => i.product !== null);
  }
}
