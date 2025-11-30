export type Player = 'player' | 'ai';
export type GamePhase = 'idle' | 'setup' | 'playing' | 'paused' | 'ended';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  volume: number;
  difficulty: Difficulty;
  showHints: boolean;
  animationSpeed: 'slow' | 'normal' | 'fast';
}

export interface GameState<T = unknown> {
  phase: GamePhase;
  currentPlayer: Player;
  winner: Player | null;
  score: { player: number; ai: number };
  moveHistory: T[];
  turnCount: number;
}

export interface AIMove<T = unknown> {
  move: T;
  confidence: number;
  thinkingTime: number;
}

export interface TimerState {
  remaining: number;
  total: number;
  isRunning: boolean;
  isPaused: boolean;
}

export interface AudioTrack {
  id: string;
  src: string;
  volume: number;
  loop: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  volume: 0.7,
  difficulty: 'medium',
  showHints: true,
  animationSpeed: 'normal',
};

export const ANIMATION_DURATIONS = {
  slow: { move: 800, capture: 600, dice: 2000 },
  normal: { move: 500, capture: 400, dice: 1500 },
  fast: { move: 300, capture: 250, dice: 1000 },
} as const;

export const AI_THINKING_TIME = {
  easy: { min: 800, max: 1500 },
  medium: { min: 1500, max: 2500 },
  hard: { min: 2000, max: 3500 },
} as const;
