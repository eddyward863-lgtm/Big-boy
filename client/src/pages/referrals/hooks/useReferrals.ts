import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { ReferralWithUser, ReferralStats } from "../types";
import { getTier, getNextTier, getProgressToNextTier } from "../utils";

export function useReferrals() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const { data: referrals, isLoading, isError, error, refetch } = useQuery<ReferralWithUser[]>({
    queryKey: ["/api/referrals"],
    enabled: !!user,
    retry: 2,
  });

  const referralCode = (user as any)?.referralCode || "--------";
  const referralLink = `${window.location.origin}/auth/signup?ref=${referralCode}`;

  const copyToClipboard = async (text: string, type: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "link") {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
      toast({
        title: "Copied!",
        description: `Referral ${type} copied to clipboard`,
      });
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy manually",
        variant: "destructive",
      });
    }
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join EKSU Marketplace",
          text: `Sign up on EKSU Campus Marketplace using my referral code: ${referralCode}. Get a welcome bonus when you join!`,
          url: referralLink,
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          copyToClipboard(referralLink, "link");
        }
      }
    } else {
      copyToClipboard(referralLink, "link");
    }
  };

  const pendingReferrals = referrals?.filter(r => !r.bonusPaid) || [];
  const completedReferrals = referrals?.filter(r => r.bonusPaid) || [];
  const referralsWithPurchases = referrals?.filter(r => r.referredUserMadePurchase) || [];

  const totalEarned = completedReferrals.reduce((sum, r) => sum + parseFloat(r.bonusAmount || "0"), 0);
  const totalReferrals = referrals?.length || 0;
  const successfulPurchases = referralsWithPurchases.length;

  const currentTier = getTier(totalReferrals);
  const nextTier = getNextTier(totalReferrals);
  const progressToNextTier = getProgressToNextTier(totalReferrals);
  const referralsNeededForNextTier = nextTier ? nextTier.minReferrals - totalReferrals : 0;

  const stats: ReferralStats = {
    totalReferrals,
    totalEarned,
    successfulPurchases,
    pendingCount: pendingReferrals.length,
  };

  return {
    user,
    authLoading,
    referrals,
    isLoading,
    isError,
    error,
    refetch,
    referralCode,
    referralLink,
    copied,
    copiedCode,
    copyToClipboard,
    shareLink,
    pendingReferrals,
    completedReferrals,
    referralsWithPurchases,
    stats,
    currentTier,
    nextTier,
    progressToNextTier,
    referralsNeededForNextTier,
  };
}
