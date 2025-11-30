import { db } from "../../db";
import {
  tokenWallets,
  tokenTransactions,
  giftItems,
  giftTransactions,
  creatorCashouts,
  users,
  type TokenWallet,
  type InsertTokenWallet,
  type TokenTransaction,
  type InsertTokenTransaction,
  type GiftItem,
  type InsertGiftItem,
  type GiftTransaction,
  type InsertGiftTransaction,
  type CreatorCashout,
  type InsertCreatorCashout,
  MINIMUM_CASHOUT_TOKENS,
  TOKEN_TO_NAIRA_RATE,
} from "../../../shared/schema";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";

type TransactionClient = typeof db;

export class TokensStorage {
  async getOrCreateTokenWallet(userId: string, tx?: TransactionClient): Promise<TokenWallet> {
    const conn = tx ?? db;
    const existing = await this.getTokenWallet(userId, tx);
    if (existing) return existing;

    const [wallet] = await conn.insert(tokenWallets).values({ userId }).returning();
    return wallet;
  }

  async getTokenWallet(userId: string, tx?: TransactionClient): Promise<TokenWallet | undefined> {
    const conn = tx ?? db;
    const [wallet] = await conn.select().from(tokenWallets).where(eq(tokenWallets.userId, userId));
    return wallet;
  }

  async getTokenWalletById(walletId: string, tx?: TransactionClient): Promise<TokenWallet | undefined> {
    const conn = tx ?? db;
    const [wallet] = await conn.select().from(tokenWallets).where(eq(tokenWallets.id, walletId));
    return wallet;
  }

  async updateTokenBalance(
    userId: string, 
    amount: number, 
    type: 'add' | 'subtract',
    updateStats?: { 
      earned?: boolean; 
      spent?: boolean; 
      gifted?: boolean; 
      received?: boolean;
    },
    tx?: TransactionClient
  ): Promise<TokenWallet> {
    const conn = tx ?? db;
    const wallet = await this.getOrCreateTokenWallet(userId, tx);
    
    if (type === 'subtract') {
      if (wallet.balance < amount) {
        throw new Error(`Insufficient token balance. Available: ${wallet.balance}, Required: ${amount}`);
      }
    }
    
    const updateData: Record<string, any> = {
      balance: type === 'add'
        ? sql`${tokenWallets.balance} + ${amount}`
        : sql`${tokenWallets.balance} - ${amount}`,
      updatedAt: new Date(),
    };

    if (updateStats?.earned) {
      updateData.totalEarned = sql`${tokenWallets.totalEarned} + ${amount}`;
    }
    if (updateStats?.spent) {
      updateData.totalSpent = sql`${tokenWallets.totalSpent} + ${amount}`;
    }
    if (updateStats?.gifted) {
      updateData.totalGifted = sql`${tokenWallets.totalGifted} + ${amount}`;
    }
    if (updateStats?.received) {
      updateData.totalReceived = sql`${tokenWallets.totalReceived} + ${amount}`;
    }

    const [updated] = await conn
      .update(tokenWallets)
      .set(updateData)
      .where(eq(tokenWallets.id, wallet.id))
      .returning();

    return updated;
  }

  async createTokenTransaction(transaction: InsertTokenTransaction, tx?: TransactionClient): Promise<TokenTransaction> {
    const conn = tx ?? db;
    const [created] = await conn.insert(tokenTransactions).values(transaction).returning();
    return created;
  }

  async getUserTokenTransactions(walletId: string, limit = 50): Promise<TokenTransaction[]> {
    return await db
      .select()
      .from(tokenTransactions)
      .where(eq(tokenTransactions.walletId, walletId))
      .orderBy(desc(tokenTransactions.createdAt))
      .limit(limit);
  }

  async depositTokens(userId: string, amount: number, description?: string): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'add', { earned: true });
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'deposit',
      amount,
      balanceAfter: wallet.balance,
      description: description || 'Token deposit',
    });

    return wallet;
  }

  async getOrCreateWallet(userId: string, tx?: TransactionClient): Promise<TokenWallet> {
    return this.getOrCreateTokenWallet(userId, tx);
  }

  async addTokens(walletId: string, amount: number, type: string, description?: string, tx?: TransactionClient): Promise<TokenWallet> {
    const conn = tx ?? db;
    const wallet = await this.getTokenWalletById(walletId, tx);
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    const updated = await this.updateTokenBalance(wallet.userId, amount, 'add', { earned: true }, tx);
    
    await this.createTokenTransaction({
      walletId,
      type: type as any,
      amount,
      balanceAfter: updated.balance,
      description: description || 'Tokens added',
    }, tx);

    return updated;
  }

  async deductTokens(walletId: string, amount: number, type: string, description?: string, tx?: TransactionClient): Promise<TokenWallet> {
    const conn = tx ?? db;
    const wallet = await this.getTokenWalletById(walletId, tx);
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    if (wallet.balance < amount) {
      throw new Error(`Insufficient tokens. Available: ${wallet.balance}, Required: ${amount}`);
    }

    const updated = await this.updateTokenBalance(wallet.userId, amount, 'subtract', { spent: true }, tx);
    
    await this.createTokenTransaction({
      walletId,
      type: type as any,
      amount: -amount,
      balanceAfter: updated.balance,
      description: description || 'Tokens deducted',
    }, tx);

    return updated;
  }

  async getGiftItems(category?: string): Promise<GiftItem[]> {
    const query = db.select().from(giftItems).where(eq(giftItems.isActive, true));
    
    if (category) {
      return await db.select().from(giftItems)
        .where(and(
          eq(giftItems.isActive, true),
          eq(giftItems.category, category as any)
        ))
        .orderBy(giftItems.sortOrder);
    }
    
    return await db.select().from(giftItems)
      .where(eq(giftItems.isActive, true))
      .orderBy(giftItems.sortOrder);
  }

  async getGiftItem(giftItemId: string): Promise<GiftItem | undefined> {
    const [item] = await db.select().from(giftItems).where(eq(giftItems.id, giftItemId));
    return item;
  }

  async sendGift(
    senderId: string,
    recipientId: string,
    giftItemId: string,
    message?: string,
    isAnonymous = false
  ): Promise<GiftTransaction> {
    const giftItem = await this.getGiftItem(giftItemId);
    if (!giftItem) {
      throw new Error('Gift item not found');
    }

    if (senderId === recipientId) {
      throw new Error('Cannot send gift to yourself');
    }

    const senderWallet = await this.getOrCreateTokenWallet(senderId);
    if (senderWallet.balance < giftItem.price) {
      throw new Error(`Insufficient tokens. You need ${giftItem.price} tokens but have ${senderWallet.balance}`);
    }

    const recipientWallet = await this.getOrCreateTokenWallet(recipientId);

    const platformFee = Math.floor(giftItem.price * 0.30);
    const creatorShare = giftItem.price - platformFee;

    await this.updateTokenBalance(senderId, giftItem.price, 'subtract', { gifted: true });

    await this.createTokenTransaction({
      walletId: senderWallet.id,
      type: 'gift_sent',
      amount: -giftItem.price,
      balanceAfter: senderWallet.balance - giftItem.price,
      description: `Sent ${giftItem.name} gift to user`,
      relatedUserId: recipientId,
      referenceId: giftItemId,
    });

    await this.updateTokenBalance(recipientId, creatorShare, 'add', { received: true });

    await this.createTokenTransaction({
      walletId: recipientWallet.id,
      type: 'gift_received',
      amount: creatorShare,
      balanceAfter: recipientWallet.balance + creatorShare,
      description: `Received ${giftItem.name} gift${isAnonymous ? ' (anonymous)' : ''}`,
      relatedUserId: isAnonymous ? undefined : senderId,
      referenceId: giftItemId,
    });

    const [giftTx] = await db.insert(giftTransactions).values({
      giftItemId,
      senderId,
      senderWalletId: senderWallet.id,
      recipientId,
      recipientWalletId: recipientWallet.id,
      tokenAmount: giftItem.price,
      creatorShare,
      platformFee,
      message,
      isAnonymous,
    }).returning();

    return giftTx;
  }

  async getReceivedGifts(userId: string, limit = 50): Promise<(GiftTransaction & { giftItem: GiftItem; sender?: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        transaction: giftTransactions,
        giftItem: giftItems,
        sender: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(giftTransactions)
      .innerJoin(giftItems, eq(giftTransactions.giftItemId, giftItems.id))
      .leftJoin(users, eq(giftTransactions.senderId, users.id))
      .where(eq(giftTransactions.recipientId, userId))
      .orderBy(desc(giftTransactions.createdAt))
      .limit(limit);

    return results.map(r => ({
      ...r.transaction,
      giftItem: r.giftItem,
      sender: r.transaction.isAnonymous ? undefined : r.sender || undefined,
    }));
  }

  async getSentGifts(userId: string, limit = 50): Promise<(GiftTransaction & { giftItem: GiftItem; recipient: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        transaction: giftTransactions,
        giftItem: giftItems,
        recipient: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(giftTransactions)
      .innerJoin(giftItems, eq(giftTransactions.giftItemId, giftItems.id))
      .leftJoin(users, eq(giftTransactions.recipientId, users.id))
      .where(eq(giftTransactions.senderId, userId))
      .orderBy(desc(giftTransactions.createdAt))
      .limit(limit);

    return results.map(r => ({
      ...r.transaction,
      giftItem: r.giftItem,
      recipient: r.recipient!,
    }));
  }

  async requestCashout(
    userId: string,
    tokenAmount: number,
    bankName: string,
    accountNumber: string,
    accountName: string
  ): Promise<CreatorCashout> {
    const wallet = await this.getOrCreateTokenWallet(userId);
    
    if (wallet.balance < MINIMUM_CASHOUT_TOKENS) {
      throw new Error(`Minimum cashout is ${MINIMUM_CASHOUT_TOKENS} tokens. You have ${wallet.balance}`);
    }

    if (tokenAmount > wallet.balance) {
      throw new Error(`Cannot cashout ${tokenAmount} tokens. You only have ${wallet.balance}`);
    }

    if (tokenAmount < MINIMUM_CASHOUT_TOKENS) {
      throw new Error(`Minimum cashout amount is ${MINIMUM_CASHOUT_TOKENS} tokens`);
    }

    const nairaAmount = tokenAmount * TOKEN_TO_NAIRA_RATE;

    await this.updateTokenBalance(userId, tokenAmount, 'subtract');

    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'cashout',
      amount: -tokenAmount,
      balanceAfter: wallet.balance - tokenAmount,
      description: `Cashout request for ₦${nairaAmount.toLocaleString()}`,
    });

    const [cashout] = await db.insert(creatorCashouts).values({
      userId,
      walletId: wallet.id,
      tokenAmount,
      nairaAmount: nairaAmount.toString(),
      conversionRate: TOKEN_TO_NAIRA_RATE.toString(),
      bankName,
      accountNumber,
      accountName,
    }).returning();

    return cashout;
  }

  async getUserCashouts(userId: string): Promise<CreatorCashout[]> {
    return await db
      .select()
      .from(creatorCashouts)
      .where(eq(creatorCashouts.userId, userId))
      .orderBy(desc(creatorCashouts.requestedAt));
  }

  async getPendingCashouts(): Promise<(CreatorCashout & { user: { email: string; firstName: string | null; lastName: string | null } })[]> {
    const results = await db
      .select({
        cashout: creatorCashouts,
        user: {
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
        },
      })
      .from(creatorCashouts)
      .innerJoin(users, eq(creatorCashouts.userId, users.id))
      .where(eq(creatorCashouts.status, 'pending'))
      .orderBy(desc(creatorCashouts.requestedAt));

    return results.map(r => ({
      ...r.cashout,
      user: r.user,
    }));
  }

  async processCashout(
    cashoutId: string, 
    adminId: string, 
    status: 'completed' | 'rejected', 
    adminNote?: string,
    paymentReference?: string
  ): Promise<CreatorCashout> {
    const [existing] = await db.select().from(creatorCashouts).where(eq(creatorCashouts.id, cashoutId));
    if (!existing) {
      throw new Error('Cashout request not found');
    }

    if (existing.status !== 'pending') {
      throw new Error('Cashout has already been processed');
    }

    if (status === 'rejected') {
      await this.updateTokenBalance(existing.userId, existing.tokenAmount, 'add');
      
      const wallet = await this.getTokenWallet(existing.userId);
      if (wallet) {
        await this.createTokenTransaction({
          walletId: wallet.id,
          type: 'refund',
          amount: existing.tokenAmount,
          balanceAfter: wallet.balance,
          description: `Cashout request rejected: ${adminNote || 'No reason provided'}`,
          referenceId: cashoutId,
        });
      }
    }

    const [updated] = await db
      .update(creatorCashouts)
      .set({
        status,
        adminNote,
        processedBy: adminId,
        processedAt: new Date(),
        paymentReference,
      })
      .where(eq(creatorCashouts.id, cashoutId))
      .returning();

    return updated;
  }

  async gameStake(userId: string, amount: number, gameType: string, gameId: string, tx?: TransactionClient): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'subtract', { spent: true }, tx);
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'game_stake',
      amount: -amount,
      balanceAfter: wallet.balance,
      description: `Staked ${amount} tokens on ${gameType.replace('_', ' ')}`,
      referenceId: gameId,
    }, tx);

    return wallet;
  }

  async gameWin(userId: string, amount: number, gameType: string, gameId: string, tx?: TransactionClient): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'add', { earned: true }, tx);
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'game_win',
      amount,
      balanceAfter: wallet.balance,
      description: `Won ${amount} tokens from ${gameType.replace('_', ' ')}`,
      referenceId: gameId,
    }, tx);

    return wallet;
  }

  async gameLoss(userId: string, amount: number, gameType: string, gameId: string, tx?: TransactionClient): Promise<void> {
    const wallet = await this.getOrCreateTokenWallet(userId, tx);
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'game_loss',
      amount: -amount,
      balanceAfter: wallet.balance,
      description: `Lost ${amount} tokens in ${gameType.replace('_', ' ')}`,
      referenceId: gameId,
    }, tx);
  }

  async vtuPurchase(userId: string, amount: number, description: string): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'subtract', { spent: true });
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'vtu_purchase',
      amount: -amount,
      balanceAfter: wallet.balance,
      description,
    });

    return wallet;
  }

  async adminCreditTokens(
    userId: string, 
    amount: number, 
    adminId: string, 
    reason: string
  ): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'add', { earned: true });
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'admin_credit',
      amount,
      balanceAfter: wallet.balance,
      description: `Admin credit: ${reason}`,
      relatedUserId: adminId,
    });

    return wallet;
  }

  async adminDebitTokens(
    userId: string, 
    amount: number, 
    adminId: string, 
    reason: string
  ): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'subtract');
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'admin_debit',
      amount: -amount,
      balanceAfter: wallet.balance,
      description: `Admin debit: ${reason}`,
      relatedUserId: adminId,
    });

    return wallet;
  }

  async bonusTokens(userId: string, amount: number, reason: string): Promise<TokenWallet> {
    const wallet = await this.updateTokenBalance(userId, amount, 'add', { earned: true });
    
    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'bonus',
      amount,
      balanceAfter: wallet.balance,
      description: reason,
    });

    return wallet;
  }
}


export const tokensStorage = new TokensStorage();
