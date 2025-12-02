import { db } from "../../db";
import {
  users,
  follows,
  messages,
  type User,
  type UpsertUser,
  type Follow,
} from "../../../shared/schema";
import { eq, and, desc, sql, or, ilike } from "drizzle-orm";
import { generateReferralCode } from "../utils";

export class UsersStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByReferralCode(referralCode: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.referralCode, referralCode.toUpperCase()));
    return user;
  }

  async generateUniqueReferralCode(): Promise<string> {
    let attempts = 0;
    const maxAttempts = 10;
    
    while (attempts < maxAttempts) {
      const code = generateReferralCode();
      const existing = await this.getUserByReferralCode(code);
      if (!existing) {
        return code;
      }
      attempts++;
    }
    
    throw new Error('Failed to generate unique referral code after max attempts');
  }

  async createUser(
    userData: { email: string; password: string; firstName: string; lastName: string; username?: string; phoneNumber?: string; role?: "buyer" | "seller" | "both" | "admin" },
    onUserCreated: (userId: string) => Promise<void>
  ): Promise<User> {
    const referralCode = await this.generateUniqueReferralCode();
    
    const [user] = await db.insert(users).values({
      ...userData,
      referralCode,
    }).returning();
    
    await onUserCreated(user.id);
    
    return user;
  }

  async upsertUser(
    userData: UpsertUser,
    onNewUserCreated: (userId: string) => Promise<void>
  ): Promise<User> {
    const existing = userData.id ? await this.getUser(userData.id) : undefined;
    const isNewUser = !existing;

    const referralCode = isNewUser ? await this.generateUniqueReferralCode() : undefined;

    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        ...(referralCode && { referralCode }),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (isNewUser) {
      await onNewUserCreated(user.id);
    }

    return user;
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    if (!user) {
      throw new Error(`User ${id} not found`);
    }
    
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async searchUsers(query: string, limit = 10): Promise<Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'username' | 'profileImageUrl'>[]> {
    const searchPattern = `%${query}%`;
    const results = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        username: users.username,
        profileImageUrl: users.profileImageUrl,
      })
      .from(users)
      .where(
        and(
          eq(users.isBanned, false),
          or(
            ilike(users.firstName, searchPattern),
            ilike(users.lastName, searchPattern),
            ilike(users.email, searchPattern),
            ilike(users.username, searchPattern)
          )
        )
      )
      .limit(limit);
    return results;
  }

  async verifyUser(id: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    if (!user) {
      throw new Error(`User ${id} not found`);
    }
    
    return user;
  }

  async banUser(id: string, reason: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isBanned: true, banReason: reason, isActive: false, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    if (!user) {
      throw new Error(`User ${id} not found`);
    }
    
    return user;
  }

  async updateNINVerification(userId: string, ninHash: string, vnin: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        ninHash,
        ninVnin: vnin,
        ninVerified: true,
        ninVerificationDate: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateSocialMedia(userId: string, data: { instagramHandle?: string; tiktokHandle?: string; facebookProfile?: string }): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        ...data,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async awardTrustBadge(userId: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        isTrustedSeller: true,
        trustedSellerSince: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async revokeTrustBadge(userId: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        isTrustedSeller: false,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user;
  }

  async updateUsername(userId: string, username: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ username, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async getSystemAccount(type: string): Promise<User | undefined> {
    const [account] = await db
      .select()
      .from(users)
      .where(eq(users.systemAccountType, type));
    return account;
  }

  async createSystemAccount(data: { email: string; username: string; firstName: string; lastName: string; type: string; bio?: string; profileImageUrl?: string }): Promise<User> {
    const referralCode = await this.generateUniqueReferralCode();
    const [created] = await db.insert(users).values({
      email: data.email,
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      password: 'SYSTEM_ACCOUNT_NO_LOGIN',
      role: 'admin',
      systemAccountType: data.type,
      bio: data.bio,
      profileImageUrl: data.profileImageUrl,
      isVerified: true,
      referralCode,
    }).returning();
    return created;
  }

  async updateUserLocation(userId: string, latitude: string, longitude: string, locationName?: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        latitude, 
        longitude,
        location: locationName ?? undefined,
        lastLocationUpdate: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateUserLocationPrivacy(userId: string, privacy: 'exact' | 'area' | 'hidden'): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ 
        locationPrivacy: privacy,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async getUserLocation(userId: string): Promise<{ latitude: string | null; longitude: string | null; location: string | null; lastLocationUpdate: Date | null; locationPrivacy: string | null } | undefined> {
    const [user] = await db
      .select({
        latitude: users.latitude,
        longitude: users.longitude,
        location: users.location,
        lastLocationUpdate: users.lastLocationUpdate,
        locationPrivacy: users.locationPrivacy,
      })
      .from(users)
      .where(eq(users.id, userId));
    
    if (!user) return undefined;
    
    return {
      latitude: user.latitude,
      longitude: user.longitude,
      location: user.location,
      lastLocationUpdate: user.lastLocationUpdate,
      locationPrivacy: user.locationPrivacy,
    };
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async followUser(followerId: string, followingId: string): Promise<Follow> {
    if (followerId === followingId) {
      throw new Error("Cannot follow yourself");
    }

    const existing = await db
      .select()
      .from(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));

    if (existing.length > 0) {
      return existing[0];
    }

    const [created] = await db
      .insert(follows)
      .values({ followerId, followingId })
      .returning();
    return created;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
  }

  async getFollowers(userId: string): Promise<(Follow & { follower: User })[]> {
    const result = await db
      .select()
      .from(follows)
      .leftJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId))
      .orderBy(desc(follows.createdAt));

    return result.map(r => ({ ...r.follows, follower: r.users! }));
  }

  async getFollowing(userId: string): Promise<(Follow & { following: User })[]> {
    const result = await db
      .select()
      .from(follows)
      .leftJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId))
      .orderBy(desc(follows.createdAt));

    return result.map(r => ({ ...r.follows, following: r.users! }));
  }

  async getFollowerCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followingId, userId));
    return result[0]?.count || 0;
  }

  async getFollowingCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followerId, userId));
    return result[0]?.count || 0;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
    return result.length > 0;
  }

  async incrementProfileViews(userId: string): Promise<number> {
    const [user] = await db
      .update(users)
      .set({
        profileViewsCount: sql`COALESCE(${users.profileViewsCount}, 0) + 1`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning({ profileViewsCount: users.profileViewsCount });
    
    return user?.profileViewsCount || 0;
  }

  async getProfileStats(userId: string): Promise<{ likesReceivedCount: number; profileViewsCount: number }> {
    const [user] = await db
      .select({
        likesReceivedCount: users.likesReceivedCount,
        profileViewsCount: users.profileViewsCount,
      })
      .from(users)
      .where(eq(users.id, userId));
    
    return {
      likesReceivedCount: user?.likesReceivedCount || 0,
      profileViewsCount: user?.profileViewsCount || 0,
    };
  }

  async autoFollowSystemUserAndSendWelcomeDM(
    userId: string,
    createMessage: (message: { senderId: string; receiverId: string; content: string }) => Promise<any>
  ): Promise<void> {
    try {
      const systemUserId = process.env.SYSTEM_WELCOME_USER_ID;
      if (!systemUserId) {
        console.log('SYSTEM_WELCOME_USER_ID not configured, skipping auto-follow and welcome DM');
        return;
      }
      
      const systemUser = await this.getUser(systemUserId);
      if (!systemUser) {
        console.log(`System user ${systemUserId} not found, skipping auto-follow and welcome DM`);
        return;
      }
      
      try {
        await this.followUser(userId, systemUserId);
        console.log(`User ${userId} now follows system user ${systemUserId}`);
      } catch (error) {
        console.log(`Could not auto-follow system user: ${error}`);
      }
      
      const welcomeMessage = "Welcome to the family! Check out 'The Plug' for campus gist and verify your account to start selling. Stay safe and only pay through the EKSU Marketplace Wallet!";
      
      await createMessage({
        senderId: systemUserId,
        receiverId: userId,
        content: welcomeMessage,
      });
      console.log(`Welcome DM sent to user ${userId}`);
      
    } catch (error) {
      console.error('Error in autoFollowSystemUserAndSendWelcomeDM:', error);
    }
  }
}
