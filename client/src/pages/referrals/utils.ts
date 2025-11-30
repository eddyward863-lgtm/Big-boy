import { TIERS } from "./constants";
import type { TierInfo } from "./types";

export function getTier(referralCount: number): TierInfo {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (referralCount >= TIERS[i].minReferrals) {
      return TIERS[i];
    }
  }
  return TIERS[0];
}

export function getNextTier(referralCount: number): TierInfo | null {
  const currentTier = getTier(referralCount);
  const currentIndex = TIERS.findIndex(t => t.name === currentTier.name);
  if (currentIndex < TIERS.length - 1) {
    return TIERS[currentIndex + 1];
  }
  return null;
}

export function getProgressToNextTier(referralCount: number): number {
  const currentTier = getTier(referralCount);
  const nextTier = getNextTier(referralCount);
  
  if (!nextTier) return 100;
  
  const progressInCurrentTier = referralCount - currentTier.minReferrals;
  const totalInCurrentTier = nextTier.minReferrals - currentTier.minReferrals;
  
  return Math.min((progressInCurrentTier / totalInCurrentTier) * 100, 100);
}
