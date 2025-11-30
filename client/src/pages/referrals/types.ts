import type { Referral } from "@shared/schema";
import type { LucideIcon } from "lucide-react";

export interface ReferralWithUser extends Referral {
  referredUserMadePurchase?: boolean;
  referredUser?: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    profileImageUrl: string | null;
  };
}

export interface TierInfo {
  name: string;
  icon: LucideIcon;
  minReferrals: number;
  maxReferrals: number | null;
  bonusMultiplier: number;
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface ReferralStats {
  totalReferrals: number;
  totalEarned: number;
  successfulPurchases: number;
  pendingCount: number;
}
