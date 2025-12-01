import { db } from "../../db";
import { emailVerificationTokens, users } from "../../../shared/schema";
import { eq, and, gt } from "drizzle-orm";
import crypto from "crypto";

export class EmailVerificationStorage {
  async createEmailVerificationToken(userId: string): Promise<{ token: string; code: string }> {
    const token = crypto.randomBytes(32).toString("hex");
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.delete(emailVerificationTokens)
      .where(eq(emailVerificationTokens.userId, userId));

    await db.insert(emailVerificationTokens).values({
      userId,
      token,
      code,
      expiresAt,
      isUsed: false,
    });

    return { token, code };
  }

  async verifyEmailToken(token: string): Promise<boolean> {
    const [record] = await db
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.token, token),
          eq(emailVerificationTokens.isUsed, false),
          gt(emailVerificationTokens.expiresAt, new Date())
        )
      );

    if (!record) {
      return false;
    }

    await db
      .update(emailVerificationTokens)
      .set({ isUsed: true })
      .where(eq(emailVerificationTokens.id, record.id));

    await db
      .update(users)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(users.id, record.userId));

    return true;
  }

  async verifyEmailCode(userId: string, code: string): Promise<boolean> {
    const [record] = await db
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.userId, userId),
          eq(emailVerificationTokens.code, code),
          eq(emailVerificationTokens.isUsed, false),
          gt(emailVerificationTokens.expiresAt, new Date())
        )
      );

    if (!record) {
      return false;
    }

    await db
      .update(emailVerificationTokens)
      .set({ isUsed: true })
      .where(eq(emailVerificationTokens.id, record.id));

    await db
      .update(users)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(users.id, userId));

    return true;
  }

  async markUserEmailVerified(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async isUserEmailVerified(userId: string): Promise<boolean> {
    const [user] = await db
      .select({ emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.id, userId));

    return user?.emailVerified ?? false;
  }
}

export const emailVerificationStorage = new EmailVerificationStorage();
