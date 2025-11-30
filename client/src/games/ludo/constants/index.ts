export const BOARD_SIZE = 15;
export const TOTAL_PATH_LENGTH = 52;
export const HOME_STRETCH_LENGTH = 6;
export const SAFE_ZONES = [0, 8, 13, 21, 26, 34, 39, 47];

export const ANIMATION_TIMINGS = {
  tokenMove: 500,
  diceRoll: 1500,
  diceRollCount: 15,
  captureEffect: 800,
  screenShake: 400,
  confetti: 4000,
  turnTransition: 1200,
  aiMinDelay: 1500,
  aiMaxDelay: 2500,
} as const;

export const TOKEN_COLORS = {
  player: {
    gradient: 'from-red-400 via-red-500 to-red-700',
    gradientDark: 'dark:from-red-500 dark:via-red-600 dark:to-red-800',
    border: 'border-red-800',
    badge: 'from-red-500 to-red-600',
    text: 'text-red-600 dark:text-red-400',
    bg: 'from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/50',
    historyBg: 'bg-red-50 dark:bg-red-950/30 border-l-2 border-red-400',
  },
  ai: {
    gradient: 'from-blue-400 via-blue-500 to-blue-700',
    gradientDark: 'dark:from-blue-500 dark:via-blue-600 dark:to-blue-800',
    border: 'border-blue-800',
    badge: 'from-blue-500 to-blue-600',
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/50',
    historyBg: 'bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-400',
  },
} as const;

export const CONFETTI_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'
];

export const EXPLOSION_COLORS = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#FF8C42'];
