import { Trophy } from "lucide-react";
import type { TierInfo } from "./types";

export const TIERS: TierInfo[] = [
  { 
    name: "Bronze", 
    icon: Trophy, 
    minReferrals: 0, 
    maxReferrals: 4, 
    bonusMultiplier: 1, 
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    borderColor: "border-orange-300 dark:border-orange-700"
  },
  { 
    name: "Silver", 
    icon: Trophy, 
    minReferrals: 5, 
    maxReferrals: 14, 
    bonusMultiplier: 1.5, 
    color: "text-slate-500 dark:text-slate-300",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
    borderColor: "border-slate-300 dark:border-slate-600"
  },
  { 
    name: "Gold", 
    icon: Trophy, 
    minReferrals: 15, 
    maxReferrals: 29, 
    bonusMultiplier: 2, 
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    borderColor: "border-yellow-400 dark:border-yellow-600"
  },
  { 
    name: "Platinum", 
    icon: Trophy, 
    minReferrals: 30, 
    maxReferrals: 49, 
    bonusMultiplier: 2.5, 
    color: "text-cyan-600 dark:text-cyan-400",
    bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
    borderColor: "border-cyan-400 dark:border-cyan-600"
  },
  { 
    name: "Diamond", 
    icon: Trophy, 
    minReferrals: 50, 
    maxReferrals: null, 
    bonusMultiplier: 3, 
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    borderColor: "border-purple-400 dark:border-purple-600"
  },
];
