import { db } from "../../db";
import {
  tokenWallets,
  tokenTransactions,
  giftItems,
  giftTransactions,
  creatorCashouts,
  tokenSupplySnapshots,
  tokenBurns,
  tokenStakes,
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
  type TokenSupplySnapshot,
  type TokenBurn,
  type TokenStake,
  MINIMUM_CASHOUT_TOKENS,
  TOKEN_TO_NAIRA_RATE,
  STAKING_OPTIONS,
  EARLY_UNSTAKE_PENALTY_PERCENT,
} from "../../../shared/schema";
import { eq, and, desc, sql, gte, lte, sum } from "drizzle-orm";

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

  async burnTokens(userId: string, amount: number, reason?: string): Promise<TokenBurn> {
    const wallet = await this.getOrCreateTokenWallet(userId);
    
    if (wallet.balance < amount) {
      throw new Error(`Insufficient tokens. Available: ${wallet.balance}, Required: ${amount}`);
    }

    await this.updateTokenBalance(userId, amount, 'subtract', { spent: true });

    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'burn',
      amount: -amount,
      balanceAfter: wallet.balance - amount,
      description: reason || 'Token burn',
    });

    const [burn] = await db.insert(tokenBurns).values({
      userId,
      walletId: wallet.id,
      amount,
      reason: reason || 'Voluntary burn',
    }).returning();

    return burn;
  }

  async getBurnHistory(limit = 50, offset = 0): Promise<(TokenBurn & { user: { firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        burn: tokenBurns,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(tokenBurns)
      .innerJoin(users, eq(tokenBurns.userId, users.id))
      .orderBy(desc(tokenBurns.burnedAt))
      .limit(limit)
      .offset(offset);

    return results.map(r => ({
      ...r.burn,
      user: r.user,
    }));
  }

  async getUserBurns(userId: string, limit = 50): Promise<TokenBurn[]> {
    return await db
      .select()
      .from(tokenBurns)
      .where(eq(tokenBurns.userId, userId))
      .orderBy(desc(tokenBurns.burnedAt))
      .limit(limit);
  }

  async stakeTokens(userId: string, amount: number, durationDays: number): Promise<TokenStake> {
    const stakingOption = STAKING_OPTIONS.find(o => o.durationDays === durationDays);
    if (!stakingOption) {
      throw new Error(`Invalid staking duration. Choose from: ${STAKING_OPTIONS.map(o => o.durationDays).join(', ')} days`);
    }

    if (amount < 100) {
      throw new Error('Minimum staking amount is 100 tokens');
    }

    const wallet = await this.getOrCreateTokenWallet(userId);
    
    if (wallet.balance < amount) {
      throw new Error(`Insufficient tokens. Available: ${wallet.balance}, Required: ${amount}`);
    }

    await this.updateTokenBalance(userId, amount, 'subtract');

    const expectedReward = Math.floor(amount * (stakingOption.apy / 100) * (durationDays / 365));
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + durationDays);

    await this.createTokenTransaction({
      walletId: wallet.id,
      type: 'stake',
      amount: -amount,
      balanceAfter: wallet.balance - amount,
      description: `Staked ${amount} tokens for ${durationDays} days at ${stakingOption.apy}% APY`,
    });

    const [stake] = await db.insert(tokenStakes).values({
      userId,
      walletId: wallet.id,
      amount,
      apy: stakingOption.apy.toString(),
      durationDays,
      expectedReward,
      endsAt,
    }).returning();

    return stake;
  }

  async unstakeTokens(stakeId: string, userId: string): Promise<{ stake: TokenStake; returnedAmount: number; reward: number; penalty: number }> {
    const [stake] = await db.select().from(tokenStakes).where(eq(tokenStakes.id, stakeId));
    
    if (!stake) {
      throw new Error('Stake not found');
    }

    if (stake.userId !== userId) {
      throw new Error('You can only unstake your own stakes');
    }

    if (stake.status !== 'active') {
      throw new Error('This stake has already been processed');
    }

    const now = new Date();
    const isEarly = now < stake.endsAt;
    let returnedAmount = stake.amount;
    let reward = 0;
    let penalty = 0;

    if (isEarly) {
      penalty = Math.floor(stake.amount * (EARLY_UNSTAKE_PENALTY_PERCENT / 100));
      returnedAmount = stake.amount - penalty;
    } else {
      reward = stake.expectedReward;
      returnedAmount = stake.amount + reward;
    }

    const wallet = await this.getOrCreateTokenWallet(userId);
    await this.updateTokenBalance(userId, returnedAmount, 'add', { earned: true });

    const [updatedStake] = await db
      .update(tokenStakes)
      .set({
        status: isEarly ? 'cancelled' : 'completed',
        actualReward: reward,
        completedAt: now,
      })
      .where(eq(tokenStakes.id, stakeId))
      .returning();

    await this.createTokenTransaction({
      walletId: wallet.id,
      type: isEarly ? 'unstake' : 'staking_reward',
      amount: returnedAmount,
      balanceAfter: wallet.balance + returnedAmount,
      description: isEarly 
        ? `Early unstake: received ${returnedAmount} tokens (${penalty} penalty deducted)`
        : `Stake completed: received ${stake.amount} + ${reward} reward tokens`,
      referenceId: stakeId,
    });

    return {
      stake: updatedStake,
      returnedAmount,
      reward,
      penalty,
    };
  }

  async getUserStakes(userId: string): Promise<TokenStake[]> {
    return await db
      .select()
      .from(tokenStakes)
      .where(eq(tokenStakes.userId, userId))
      .orderBy(desc(tokenStakes.startedAt));
  }

  async getActiveStakes(userId: string): Promise<TokenStake[]> {
    return await db
      .select()
      .from(tokenStakes)
      .where(and(
        eq(tokenStakes.userId, userId),
        eq(tokenStakes.status, 'active')
      ))
      .orderBy(desc(tokenStakes.startedAt));
  }

  async getTokenEconomyStats(): Promise<{
    totalSupply: number;
    totalBurned: number;
    totalStaked: number;
    circulatingSupply: number;
    averageAPY: number;
    totalActiveStakes: number;
  }> {
    const [walletStats] = await db
      .select({
        totalEarned: sum(tokenWallets.totalEarned),
      })
      .from(tokenWallets);

    const totalSupply = Number(walletStats?.totalEarned || 0);

    const [burnStats] = await db
      .select({
        totalBurned: sum(tokenBurns.amount),
      })
      .from(tokenBurns);

    const totalBurned = Number(burnStats?.totalBurned || 0);

    const activeStakesResult = await db
      .select({
        totalStaked: sum(tokenStakes.amount),
        count: sql<number>`count(*)`,
        avgApy: sql<number>`avg(${tokenStakes.apy}::numeric)`,
      })
      .from(tokenStakes)
      .where(eq(tokenStakes.status, 'active'));

    const totalStaked = Number(activeStakesResult[0]?.totalStaked || 0);
    const totalActiveStakes = Number(activeStakesResult[0]?.count || 0);
    const averageAPY = Number(activeStakesResult[0]?.avgApy || 0);

    const circulatingSupply = totalSupply - totalBurned - totalStaked;

    return {
      totalSupply,
      totalBurned,
      totalStaked,
      circulatingSupply,
      averageAPY: Math.round(averageAPY * 100) / 100,
      totalActiveStakes,
    };
  }

  async createSupplySnapshot(): Promise<TokenSupplySnapshot> {
    const stats = await this.getTokenEconomyStats();
    
    const [snapshot] = await db.insert(tokenSupplySnapshots).values({
      totalSupply: stats.totalSupply,
      burnedTokens: stats.totalBurned,
      stakedTokens: stats.totalStaked,
      circulatingSupply: stats.circulatingSupply,
    }).returning();

    return snapshot;
  }

  async getSupplySnapshots(days = 7): Promise<TokenSupplySnapshot[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    return await db
      .select()
      .from(tokenSupplySnapshots)
      .where(gte(tokenSupplySnapshots.snapshotAt, since))
      .orderBy(tokenSupplySnapshots.snapshotAt);
  }

  async getRecentTransactions(limit = 10): Promise<(TokenTransaction & { user?: { firstName: string | null; lastName: string | null } })[]> {
    const results = await db
      .select({
        transaction: tokenTransactions,
        wallet: tokenWallets,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
        },
      })
      .from(tokenTransactions)
      .innerJoin(tokenWallets, eq(tokenTransactions.walletId, tokenWallets.id))
      .innerJoin(users, eq(tokenWallets.userId, users.id))
      .orderBy(desc(tokenTransactions.createdAt))
      .limit(limit);

    return results.map(r => ({
      ...r.transaction,
      user: r.user,
    }));
  }
}


export const tokensStorage = new TokensStorage();
