import { db } from "../../db";
import {
  vtuPlans,
  vtuTransactions,
  vtuBeneficiaries,
  scheduledVtuPurchases,
  giftData,
  users,
  type VtuPlan,
  type InsertVtuPlan,
  type VtuTransaction,
  type InsertVtuTransaction,
  type VtuBeneficiary,
  type InsertVtuBeneficiary,
  type ScheduledVtuPurchase,
  type InsertScheduledVtuPurchase,
  type GiftData,
  type InsertGiftData,
  type User,
} from "../../../shared/schema";
import { eq, and, desc, lte, sql } from "drizzle-orm";

export class VtuStorage {
  async getVtuPlans(network?: string): Promise<VtuPlan[]> {
    if (network) {
      return await db
        .select()
        .from(vtuPlans)
        .where(and(eq(vtuPlans.isActive, true), eq(vtuPlans.network, network as any)))
        .orderBy(vtuPlans.sortOrder);
    }
    return await db
      .select()
      .from(vtuPlans)
      .where(eq(vtuPlans.isActive, true))
      .orderBy(vtuPlans.sortOrder);
  }

  async getVtuPlan(id: string): Promise<VtuPlan | undefined> {
    const [plan] = await db.select().from(vtuPlans).where(eq(vtuPlans.id, id));
    return plan;
  }

  async getAllVtuPlans(): Promise<VtuPlan[]> {
    return await db.select().from(vtuPlans).orderBy(vtuPlans.network, vtuPlans.sortOrder);
  }

  async getVtuPlanByNetworkAndDataAmount(network: string, dataAmount: string): Promise<VtuPlan | undefined> {
    const [plan] = await db
      .select()
      .from(vtuPlans)
      .where(and(
        eq(vtuPlans.network, network as any),
        eq(vtuPlans.dataAmount, dataAmount.toUpperCase())
      ));
    return plan;
  }

  async createVtuPlan(data: InsertVtuPlan): Promise<VtuPlan> {
    const [plan] = await db.insert(vtuPlans).values(data).returning();
    return plan;
  }

  async updateVtuPlan(id: string, data: Partial<VtuPlan>): Promise<VtuPlan> {
    const [updated] = await db
      .update(vtuPlans)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(vtuPlans.id, id))
      .returning();
    return updated;
  }

  async upsertVtuPlan(plan: InsertVtuPlan): Promise<VtuPlan> {
    const existing = await this.getVtuPlanByNetworkAndDataAmount(plan.network, plan.dataAmount);
    
    if (existing) {
      return await this.updateVtuPlan(existing.id, {
        planName: plan.planName,
        validity: plan.validity,
        costPrice: plan.costPrice,
        sellingPrice: plan.sellingPrice,
        planCode: plan.planCode,
        isActive: plan.isActive ?? true,
        sortOrder: plan.sortOrder ?? existing.sortOrder,
      });
    } else {
      return await this.createVtuPlan(plan);
    }
  }

  async deactivateAllVtuPlans(): Promise<void> {
    await db.update(vtuPlans).set({ isActive: false, updatedAt: new Date() });
  }

  async createVtuTransaction(data: InsertVtuTransaction): Promise<VtuTransaction> {
    const [transaction] = await db.insert(vtuTransactions).values(data).returning();
    return transaction;
  }

  async updateVtuTransaction(id: string, data: Partial<VtuTransaction>): Promise<VtuTransaction> {
    const [updated] = await db
      .update(vtuTransactions)
      .set({ ...data })
      .where(eq(vtuTransactions.id, id))
      .returning();
    return updated;
  }

  async getUserVtuTransactions(userId: string, filters?: { status?: string; network?: string; startDate?: Date; endDate?: Date }): Promise<VtuTransaction[]> {
    const conditions = [eq(vtuTransactions.userId, userId)];
    
    if (filters?.status) {
      conditions.push(eq(vtuTransactions.status, filters.status as any));
    }
    if (filters?.network) {
      conditions.push(eq(vtuTransactions.network, filters.network as any));
    }
    if (filters?.startDate) {
      conditions.push(sql`${vtuTransactions.createdAt} >= ${filters.startDate}`);
    }
    if (filters?.endDate) {
      conditions.push(sql`${vtuTransactions.createdAt} <= ${filters.endDate}`);
    }
    
    return await db
      .select()
      .from(vtuTransactions)
      .where(and(...conditions))
      .orderBy(desc(vtuTransactions.createdAt));
  }

  async getUserBeneficiaries(userId: string): Promise<VtuBeneficiary[]> {
    return await db
      .select()
      .from(vtuBeneficiaries)
      .where(eq(vtuBeneficiaries.userId, userId))
      .orderBy(desc(vtuBeneficiaries.lastUsed), desc(vtuBeneficiaries.usageCount));
  }

  async getBeneficiary(id: string): Promise<VtuBeneficiary | undefined> {
    const [beneficiary] = await db
      .select()
      .from(vtuBeneficiaries)
      .where(eq(vtuBeneficiaries.id, id));
    return beneficiary;
  }

  async createBeneficiary(data: InsertVtuBeneficiary): Promise<VtuBeneficiary> {
    if (data.isDefault) {
      await db
        .update(vtuBeneficiaries)
        .set({ isDefault: false })
        .where(eq(vtuBeneficiaries.userId, data.userId));
    }
    
    const [beneficiary] = await db
      .insert(vtuBeneficiaries)
      .values(data)
      .returning();
    return beneficiary;
  }

  async updateBeneficiary(id: string, data: Partial<VtuBeneficiary>): Promise<VtuBeneficiary> {
    const [updated] = await db
      .update(vtuBeneficiaries)
      .set(data)
      .where(eq(vtuBeneficiaries.id, id))
      .returning();
    return updated;
  }

  async deleteBeneficiary(id: string): Promise<void> {
    await db
      .delete(vtuBeneficiaries)
      .where(eq(vtuBeneficiaries.id, id));
  }

  async updateBeneficiaryUsage(id: string): Promise<void> {
    await db
      .update(vtuBeneficiaries)
      .set({ 
        lastUsed: new Date(),
        usageCount: sql`${vtuBeneficiaries.usageCount} + 1`
      })
      .where(eq(vtuBeneficiaries.id, id));
  }

  async getScheduledPurchases(userId: string): Promise<ScheduledVtuPurchase[]> {
    return await db
      .select()
      .from(scheduledVtuPurchases)
      .where(eq(scheduledVtuPurchases.userId, userId))
      .orderBy(desc(scheduledVtuPurchases.createdAt));
  }

  async getScheduledPurchase(id: string): Promise<ScheduledVtuPurchase | undefined> {
    const [purchase] = await db
      .select()
      .from(scheduledVtuPurchases)
      .where(eq(scheduledVtuPurchases.id, id));
    return purchase;
  }

  async createScheduledPurchase(data: InsertScheduledVtuPurchase): Promise<ScheduledVtuPurchase> {
    const [purchase] = await db
      .insert(scheduledVtuPurchases)
      .values(data)
      .returning();
    return purchase;
  }

  async updateScheduledPurchase(id: string, data: Partial<ScheduledVtuPurchase>): Promise<ScheduledVtuPurchase> {
    const [updated] = await db
      .update(scheduledVtuPurchases)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(scheduledVtuPurchases.id, id))
      .returning();
    return updated;
  }

  async deleteScheduledPurchase(id: string): Promise<void> {
    await db.delete(scheduledVtuPurchases).where(eq(scheduledVtuPurchases.id, id));
  }

  async getActiveScheduledPurchases(): Promise<(ScheduledVtuPurchase & { user: User })[]> {
    const now = new Date();
    const results = await db
      .select()
      .from(scheduledVtuPurchases)
      .innerJoin(users, eq(scheduledVtuPurchases.userId, users.id))
      .where(
        and(
          eq(scheduledVtuPurchases.status, 'active'),
          lte(scheduledVtuPurchases.nextRunAt, now)
        )
      );
    
    return results.map(r => ({
      ...r.scheduled_vtu_purchases,
      user: r.users,
    }));
  }

  async pauseScheduledPurchase(id: string, reason?: string): Promise<ScheduledVtuPurchase> {
    const [updated] = await db
      .update(scheduledVtuPurchases)
      .set({ 
        status: 'paused',
        updatedAt: new Date(),
      })
      .where(eq(scheduledVtuPurchases.id, id))
      .returning();
    return updated;
  }

  async getGiftsByUser(userId: string): Promise<GiftData[]> {
    return await db
      .select()
      .from(giftData)
      .where(eq(giftData.senderId, userId))
      .orderBy(desc(giftData.createdAt));
  }

  async getGiftByCode(code: string): Promise<GiftData | undefined> {
    const [gift] = await db
      .select()
      .from(giftData)
      .where(eq(giftData.giftCode, code));
    return gift;
  }

  async createGiftData(data: InsertGiftData): Promise<GiftData> {
    const [gift] = await db
      .insert(giftData)
      .values(data)
      .returning();
    return gift;
  }

  async claimGiftData(giftId: string, claimerId: string): Promise<GiftData> {
    const [updated] = await db
      .update(giftData)
      .set({
        status: "claimed",
        recipientUserId: claimerId,
        claimedAt: new Date(),
      })
      .where(eq(giftData.id, giftId))
      .returning();
    return updated;
  }
}
