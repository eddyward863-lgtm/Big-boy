import { db } from "../../db";
import {
  platformSettings,
  kycVerifications,
  kycVerificationLogs,
  announcements,
  announcementReads,
  sponsoredAds,
  userSettings,
  users,
  type PlatformSetting,
  type KycVerification,
  type Announcement,
  type InsertAnnouncement,
  type AnnouncementRead,
  type SponsoredAd,
  type InsertSponsoredAd,
  type UserSettings,
} from "../../../shared/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";

export class AdminStorage {
  async getAllPlatformSettings(): Promise<PlatformSetting[]> {
    return await db.select().from(platformSettings);
  }

  async getPlatformSetting(key: string): Promise<PlatformSetting | undefined> {
    const [setting] = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, key));
    return setting;
  }

  async updatePlatformSetting(key: string, value: string, updatedBy?: string): Promise<PlatformSetting> {
    const existing = await this.getPlatformSetting(key);
    
    if (existing) {
      const [updated] = await db
        .update(platformSettings)
        .set({ value, updatedAt: new Date(), updatedBy: updatedBy || null })
        .where(eq(platformSettings.key, key))
        .returning();
      return updated;
    }
    
    const [created] = await db
      .insert(platformSettings)
      .values({ key, value, updatedBy: updatedBy || null })
      .returning();
    return created;
  }

  async createKycVerification(userId: string, documentType: "nin" | "bvn" | "drivers_license" | "passport" | "student_id" = "nin"): Promise<KycVerification> {
    const existing = await this.getKycVerification(userId);
    if (existing) {
      return existing;
    }
    
    const [verification] = await db
      .insert(kycVerifications)
      .values({ userId, documentType })
      .returning();
    return verification;
  }

  async getKycVerification(userId: string): Promise<KycVerification | undefined> {
    const [verification] = await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.userId, userId))
      .orderBy(desc(kycVerifications.createdAt));
    return verification;
  }

  async getKycVerificationById(id: string): Promise<KycVerification | undefined> {
    const [verification] = await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.id, id));
    return verification;
  }

  async updateKycVerification(id: string, data: Partial<KycVerification>): Promise<KycVerification> {
    const [updated] = await db
      .update(kycVerifications)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(kycVerifications.id, id))
      .returning();
    return updated;
  }

  async getPendingKycVerifications(): Promise<KycVerification[]> {
    return await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.status, "pending"))
      .orderBy(kycVerifications.createdAt);
  }

  async getUserKycVerifications(userId: string): Promise<KycVerification[]> {
    return await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.userId, userId))
      .orderBy(desc(kycVerifications.createdAt));
  }

  async createKycLog(data: {
    verificationId: string;
    action: string;
    previousStatus?: "pending" | "in_review" | "approved" | "rejected" | "expired";
    newStatus?: "pending" | "in_review" | "approved" | "rejected" | "expired";
    performedBy?: string;
    notes?: string;
    metadata?: any;
  }): Promise<void> {
    await db.insert(kycVerificationLogs).values({
      verificationId: data.verificationId,
      action: data.action,
      previousStatus: data.previousStatus,
      newStatus: data.newStatus,
      performedBy: data.performedBy,
      notes: data.notes,
      metadata: data.metadata,
    });
  }

  async getActiveAnnouncements(): Promise<Announcement[]> {
    const now = new Date();
    return await db
      .select()
      .from(announcements)
      .where(
        and(
          eq(announcements.isActive, true),
          or(
            sql`${announcements.expiresAt} IS NULL`,
            sql`${announcements.expiresAt} > ${now}`
          )
        )
      )
      .orderBy(desc(announcements.priority), desc(announcements.createdAt));
  }

  async getAnnouncement(id: string): Promise<Announcement | undefined> {
    const [announcement] = await db
      .select()
      .from(announcements)
      .where(eq(announcements.id, id));
    return announcement;
  }

  async createAnnouncement(data: InsertAnnouncement): Promise<Announcement> {
    const [announcement] = await db.insert(announcements).values(data).returning();
    return announcement;
  }

  async updateAnnouncement(id: string, data: Partial<Announcement>): Promise<Announcement> {
    const [updated] = await db
      .update(announcements)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(announcements.id, id))
      .returning();
    return updated;
  }

  async deleteAnnouncement(id: string): Promise<void> {
    await db.delete(announcements).where(eq(announcements.id, id));
  }

  async markAnnouncementAsRead(userId: string, announcementId: string): Promise<AnnouncementRead> {
    const [existing] = await db
      .select()
      .from(announcementReads)
      .where(
        and(
          eq(announcementReads.userId, userId),
          eq(announcementReads.announcementId, announcementId)
        )
      );
    
    if (existing) return existing;
    
    const [read] = await db
      .insert(announcementReads)
      .values({ userId, announcementId })
      .returning();
    
    return read;
  }

  async getUserAnnouncementReads(userId: string): Promise<AnnouncementRead[]> {
    return await db
      .select()
      .from(announcementReads)
      .where(eq(announcementReads.userId, userId));
  }

  async isAnnouncementRead(userId: string, announcementId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(announcementReads)
      .where(
        and(
          eq(announcementReads.userId, userId),
          eq(announcementReads.announcementId, announcementId)
        )
      );
    return !!result;
  }

  async getActiveSponsoredAds(type?: string): Promise<SponsoredAd[]> {
    const now = new Date();
    
    if (type) {
      return await db
        .select()
        .from(sponsoredAds)
        .where(
          and(
            eq(sponsoredAds.status, "active"),
            eq(sponsoredAds.type, type as any),
            or(
              sql`${sponsoredAds.startDate} IS NULL`,
              sql`${sponsoredAds.startDate} <= ${now}`
            ),
            or(
              sql`${sponsoredAds.endDate} IS NULL`,
              sql`${sponsoredAds.endDate} >= ${now}`
            ),
            sql`CAST(${sponsoredAds.spent} AS DECIMAL) < CAST(${sponsoredAds.budget} AS DECIMAL)`
          )
        )
        .orderBy(desc(sponsoredAds.createdAt));
    }
    
    return await db
      .select()
      .from(sponsoredAds)
      .where(
        and(
          eq(sponsoredAds.status, "active"),
          or(
            sql`${sponsoredAds.startDate} IS NULL`,
            sql`${sponsoredAds.startDate} <= ${now}`
          ),
          or(
            sql`${sponsoredAds.endDate} IS NULL`,
            sql`${sponsoredAds.endDate} >= ${now}`
          ),
          sql`CAST(${sponsoredAds.spent} AS DECIMAL) < CAST(${sponsoredAds.budget} AS DECIMAL)`
        )
      )
      .orderBy(desc(sponsoredAds.createdAt));
  }

  async createSponsoredAd(data: InsertSponsoredAd): Promise<SponsoredAd> {
    const [ad] = await db.insert(sponsoredAds).values(data).returning();
    return ad;
  }

  async recordAdImpression(adId: string): Promise<void> {
    await db
      .update(sponsoredAds)
      .set({
        impressions: sql`${sponsoredAds.impressions} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(sponsoredAds.id, adId));
  }

  async recordAdClick(adId: string): Promise<void> {
    await db
      .update(sponsoredAds)
      .set({
        clicks: sql`${sponsoredAds.clicks} + 1`,
        spent: sql`CAST(${sponsoredAds.spent} AS DECIMAL) + COALESCE(CAST(${sponsoredAds.cpc} AS DECIMAL), 0)`,
        updatedAt: new Date(),
      })
      .where(eq(sponsoredAds.id, adId));
  }

  async getOrCreateUserSettings(userId: string): Promise<UserSettings> {
    const [existing] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    
    if (existing) {
      return existing;
    }
    
    const [settings] = await db
      .insert(userSettings)
      .values({ userId })
      .returning();
    return settings;
  }

  async updateUserSettings(userId: string, data: Partial<UserSettings>): Promise<UserSettings> {
    const settings = await this.getOrCreateUserSettings(userId);
    
    const [updated] = await db
      .update(userSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userSettings.id, settings.id))
      .returning();
    return updated;
  }

  async requestAccountDeletion(userId: string): Promise<UserSettings> {
    const settings = await this.getOrCreateUserSettings(userId);
    const now = new Date();
    
    const [updated] = await db
      .update(userSettings)
      .set({
        preferences: { 
          ...((settings.preferences as object) || {}),
          deletionRequestedAt: now.toISOString(),
          deletionScheduledFor: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        updatedAt: now,
      })
      .where(eq(userSettings.id, settings.id))
      .returning();
    return updated;
  }

  async cancelAccountDeletion(userId: string): Promise<UserSettings> {
    const settings = await this.getOrCreateUserSettings(userId);
    const now = new Date();
    
    const currentPrefs = (settings.preferences as Record<string, any>) || {};
    const { deletionRequestedAt, deletionScheduledFor, ...restPrefs } = currentPrefs;
    
    const [updated] = await db
      .update(userSettings)
      .set({
        preferences: {
          ...restPrefs,
          deletionCancelledAt: now.toISOString(),
        },
        updatedAt: now,
      })
      .where(eq(userSettings.id, settings.id))
      .returning();
    return updated;
  }
}
