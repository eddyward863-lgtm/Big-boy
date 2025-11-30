export const FAKE_PLAYER_NAMES = [
  "CryptoKing", "LuckyBet", "DiamondHands", "MoonWalker", "RiskTaker",
  "GoldenEagle", "HighRoller", "SmartPlayer", "QuickCash", "BetMaster",
  "WinStreak", "FastMoney", "ProGamer", "ChillPlayer", "HotShot",
  "BigWinner", "SafeBet", "TopDog", "CashFlow", "RocketMan"
];

export const PLAYER_AVATARS = ["T", "R", "D", "G", "S", "X", "F", "C", "P", "K"];

export const HOUSE_EDGE = 0.03;
export const MAX_CRASH_POINT = 1000;
export const MIN_CRASH_POINT = 1.0;

export const COUNTDOWN_DURATION = 3;
export const BETTING_TIMER_DURATION = 5;
export const FAKE_PLAYERS_COUNT_MIN = 5;
export const FAKE_PLAYERS_COUNT_MAX = 12;

export const MULTIPLIER_UPDATE_INTERVAL = 50;
export const MULTIPLIER_GROWTH_RATE = 0.06;

export const MULTIPLIER_THRESHOLDS = {
  LOW: 1.5,
  MEDIUM: 2.0,
  HIGH: 3.0,
  VERY_HIGH: 5.0,
  EXTREME: 10.0
} as const;

export const getCrashPointColor = (crashPoint: number): string => {
  if (crashPoint < MULTIPLIER_THRESHOLDS.LOW) return "bg-red-500/20 text-red-600 dark:text-red-400";
  if (crashPoint < MULTIPLIER_THRESHOLDS.MEDIUM) return "bg-orange-500/20 text-orange-600 dark:text-orange-400";
  if (crashPoint < MULTIPLIER_THRESHOLDS.HIGH) return "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400";
  if (crashPoint < MULTIPLIER_THRESHOLDS.VERY_HIGH) return "bg-green-500/20 text-green-600 dark:text-green-400";
  if (crashPoint < MULTIPLIER_THRESHOLDS.EXTREME) return "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400";
  return "bg-purple-500/20 text-purple-600 dark:text-purple-400";
};

export const getMultiplierColor = (multiplier: number): string => {
  if (multiplier < MULTIPLIER_THRESHOLDS.LOW) return "text-foreground";
  if (multiplier < MULTIPLIER_THRESHOLDS.MEDIUM) return "text-yellow-500";
  if (multiplier < MULTIPLIER_THRESHOLDS.HIGH) return "text-orange-500";
  if (multiplier < MULTIPLIER_THRESHOLDS.VERY_HIGH) return "text-green-500";
  if (multiplier < MULTIPLIER_THRESHOLDS.EXTREME) return "text-emerald-500";
  return "text-purple-500";
};

export const formatMultiplier = (value: number): string => {
  return value.toFixed(2) + "x";
};

export const COUNTDOWN_COLORS = ['text-red-500', 'text-yellow-500', 'text-green-500', 'text-green-400'];
export const COUNTDOWN_LABELS = ['3', '2', '1', 'GO!'];
