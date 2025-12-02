/**
 * PROFESSIONAL LUDO GAME - COMPREHENSIVE CONSTANTS
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains all constants for board layout, colors, animations,
 * timing, scoring, AI, and game rules.
 * Total: 600+ lines of comprehensive constants
 */

import type { 
  Position, 
  PlayerColor, 
  BoardTheme, 
  TokenStyle, 
  DiceStyle,
  ConfettiConfig,
  ScreenShakeConfig,
  GameSettings,
  AIDifficulty
} from '../types';

// =============================================================================
// BOARD LAYOUT CONSTANTS
// =============================================================================

/** Board dimensions */
export const BOARD_SIZE = 15;
export const CELL_SIZE = 100 / BOARD_SIZE;
export const BOARD_PADDING = 2;

/** Path lengths */
export const TOTAL_PATH_LENGTH = 52;
export const HOME_STRETCH_LENGTH = 6;
export const MAX_POSITION = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
export const HOME_BASE_POSITION = -1;
export const FINISHED_POSITION = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;

/** Safe zone positions on the main path (0-51) */
export const SAFE_ZONES: readonly number[] = [0, 8, 13, 21, 26, 34, 39, 47];

/** Starting positions for each player on the main path */
export const PLAYER_START_POSITIONS: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

/** Home base positions for each color (4 tokens each) */
export const HOME_BASE_POSITIONS: Record<PlayerColor, Position[]> = {
  red: [
    { x: 1.5, y: 10.5 },
    { x: 3.5, y: 10.5 },
    { x: 1.5, y: 12.5 },
    { x: 3.5, y: 12.5 },
  ],
  green: [
    { x: 1.5, y: 1.5 },
    { x: 3.5, y: 1.5 },
    { x: 1.5, y: 3.5 },
    { x: 3.5, y: 3.5 },
  ],
  yellow: [
    { x: 10.5, y: 10.5 },
    { x: 12.5, y: 10.5 },
    { x: 10.5, y: 12.5 },
    { x: 12.5, y: 12.5 },
  ],
  blue: [
    { x: 10.5, y: 1.5 },
    { x: 12.5, y: 1.5 },
    { x: 10.5, y: 3.5 },
    { x: 12.5, y: 3.5 },
  ],
};

/** Home stretch entry positions */
export const HOME_STRETCH_ENTRY: Record<PlayerColor, number> = {
  red: 51,
  green: 12,
  yellow: 25,
  blue: 38,
};

/** Home stretch cell positions for each color */
export const HOME_STRETCH_POSITIONS: Record<PlayerColor, Position[]> = {
  red: [
    { x: 7, y: 13 },
    { x: 7, y: 12 },
    { x: 7, y: 11 },
    { x: 7, y: 10 },
    { x: 7, y: 9 },
    { x: 7, y: 8 },
  ],
  green: [
    { x: 1, y: 7 },
    { x: 2, y: 7 },
    { x: 3, y: 7 },
    { x: 4, y: 7 },
    { x: 5, y: 7 },
    { x: 6, y: 7 },
  ],
  yellow: [
    { x: 13, y: 7 },
    { x: 12, y: 7 },
    { x: 11, y: 7 },
    { x: 10, y: 7 },
    { x: 9, y: 7 },
    { x: 8, y: 7 },
  ],
  blue: [
    { x: 7, y: 1 },
    { x: 7, y: 2 },
    { x: 7, y: 3 },
    { x: 7, y: 4 },
    { x: 7, y: 5 },
    { x: 7, y: 6 },
  ],
};

/** Main path coordinates (52 cells) - clockwise from red start */
export const MAIN_PATH: readonly Position[] = [
  { x: 6, y: 13 },  // 0 - Red start (safe)
  { x: 6, y: 12 },  // 1
  { x: 6, y: 11 },  // 2
  { x: 6, y: 10 },  // 3
  { x: 6, y: 9 },   // 4
  { x: 5, y: 8 },   // 5
  { x: 4, y: 8 },   // 6
  { x: 3, y: 8 },   // 7
  { x: 2, y: 8 },   // 8 (safe)
  { x: 1, y: 8 },   // 9
  { x: 0, y: 8 },   // 10
  { x: 0, y: 7 },   // 11
  { x: 0, y: 6 },   // 12
  { x: 1, y: 6 },   // 13 - Green start (safe)
  { x: 2, y: 6 },   // 14
  { x: 3, y: 6 },   // 15
  { x: 4, y: 6 },   // 16
  { x: 5, y: 6 },   // 17
  { x: 6, y: 5 },   // 18
  { x: 6, y: 4 },   // 19
  { x: 6, y: 3 },   // 20
  { x: 6, y: 2 },   // 21 (safe)
  { x: 6, y: 1 },   // 22
  { x: 6, y: 0 },   // 23
  { x: 7, y: 0 },   // 24
  { x: 8, y: 0 },   // 25
  { x: 8, y: 1 },   // 26 - Yellow start (safe)
  { x: 8, y: 2 },   // 27
  { x: 8, y: 3 },   // 28
  { x: 8, y: 4 },   // 29
  { x: 8, y: 5 },   // 30
  { x: 9, y: 6 },   // 31
  { x: 10, y: 6 },  // 32
  { x: 11, y: 6 },  // 33
  { x: 12, y: 6 },  // 34 (safe)
  { x: 13, y: 6 },  // 35
  { x: 14, y: 6 },  // 36
  { x: 14, y: 7 },  // 37
  { x: 14, y: 8 },  // 38
  { x: 13, y: 8 },  // 39 - Blue start (safe)
  { x: 12, y: 8 },  // 40
  { x: 11, y: 8 },  // 41
  { x: 10, y: 8 },  // 42
  { x: 9, y: 8 },   // 43
  { x: 8, y: 9 },   // 44
  { x: 8, y: 10 },  // 45
  { x: 8, y: 11 },  // 46
  { x: 8, y: 12 },  // 47 (safe)
  { x: 8, y: 13 },  // 48
  { x: 8, y: 14 },  // 49
  { x: 7, y: 14 },  // 50
  { x: 6, y: 14 },  // 51
];

/** Center home position */
export const CENTER_HOME: Position = { x: 7, y: 7 };

/** Quadrant positions (corners) */
export const QUADRANT_POSITIONS: Record<PlayerColor, { x: number; y: number; width: number; height: number }> = {
  red: { x: 0, y: 9, width: 6, height: 6 },
  green: { x: 0, y: 0, width: 6, height: 6 },
  yellow: { x: 9, y: 9, width: 6, height: 6 },
  blue: { x: 9, y: 0, width: 6, height: 6 },
};

// =============================================================================
// COLOR CONFIGURATIONS
// =============================================================================

/** Player color configurations */
export const PLAYER_COLORS: Record<PlayerColor, {
  primary: string;
  secondary: string;
  accent: string;
  light: string;
  dark: string;
  gradient: string;
  gradientDark: string;
  border: string;
  text: string;
  textDark: string;
  bg: string;
  bgDark: string;
  shadow: string;
  glow: string;
  historyBg: string;
  historyBgDark: string;
}> = {
  red: {
    primary: '#ef4444',
    secondary: '#dc2626',
    accent: '#fca5a5',
    light: '#fef2f2',
    dark: '#7f1d1d',
    gradient: 'from-red-400 via-red-500 to-red-700',
    gradientDark: 'dark:from-red-500 dark:via-red-600 dark:to-red-800',
    border: 'border-red-800',
    text: 'text-red-600',
    textDark: 'dark:text-red-400',
    bg: 'from-red-100 to-red-200',
    bgDark: 'dark:from-red-900/50 dark:to-red-800/50',
    shadow: 'rgba(239, 68, 68, 0.4)',
    glow: 'rgba(239, 68, 68, 0.6)',
    historyBg: 'bg-red-50',
    historyBgDark: 'dark:bg-red-950/30',
  },
  green: {
    primary: '#22c55e',
    secondary: '#16a34a',
    accent: '#86efac',
    light: '#f0fdf4',
    dark: '#14532d',
    gradient: 'from-green-400 via-green-500 to-green-700',
    gradientDark: 'dark:from-green-500 dark:via-green-600 dark:to-green-800',
    border: 'border-green-800',
    text: 'text-green-600',
    textDark: 'dark:text-green-400',
    bg: 'from-green-100 to-green-200',
    bgDark: 'dark:from-green-900/50 dark:to-green-800/50',
    shadow: 'rgba(34, 197, 94, 0.4)',
    glow: 'rgba(34, 197, 94, 0.6)',
    historyBg: 'bg-green-50',
    historyBgDark: 'dark:bg-green-950/30',
  },
  yellow: {
    primary: '#eab308',
    secondary: '#ca8a04',
    accent: '#fef08a',
    light: '#fefce8',
    dark: '#713f12',
    gradient: 'from-yellow-400 via-yellow-500 to-yellow-600',
    gradientDark: 'dark:from-yellow-500 dark:via-yellow-600 dark:to-yellow-700',
    border: 'border-yellow-700',
    text: 'text-yellow-600',
    textDark: 'dark:text-yellow-400',
    bg: 'from-yellow-100 to-yellow-200',
    bgDark: 'dark:from-yellow-900/50 dark:to-yellow-800/50',
    shadow: 'rgba(234, 179, 8, 0.4)',
    glow: 'rgba(234, 179, 8, 0.6)',
    historyBg: 'bg-yellow-50',
    historyBgDark: 'dark:bg-yellow-950/30',
  },
  blue: {
    primary: '#3b82f6',
    secondary: '#2563eb',
    accent: '#93c5fd',
    light: '#eff6ff',
    dark: '#1e3a8a',
    gradient: 'from-blue-400 via-blue-500 to-blue-700',
    gradientDark: 'dark:from-blue-500 dark:via-blue-600 dark:to-blue-800',
    border: 'border-blue-800',
    text: 'text-blue-600',
    textDark: 'dark:text-blue-400',
    bg: 'from-blue-100 to-blue-200',
    bgDark: 'dark:from-blue-900/50 dark:to-blue-800/50',
    shadow: 'rgba(59, 130, 246, 0.4)',
    glow: 'rgba(59, 130, 246, 0.6)',
    historyBg: 'bg-blue-50',
    historyBgDark: 'dark:bg-blue-950/30',
  },
};

/** Board theme configurations */
export const BOARD_THEMES: Record<BoardTheme, {
  background: string;
  border: string;
  pathCell: string;
  pathCellDark: string;
  woodGrain: string;
  accent: string;
}> = {
  classic: {
    background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 15%, #8B4513 30%, #CD853F 50%, #8B4513 70%, #A0522D 85%, #8B4513 100%)',
    border: 'linear-gradient(135deg, #FFD700 0%, #DAA520 25%, #FFD700 50%, #B8860B 75%, #FFD700 100%)',
    pathCell: 'bg-amber-50',
    pathCellDark: 'dark:bg-amber-100',
    woodGrain: 'rgba(139, 69, 19, 0.1)',
    accent: '#FFD700',
  },
  modern: {
    background: 'linear-gradient(135deg, #1f2937 0%, #374151 50%, #1f2937 100%)',
    border: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #6366f1 100%)',
    pathCell: 'bg-gray-100',
    pathCellDark: 'dark:bg-gray-800',
    woodGrain: 'rgba(99, 102, 241, 0.05)',
    accent: '#8b5cf6',
  },
  wooden: {
    background: 'linear-gradient(135deg, #5D4E37 0%, #8B7355 25%, #5D4E37 50%, #A0826D 75%, #5D4E37 100%)',
    border: 'linear-gradient(135deg, #C4A35A 0%, #D4AF37 50%, #C4A35A 100%)',
    pathCell: 'bg-amber-100',
    pathCellDark: 'dark:bg-amber-200',
    woodGrain: 'rgba(93, 78, 55, 0.15)',
    accent: '#D4AF37',
  },
  marble: {
    background: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 25%, #f5f5f5 50%, #d0d0d0 75%, #f5f5f5 100%)',
    border: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 50%, #9ca3af 100%)',
    pathCell: 'bg-white',
    pathCellDark: 'dark:bg-gray-100',
    woodGrain: 'rgba(0, 0, 0, 0.02)',
    accent: '#6b7280',
  },
  neon: {
    background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #0f0f23 100%)',
    border: 'linear-gradient(135deg, #00ff88 0%, #00d4ff 50%, #ff00ff 100%)',
    pathCell: 'bg-gray-900/50',
    pathCellDark: 'dark:bg-gray-900/80',
    woodGrain: 'transparent',
    accent: '#00ff88',
  },
  royal: {
    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 25%, #1e1b4b 50%, #3730a3 75%, #1e1b4b 100%)',
    border: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 25%, #fbbf24 50%, #d97706 75%, #fbbf24 100%)',
    pathCell: 'bg-indigo-100',
    pathCellDark: 'dark:bg-indigo-900/30',
    woodGrain: 'rgba(79, 70, 229, 0.1)',
    accent: '#fbbf24',
  },
};

/** Confetti colors */
export const CONFETTI_COLORS: readonly string[] = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', 
  '#DDA0DD', '#98D8C8', '#FFB347', '#87CEEB', '#F0E68C',
  '#FF69B4', '#00CED1', '#FFD700', '#98FB98', '#DDA0DD',
];

/** Explosion colors */
export const EXPLOSION_COLORS: readonly string[] = [
  '#FF6B6B', '#FFE66D', '#4ECDC4', '#FF8C42', '#FF4757',
  '#FFA502', '#2ED573', '#1E90FF', '#FF6348', '#FFDD59',
];

/** Dice face colors */
export const DICE_COLORS = {
  background: '#FFFEF0',
  backgroundDark: '#F5F5DC',
  dots: '#1a1a1a',
  dotsDark: '#0a0a0a',
  border: '#e5e5e5',
  borderDark: '#d4d4d4',
  shadow: 'rgba(0, 0, 0, 0.2)',
  highlight: 'rgba(255, 255, 255, 0.6)',
};

// =============================================================================
// ANIMATION TIMING CONSTANTS
// =============================================================================

export const ANIMATION_TIMINGS = {
  /** Token movement animation duration */
  tokenMove: 400,
  tokenMovePerCell: 80,
  tokenBounce: 150,
  
  /** Dice roll animation */
  diceRoll: 1500,
  diceRollMin: 1200,
  diceRollMax: 2000,
  diceRollFrames: 20,
  diceRollCount: 10,
  diceBounce: 300,
  
  /** Capture effects */
  captureExplosion: 600,
  captureTrail: 400,
  capturedTokenFly: 800,
  captureEffect: 600,
  
  /** Screen effects */
  screenShake: 400,
  screenShakeIntensity: 4,
  
  /** Celebration effects */
  confetti: 4000,
  confettiParticles: 100,
  victoryAnimation: 3000,
  
  /** Turn transitions */
  turnTransition: 1000,
  messageDisplay: 2000,
  
  /** AI delays */
  aiMinDelay: 1500,
  aiMaxDelay: 2500,
  aiThinkingPulse: 800,
  
  /** UI animations */
  fadeIn: 200,
  fadeOut: 150,
  slideIn: 300,
  slideOut: 200,
  scale: 200,
  pulse: 600,
  
  /** Game flow */
  vsScreenDuration: 3000,
  countdownTick: 1000,
  gameOverDelay: 1500,
  
  /** Misc */
  debounce: 100,
  throttle: 50,
} as const;

/** Easing functions */
export const EASING = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  elastic: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  smooth: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
} as const;

// =============================================================================
// GAME RULES CONSTANTS
// =============================================================================

export const GAME_RULES = {
  /** Number of tokens per player */
  tokensPerPlayer: 4,
  
  /** Dice value required to leave home base */
  exitDiceValue: 6,
  
  /** Maximum consecutive sixes before forfeiting turn */
  maxConsecutiveSixes: 3,
  
  /** Whether landing on opponent sends them home */
  captureEnabled: true,
  
  /** Whether safe zones protect from capture */
  safeZonesEnabled: true,
  
  /** Whether exact roll is needed to enter center home */
  exactRollToFinish: true,
  
  /** Bonus turn for rolling six */
  bonusTurnOnSix: true,
  
  /** Bonus turn for capturing opponent */
  bonusTurnOnCapture: true,
  
  /** Bonus turn for finishing a token */
  bonusTurnOnFinish: true,
  
  /** Number of players (2 or 4) */
  minPlayers: 2,
  maxPlayers: 4,
  
  /** Turn time limit in seconds (0 for no limit) */
  defaultTurnTimeLimit: 30,
  
  /** Game time limit in minutes (0 for no limit) */
  defaultGameTimeLimit: 0,
} as const;

// =============================================================================
// AI CONFIGURATION CONSTANTS
// =============================================================================

export const AI_CONFIG: Record<AIDifficulty, {
  name: string;
  description: string;
  thinkingTime: { min: number; max: number };
  randomnessFactor: number;
  lookahead: number;
  weights: {
    capture: number;
    progress: number;
    safety: number;
    blocking: number;
    finish: number;
    enterPlay: number;
    risk: number;
    strategic: number;
    defensive: number;
    offensive: number;
    position: number;
    endgame: number;
  };
}> = {
  easy: {
    name: 'Easy',
    description: 'Casual play with random moves',
    thinkingTime: { min: 1000, max: 1500 },
    randomnessFactor: 0.6,
    lookahead: 0,
    weights: {
      capture: 1.0,
      progress: 1.0,
      safety: 0.5,
      blocking: 0.3,
      finish: 1.5,
      enterPlay: 1.2,
      risk: -0.3,
      strategic: 0.2,
      defensive: 0.3,
      offensive: 0.4,
      position: 0.5,
      endgame: 0.5,
    },
  },
  medium: {
    name: 'Medium',
    description: 'Balanced strategy with good decisions',
    thinkingTime: { min: 1500, max: 2500 },
    randomnessFactor: 0.3,
    lookahead: 1,
    weights: {
      capture: 2.5,
      progress: 1.5,
      safety: 1.5,
      blocking: 1.0,
      finish: 3.0,
      enterPlay: 2.0,
      risk: -0.8,
      strategic: 1.0,
      defensive: 1.0,
      offensive: 1.2,
      position: 1.0,
      endgame: 1.5,
    },
  },
  hard: {
    name: 'Hard',
    description: 'Aggressive tactics with smart blocking',
    thinkingTime: { min: 2000, max: 3000 },
    randomnessFactor: 0.1,
    lookahead: 2,
    weights: {
      capture: 4.0,
      progress: 2.0,
      safety: 2.5,
      blocking: 2.5,
      finish: 5.0,
      enterPlay: 2.5,
      risk: -1.5,
      strategic: 2.0,
      defensive: 2.0,
      offensive: 2.5,
      position: 2.0,
      endgame: 3.0,
    },
  },
  expert: {
    name: 'Expert',
    description: 'Optimal play with perfect strategy',
    thinkingTime: { min: 2500, max: 4000 },
    randomnessFactor: 0.02,
    lookahead: 3,
    weights: {
      capture: 6.0,
      progress: 3.0,
      safety: 4.0,
      blocking: 4.0,
      finish: 8.0,
      enterPlay: 3.0,
      risk: -3.0,
      strategic: 4.0,
      defensive: 3.5,
      offensive: 4.0,
      position: 3.5,
      endgame: 5.0,
    },
  },
};

// =============================================================================
// SCORING CONSTANTS
// =============================================================================

export const SCORING = {
  /** Points for finishing a token */
  finishToken: 100,
  
  /** Points for capturing opponent */
  captureOpponent: 50,
  
  /** Points per cell moved */
  cellMoved: 1,
  
  /** Bonus for first to finish all tokens */
  winBonus: 500,
  
  /** Penalty for each unfinished token at game end */
  unfinishedPenalty: 25,
  
  /** Bonus for perfect game (no captures against) */
  perfectGameBonus: 200,
  
  /** Multiplier for fast wins */
  fastWinMultiplier: 1.5,
  
  /** Threshold for fast win (turns) */
  fastWinThreshold: 50,
} as const;

// =============================================================================
// AUDIO CONFIGURATION
// =============================================================================

export const AUDIO_CONFIG = {
  /** Default volumes */
  defaultSoundVolume: 0.7,
  defaultMusicVolume: 0.5,
  
  /** Sound effect URLs (placeholder paths) */
  sounds: {
    dice_roll: '/sounds/ludo/dice-roll.mp3',
    dice_land: '/sounds/ludo/dice-land.mp3',
    token_move: '/sounds/ludo/token-move.mp3',
    token_land: '/sounds/ludo/token-land.mp3',
    token_capture: '/sounds/ludo/capture.mp3',
    token_home: '/sounds/ludo/home.mp3',
    token_finish: '/sounds/ludo/finish.mp3',
    six_rolled: '/sounds/ludo/six.mp3',
    triple_six: '/sounds/ludo/triple-six.mp3',
    turn_start: '/sounds/ludo/turn-start.mp3',
    turn_end: '/sounds/ludo/turn-end.mp3',
    invalid_move: '/sounds/ludo/invalid.mp3',
    victory: '/sounds/ludo/victory.mp3',
    defeat: '/sounds/ludo/defeat.mp3',
    countdown_tick: '/sounds/ludo/countdown.mp3',
    game_start: '/sounds/ludo/game-start.mp3',
    bonus_turn: '/sounds/ludo/bonus.mp3',
    warning: '/sounds/ludo/warning.mp3',
    button_click: '/sounds/ludo/click.mp3',
    popup_open: '/sounds/ludo/popup.mp3',
    popup_close: '/sounds/ludo/close.mp3',
    background_music: '/sounds/ludo/background.mp3',
  },
  
  /** Fallback audio (Web Audio API tones) */
  fallbackEnabled: true,
  fallbackFrequencies: {
    dice_roll: [200, 300, 400],
    token_move: [440],
    token_capture: [880, 660, 440],
    token_finish: [440, 554, 659, 880],
    victory: [523, 659, 784, 1047],
    defeat: [440, 392, 349],
  },
} as const;

// =============================================================================
// DEFAULT CONFIGURATIONS
// =============================================================================

export const DEFAULT_CONFETTI_CONFIG: ConfettiConfig = {
  particleCount: 100,
  spread: 70,
  startVelocity: 30,
  decay: 0.95,
  gravity: 0.8,
  colors: [...CONFETTI_COLORS],
  shapes: ['square', 'circle'],
  duration: 4000,
};

export const DEFAULT_SCREEN_SHAKE_CONFIG: ScreenShakeConfig = {
  intensity: 4,
  duration: 400,
  frequency: 30,
  decay: 0.9,
};

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  diceCount: 1,
  aiDifficulty: 'medium',
  enableTimer: true,
  turnTimeLimit: 30,
  enableSound: true,
  soundVolume: 0.7,
  enableMusic: false,
  musicVolume: 0.5,
  enableHaptics: true,
  enableAnimations: true,
  animationSpeed: 1,
  showMoveHints: true,
  autoRoll: false,
  confirmMoves: false,
  showHistory: true,
  boardTheme: 'classic',
  tokenStyle: 'glossy',
  diceStyle: 'classic',
};

// =============================================================================
// UI CONSTANTS
// =============================================================================

export const UI_CONFIG = {
  /** Token sizes */
  tokenSize: {
    small: 24,
    medium: 32,
    large: 40,
  },
  
  /** Dice sizes */
  diceSize: {
    small: 32,
    medium: 48,
    large: 64,
  },
  
  /** Board zoom range */
  zoomRange: {
    min: 0.5,
    max: 2.0,
    default: 1.0,
    step: 0.1,
  },
  
  /** Touch targets */
  minTouchTarget: 44,
  
  /** Panel heights */
  playerPanelHeight: 80,
  controlPanelHeight: 100,
  
  /** Breakpoints */
  breakpoints: {
    mobile: 480,
    tablet: 768,
    desktop: 1024,
    wide: 1280,
  },
  
  /** Z-index layers */
  zIndex: {
    board: 1,
    tokens: 10,
    selectedToken: 20,
    dice: 30,
    effects: 40,
    ui: 50,
    modals: 100,
    toast: 1000,
  },
} as const;

// =============================================================================
// MESSAGES AND TEXT
// =============================================================================

export const MESSAGES = {
  rollToStart: 'Roll the dice to start your turn',
  selectToken: 'Select a token to move',
  noValidMoves: 'No valid moves available',
  mustRollSix: 'Roll a 6 to bring a token out',
  capturedOpponent: 'You captured an opponent!',
  tokenFinished: 'Token reached home!',
  bonusTurn: 'Bonus turn! Roll again',
  tripleSixPenalty: 'Three sixes! Turn forfeited',
  yourTurn: 'Your turn',
  aiTurn: 'AI is thinking...',
  waitingForPlayer: 'Waiting for player...',
  gameOver: 'Game Over!',
  youWin: 'You Win!',
  youLose: 'You Lose!',
  draw: 'It\'s a Draw!',
  timeUp: 'Time is up!',
  connectionLost: 'Connection lost...',
  reconnecting: 'Reconnecting...',
} as const;

// =============================================================================
// ERROR MESSAGES
// =============================================================================

export const ERRORS = {
  invalidMove: 'Invalid move',
  notYourTurn: 'Not your turn',
  mustRollFirst: 'You must roll the dice first',
  tokenNotMovable: 'This token cannot be moved',
  gameNotStarted: 'Game has not started',
  gameAlreadyOver: 'Game is already over',
  networkError: 'Network error occurred',
  unknownError: 'An unknown error occurred',
} as const;

// =============================================================================
// TUTORIAL STEPS
// =============================================================================

export const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to Ludo!',
    description: 'Learn how to play this classic board game.',
    target: null,
  },
  {
    id: 'dice',
    title: 'Roll the Dice',
    description: 'Tap the ROLL button to roll the dice and start your turn.',
    target: 'dice-panel',
  },
  {
    id: 'exit',
    title: 'Leaving Home',
    description: 'Roll a 6 to bring your tokens out of the home base.',
    target: 'home-base',
  },
  {
    id: 'move',
    title: 'Moving Tokens',
    description: 'Tap a highlighted token to move it forward.',
    target: 'token',
  },
  {
    id: 'capture',
    title: 'Capturing',
    description: 'Land on an opponent\'s token to send it back home!',
    target: 'board',
  },
  {
    id: 'safe',
    title: 'Safe Zones',
    description: 'Star spaces are safe - tokens cannot be captured here.',
    target: 'safe-zone',
  },
  {
    id: 'finish',
    title: 'Finishing',
    description: 'Move all your tokens to the center to win!',
    target: 'center-home',
  },
] as const;
