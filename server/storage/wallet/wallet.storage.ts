import { db } from "../../db";
import {
  wallets,
  transactions,
  welcomeBonuses,
  referrals,
  escrowTransactions,
  withdrawals,
  orders,
  users,
  products,
  type Wallet,
  type Transaction,
  type InsertTransaction,
  type WelcomeBonus,
  type Referral,
  type EscrowTransaction,
  type InsertEscrowTransaction,
  type Withdrawal,
  type InsertWithdrawal,
  type Order,
  type InsertOrder,
  type OrderStatusHistory,
  type InsertOrderStatusHistory,
  type User,
  type Product,
} from "../../../shared/schema";
import { orderStatusHistory } from "../../../shared/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";

export class WalletStorage {
  async getOrCreateWallet(userId: string): Promise<Wallet> {
    const existing = await this.getWallet(userId);
    if (existing) return existing;

    const [wallet] = await db.insert(wallets).values({ userId }).returning();
    return wallet;
  }

  async getWallet(userId: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId));
    return wallet;
  }

  async updateWalletBalance(userId: string, amount: string, type: 'add' | 'subtract'): Promise<Wallet> {
    const wallet = await this.getOrCreateWallet(userId);
    
    if (type === 'subtract') {
      const currentBalance = parseFloat(wallet.balance);
      const amountToSubtract = parseFloat(amount);
      
      if (currentBalance < amountToSubtract) {
        throw new Error(`Insufficient balance. Available: ₦${currentBalance}, Required: ₦${amountToSubtract}`);
      }
    }
    
    const [updated] = await db
      .update(wallets)
      .set({
        balance: type === 'add'
          ? sql`${wallets.balance} + ${amount}`
          : sql`${wallets.balance} - ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(wallets.id, wallet.id))
      .returning();

    return updated;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }

  async getUserTransactions(walletId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.walletId, walletId))
      .orderBy(desc(transactions.createdAt));
  }

  async updateTransaction(id: string, data: { status: string }): Promise<Transaction> {
    const [updated] = await db
      .update(transactions)
      .set({ status: data.status })
      .where(eq(transactions.id, id))
      .returning();
    return updated;
  }

  async createWelcomeBonus(userId: string, amount: string): Promise<WelcomeBonus> {
    const [bonus] = await db
      .insert(welcomeBonuses)
      .values({ userId, amount })
      .returning();

    const wallet = await this.getOrCreateWallet(userId);
    await this.updateWalletBalance(userId, amount, 'add');
    await this.createTransaction({
      walletId: wallet.id,
      type: 'welcome_bonus',
      amount,
      description: 'Welcome to EKSU Marketplace!',
      status: 'completed',
    });

    return bonus;
  }

  async getWelcomeBonus(userId: string): Promise<WelcomeBonus | undefined> {
    const [bonus] = await db
      .select()
      .from(welcomeBonuses)
      .where(eq(welcomeBonuses.userId, userId));
    return bonus;
  }

  async createReferral(referrerId: string, referredId: string): Promise<Referral> {
    if (referrerId === referredId) {
      throw new Error("Cannot refer yourself");
    }

    const [existing] = await db
      .select()
      .from(referrals)
      .where(
        and(
          eq(referrals.referrerId, referrerId),
          eq(referrals.referredId, referredId)
        )
      );

    if (existing) {
      throw new Error("Referral already exists");
    }

    const [referral] = await db
      .insert(referrals)
      .values({ referrerId, referredId })
      .returning();
    return referral;
  }

  async getUserReferrals(userId: string): Promise<(Referral & { referredUser?: { firstName: string | null; lastName: string | null; email: string; profileImageUrl: string | null } })[]> {
    const results = await db
      .select({
        referral: referrals,
        referredUser: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(referrals)
      .leftJoin(users, eq(referrals.referredId, users.id))
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
    
    return results.map(r => ({
      ...r.referral,
      referredUser: r.referredUser || undefined,
    }));
  }

  async markReferralPaid(referralId: string): Promise<Referral> {
    const [updated] = await db
      .update(referrals)
      .set({ bonusPaid: true })
      .where(eq(referrals.id, referralId))
      .returning();
    return updated;
  }

  async markReferralPurchase(referredUserId: string, purchaseId: string): Promise<void> {
    await db
      .update(referrals)
      .set({ 
        firstPurchaseId: purchaseId,
        firstPurchaseMade: true
      })
      .where(eq(referrals.referredId, referredUserId));
  }

  async createEscrowTransaction(transactionData: InsertEscrowTransaction & { buyerId: string; sellerId: string }): Promise<EscrowTransaction> {
    const [created] = await db.insert(escrowTransactions).values(transactionData).returning();
    return created;
  }

  async getEscrowTransaction(id: string): Promise<EscrowTransaction | undefined> {
    const [transaction] = await db.select().from(escrowTransactions).where(eq(escrowTransactions.id, id));
    return transaction;
  }

  async getUserEscrowTransactions(userId: string): Promise<EscrowTransaction[]> {
    return await db
      .select()
      .from(escrowTransactions)
      .where(or(eq(escrowTransactions.buyerId, userId), eq(escrowTransactions.sellerId, userId)))
      .orderBy(desc(escrowTransactions.createdAt));
  }

  async confirmEscrowByBuyer(id: string): Promise<EscrowTransaction> {
    const [updated] = await db
      .update(escrowTransactions)
      .set({ buyerConfirmed: true, updatedAt: new Date() })
      .where(eq(escrowTransactions.id, id))
      .returning();
    return updated;
  }

  async confirmEscrowBySeller(id: string): Promise<EscrowTransaction> {
    const [updated] = await db
      .update(escrowTransactions)
      .set({ sellerConfirmed: true, updatedAt: new Date() })
      .where(eq(escrowTransactions.id, id))
      .returning();
    return updated;
  }

  async releaseEscrowFunds(id: string): Promise<EscrowTransaction> {
    const transaction = await this.getEscrowTransaction(id);
    if (!transaction) throw new Error("Escrow transaction not found");
    if (transaction.status !== 'held') throw new Error("Can only release funds from 'held' status");

    const sellerWallet = await this.getWallet(transaction.sellerId);
    if (!sellerWallet) throw new Error("Seller wallet not found");

    await db
      .update(wallets)
      .set({
        escrowBalance: sql`${wallets.escrowBalance} - ${transaction.amount}`,
        balance: sql`${wallets.balance} + ${transaction.amount}`,
        totalEarned: sql`${wallets.totalEarned} + ${transaction.amount}`,
        updatedAt: new Date()
      })
      .where(eq(wallets.id, sellerWallet.id));
    
    await this.createTransaction({
      walletId: sellerWallet.id,
      type: 'escrow_release',
      amount: transaction.amount,
      description: 'Escrow funds released',
      relatedUserId: transaction.buyerId,
      status: 'completed',
    });

    const feeAmount = parseFloat(transaction.platformFee);
    if (feeAmount > 0) {
      await db
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} - ${transaction.platformFee}`,
          updatedAt: new Date()
        })
        .where(eq(wallets.id, sellerWallet.id));

      await this.createTransaction({
        walletId: sellerWallet.id,
        type: 'platform_fee',
        amount: `-${transaction.platformFee}`,
        description: 'Platform fee deducted',
        status: 'completed',
      });
    }

    const [updated] = await db
      .update(escrowTransactions)
      .set({ 
        status: 'released',
        releasedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(escrowTransactions.id, id))
      .returning();
    
    return updated;
  }

  async refundEscrow(id: string): Promise<EscrowTransaction> {
    const transaction = await this.getEscrowTransaction(id);
    if (!transaction) throw new Error("Escrow transaction not found");
    if (transaction.status !== 'held') throw new Error("Can only refund funds from 'held' status");

    const sellerWallet = await this.getWallet(transaction.sellerId);
    const buyerWallet = await this.getWallet(transaction.buyerId);
    if (!sellerWallet) throw new Error("Seller wallet not found");
    if (!buyerWallet) throw new Error("Buyer wallet not found");

    await db
      .update(wallets)
      .set({
        escrowBalance: sql`${wallets.escrowBalance} - ${transaction.amount}`,
        updatedAt: new Date()
      })
      .where(eq(wallets.id, sellerWallet.id));

    await db
      .update(wallets)
      .set({
        balance: sql`${wallets.balance} + ${transaction.amount}`,
        updatedAt: new Date()
      })
      .where(eq(wallets.id, buyerWallet.id));
    
    await this.createTransaction({
      walletId: buyerWallet.id,
      type: 'refund',
      amount: transaction.amount,
      description: 'Escrow refunded',
      relatedUserId: transaction.sellerId,
      status: 'completed',
    });

    const [updated] = await db
      .update(escrowTransactions)
      .set({ 
        status: 'refunded',
        updatedAt: new Date()
      })
      .where(eq(escrowTransactions.id, id))
      .returning();
    
    return updated;
  }

  async getEscrowTransactionWithDetails(id: string): Promise<(EscrowTransaction & { product?: Product; buyer: User; seller: User }) | undefined> {
    const [transaction] = await db.select().from(escrowTransactions).where(eq(escrowTransactions.id, id));
    if (!transaction) return undefined;
    
    const [buyer] = await db.select().from(users).where(eq(users.id, transaction.buyerId));
    const [seller] = await db.select().from(users).where(eq(users.id, transaction.sellerId));
    
    let product: Product | undefined;
    if (transaction.productId) {
      const [p] = await db.select().from(products).where(eq(products.id, transaction.productId));
      product = p;
    }
    
    return { ...transaction, product, buyer, seller };
  }

  async getUserPurchases(buyerId: string): Promise<(EscrowTransaction & { product?: Product; seller: User })[]> {
    const txns = await db
      .select()
      .from(escrowTransactions)
      .where(eq(escrowTransactions.buyerId, buyerId))
      .orderBy(desc(escrowTransactions.createdAt));
    
    const results: (EscrowTransaction & { product?: Product; seller: User })[] = [];
    for (const transaction of txns) {
      const [seller] = await db.select().from(users).where(eq(users.id, transaction.sellerId));
      let product: Product | undefined;
      if (transaction.productId) {
        const [p] = await db.select().from(products).where(eq(products.id, transaction.productId));
        product = p;
      }
      results.push({ ...transaction, product, seller });
    }
    return results;
  }

  async getUserSales(sellerId: string): Promise<(EscrowTransaction & { product?: Product; buyer: User })[]> {
    const txns = await db
      .select()
      .from(escrowTransactions)
      .where(eq(escrowTransactions.sellerId, sellerId))
      .orderBy(desc(escrowTransactions.createdAt));
    
    const results: (EscrowTransaction & { product?: Product; buyer: User })[] = [];
    for (const transaction of txns) {
      const [buyer] = await db.select().from(users).where(eq(users.id, transaction.buyerId));
      let product: Product | undefined;
      if (transaction.productId) {
        const [p] = await db.select().from(products).where(eq(products.id, transaction.productId));
        product = p;
      }
      results.push({ ...transaction, product, buyer });
    }
    return results;
  }

  async addToEscrowBalance(sellerId: string, amount: string): Promise<Wallet> {
    const wallet = await this.getWallet(sellerId);
    if (!wallet) throw new Error("Wallet not found");
    
    const [updated] = await db
      .update(wallets)
      .set({
        escrowBalance: sql`${wallets.escrowBalance} + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(wallets.userId, sellerId))
      .returning();
    
    return updated;
  }

  async getSellerCompletedSalesCount(sellerId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(escrowTransactions)
      .where(and(
        eq(escrowTransactions.sellerId, sellerId),
        eq(escrowTransactions.status, 'released')
      ));
    return result[0]?.count ?? 0;
  }

  async lockSecurityDeposit(userId: string, amount: string): Promise<Wallet> {
    const wallet = await this.getWallet(userId);
    if (!wallet) throw new Error("Wallet not found");
    
    const [updated] = await db
      .update(wallets)
      .set({
        balance: sql`${wallets.balance} - ${amount}`,
        securityDepositLocked: sql`${wallets.securityDepositLocked} + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(wallets.userId, userId))
      .returning();
    
    return updated;
  }

  async createWithdrawal(withdrawalData: InsertWithdrawal & { userId: string }): Promise<Withdrawal> {
    const [created] = await db.insert(withdrawals).values(withdrawalData).returning();
    return created;
  }

  async getUserWithdrawals(userId: string): Promise<Withdrawal[]> {
    return await db
      .select()
      .from(withdrawals)
      .where(eq(withdrawals.userId, userId))
      .orderBy(desc(withdrawals.createdAt));
  }

  async updateWithdrawal(id: string, data: Partial<Withdrawal>): Promise<Withdrawal> {
    const [updated] = await db
      .update(withdrawals)
      .set(data)
      .where(eq(withdrawals.id, id))
      .returning();
    return updated;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    return order;
  }

  async getBuyerOrders(buyerId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.buyerId, buyerId))
      .orderBy(desc(orders.createdAt));
  }

  async getSellerOrders(sellerId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.sellerId, sellerId))
      .orderBy(desc(orders.createdAt));
  }

  async getUserOrders(userId: string, role: 'buyer' | 'seller'): Promise<Order[]> {
    if (role === 'buyer') {
      return this.getBuyerOrders(userId);
    } else {
      return this.getSellerOrders(userId);
    }
  }

  async updateOrderStatus(orderId: string, status: string, changedBy: string, notes?: string): Promise<Order> {
    const [updated] = await db
      .update(orders)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();
    
    await this.addOrderStatusHistory({
      orderId,
      status: status as any,
      changedBy,
      notes,
    });
    
    return updated;
  }

  async addOrderStatusHistory(history: InsertOrderStatusHistory): Promise<OrderStatusHistory> {
    const [created] = await db.insert(orderStatusHistory).values(history).returning();
    return created;
  }

  async getOrderStatusHistory(orderId: string): Promise<OrderStatusHistory[]> {
    return await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, orderId))
      .orderBy(orderStatusHistory.createdAt);
  }
}
