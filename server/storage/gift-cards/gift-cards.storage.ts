import { db } from "../../db";
import {
  giftCards,
  users,
  tokenWallets,
  tokenTransactions,
  type GiftCard,
  type InsertGiftCard,
  GIFT_CARD_VALIDITY_DAYS,
} from "../../../shared/schema";
import { eq, and, desc, or, lt } from "drizzle-orm";
import crypto from "crypto";

type TransactionClient = typeof db;

function generateGiftCardCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += '-';
    code += chars.charAt(crypto.randomInt(chars.length));
  }
  return code;
}

export class GiftCardsStorage {
  async createGiftCard(
    senderId: string,
    amount: number,
    design: string,
    message?: string,
    recipientId?: string,
    tx?: TransactionClient
  ): Promise<GiftCard> {
    const conn = tx ?? db;
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + GIFT_CARD_VALIDITY_DAYS);
    
    let code = generateGiftCardCode();
    let attempts = 0;
    while (attempts < 5) {
      const existing = await conn.select().from(giftCards).where(eq(giftCards.code, code));
      if (existing.length === 0) break;
      code = generateGiftCardCode();
      attempts++;
    }
    
    const [giftCard] = await conn.insert(giftCards).values({
      senderId,
      recipientId,
      amount,
      message,
      design: design as any,
      code,
      expiresAt,
      status: 'pending',
    }).returning();
    
    return giftCard;
  }

  async getGiftCardByCode(code: string): Promise<(GiftCard & { sender: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } }) | undefined> {
    const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const formattedCode = normalizedCode.match(/.{1,4}/g)?.join('-') || normalizedCode;
    
    const results = await db
      .select({
        giftCard: giftCards,
        sender: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(giftCards)
      .innerJoin(users, eq(giftCards.senderId, users.id))
      .where(eq(giftCards.code, formattedCode));
    
    if (results.length === 0) return undefined;
    
    return {
      ...results[0].giftCard,
      sender: results[0].sender,
    };
  }

  async redeemGiftCard(code: string, userId: string): Promise<GiftCard> {
    const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const formattedCode = normalizedCode.match(/.{1,4}/g)?.join('-') || normalizedCode;
    
    return await db.transaction(async (tx) => {
      const [giftCard] = await tx.select().from(giftCards).where(eq(giftCards.code, formattedCode));
      
      if (!giftCard) {
        throw new Error('Gift card not found');
      }
      
      if (giftCard.status === 'redeemed') {
        throw new Error('This gift card has already been redeemed');
      }
      
      if (giftCard.status === 'expired' || new Date() > giftCard.expiresAt) {
        if (giftCard.status !== 'expired') {
          await tx.update(giftCards).set({ status: 'expired' }).where(eq(giftCards.id, giftCard.id));
        }
        throw new Error('This gift card has expired');
      }
      
      if (giftCard.senderId === userId) {
        throw new Error('You cannot redeem your own gift card');
      }
      
      if (giftCard.recipientId && giftCard.recipientId !== userId) {
        throw new Error('This gift card was sent to a specific person and cannot be redeemed by you');
      }
      
      let [recipientWallet] = await tx.select().from(tokenWallets).where(eq(tokenWallets.userId, userId));
      if (!recipientWallet) {
        [recipientWallet] = await tx.insert(tokenWallets).values({ userId }).returning();
      }
      
      await tx.update(tokenWallets).set({
        balance: recipientWallet.balance + giftCard.amount,
        totalReceived: recipientWallet.totalReceived + giftCard.amount,
        updatedAt: new Date(),
      }).where(eq(tokenWallets.id, recipientWallet.id));
      
      await tx.insert(tokenTransactions).values({
        walletId: recipientWallet.id,
        type: 'gift_card_redeemed',
        amount: giftCard.amount,
        balanceAfter: recipientWallet.balance + giftCard.amount,
        description: `Redeemed gift card (${formattedCode})`,
        referenceId: giftCard.id,
      });
      
      const [updated] = await tx
        .update(giftCards)
        .set({
          status: 'redeemed',
          recipientId: userId,
          redeemedAt: new Date(),
        })
        .where(eq(giftCards.id, giftCard.id))
        .returning();
      
      return updated;
    });
  }

  async getUserSentGiftCards(userId: string): Promise<(GiftCard & { recipient?: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        giftCard: giftCards,
        recipient: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(giftCards)
      .leftJoin(users, eq(giftCards.recipientId, users.id))
      .where(eq(giftCards.senderId, userId))
      .orderBy(desc(giftCards.createdAt));
    
    return results.map(r => ({
      ...r.giftCard,
      recipient: r.recipient?.firstName ? r.recipient : undefined,
    }));
  }

  async getUserReceivedGiftCards(userId: string): Promise<(GiftCard & { sender: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        giftCard: giftCards,
        sender: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(giftCards)
      .innerJoin(users, eq(giftCards.senderId, users.id))
      .where(and(
        eq(giftCards.recipientId, userId),
        eq(giftCards.status, 'redeemed')
      ))
      .orderBy(desc(giftCards.redeemedAt));
    
    return results.map(r => ({
      ...r.giftCard,
      sender: r.sender,
    }));
  }

  async expireOldGiftCards(): Promise<number> {
    const result = await db
      .update(giftCards)
      .set({ status: 'expired' })
      .where(and(
        eq(giftCards.status, 'pending'),
        lt(giftCards.expiresAt, new Date())
      ));
    
    return result.rowCount || 0;
  }

  async getGiftCard(id: string): Promise<GiftCard | undefined> {
    const [giftCard] = await db.select().from(giftCards).where(eq(giftCards.id, id));
    return giftCard;
  }
}
