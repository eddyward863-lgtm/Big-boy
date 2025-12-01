import { sql } from "drizzle-orm";
import {
  index,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from '../auth/users.schema';
import { products } from '../products/products.schema';

export const studentVerificationStatusEnum = pgEnum("student_verification_status", ["pending", "approved", "rejected"]);

export const badgeTypeEnum = pgEnum("badge_type", [
  "student_verified",
  "trusted_buyer_bronze",
  "trusted_buyer_silver",
  "trusted_buyer_gold",
  "trusted_seller_bronze",
  "trusted_seller_silver",
  "trusted_seller_gold",
  "authenticated_seller"
]);

export const productAuthenticationStatusEnum = pgEnum("product_authentication_status", ["pending", "verified", "rejected"]);

export const studentVerificationRequests = pgTable("student_verification_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: studentVerificationStatusEnum("status").default("pending"),
  studentIdNumber: varchar("student_id_number", { length: 50 }),
  department: varchar("department", { length: 100 }),
  level: varchar("level", { length: 20 }),
  frontImageUrl: text("front_image_url"),
  backImageUrl: text("back_image_url"),
  selfieUrl: text("selfie_url"),
  adminReviewerId: varchar("admin_reviewer_id").references(() => users.id, { onDelete: "set null" }),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
}, (table) => [
  index("idx_student_verification_user").on(table.userId),
  index("idx_student_verification_status").on(table.status),
  index("idx_student_verification_created").on(table.createdAt),
]);

export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  badgeType: badgeTypeEnum("badge_type").notNull(),
  earnedAt: timestamp("earned_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_user_badges_user").on(table.userId),
  index("idx_user_badges_type").on(table.badgeType),
  index("idx_user_badges_active").on(table.isActive),
]);

export const productAuthentications = pgTable("product_authentications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  requesterId: varchar("requester_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: productAuthenticationStatusEnum("status").default("pending"),
  verificationMethod: varchar("verification_method", { length: 100 }),
  verificationNotes: text("verification_notes"),
  verifiedAt: timestamp("verified_at"),
  verifierId: varchar("verifier_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_product_auth_product").on(table.productId),
  index("idx_product_auth_requester").on(table.requesterId),
  index("idx_product_auth_status").on(table.status),
]);

export const insertStudentVerificationSchema = createInsertSchema(studentVerificationRequests).omit({
  id: true,
  status: true,
  adminReviewerId: true,
  adminNote: true,
  createdAt: true,
  reviewedAt: true,
});

export const submitStudentVerificationSchema = z.object({
  studentIdNumber: z.string().min(1, "Student ID number is required"),
  department: z.string().min(1, "Department is required"),
  level: z.string().min(1, "Level is required"),
  frontImageUrl: z.string().min(1, "Front image of student ID is required"),
  backImageUrl: z.string().optional(),
  selfieUrl: z.string().min(1, "Selfie image is required"),
});

export const reviewStudentVerificationSchema = z.object({
  note: z.string().max(500).optional(),
});

export const rejectStudentVerificationSchema = z.object({
  reason: z.string().min(1, "Rejection reason is required").max(500),
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  earnedAt: true,
});

export const insertProductAuthenticationSchema = createInsertSchema(productAuthentications).omit({
  id: true,
  status: true,
  verifiedAt: true,
  verifierId: true,
  createdAt: true,
  updatedAt: true,
});

export const submitProductAuthenticationSchema = z.object({
  verificationMethod: z.string().optional(),
  verificationNotes: z.string().optional(),
});

export const updateProductAuthenticationSchema = z.object({
  status: z.enum(["pending", "verified", "rejected"]),
  verificationNotes: z.string().optional(),
});

export type StudentVerificationRequest = typeof studentVerificationRequests.$inferSelect;
export type InsertStudentVerification = z.infer<typeof insertStudentVerificationSchema>;
export type SubmitStudentVerification = z.infer<typeof submitStudentVerificationSchema>;

export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type BadgeType = typeof badgeTypeEnum.enumValues[number];

export type ProductAuthentication = typeof productAuthentications.$inferSelect;
export type InsertProductAuthentication = z.infer<typeof insertProductAuthenticationSchema>;
export type SubmitProductAuthentication = z.infer<typeof submitProductAuthenticationSchema>;
