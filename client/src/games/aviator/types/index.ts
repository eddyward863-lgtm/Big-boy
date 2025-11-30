export type GamePhase = "betting" | "countdown" | "flying" | "crashed" | "cashed_out";

export type AviatorSoundType = 
  | 'takeoff' 
  | 'flying' 
  | 'crash' 
  | 'cashout' 
  | 'autoCashout' 
  | 'countdown' 
  | 'nearMiss' 
  | 'bigWin' 
  | 'countdownGo';

export interface CrashHistoryItem {
  id: number;
  crashPoint: number;
  timestamp: number;
  seed: string;
}

export interface FakePlayer {
  id: number;
  name: string;
  betAmount: number;
  cashedOutAt: number | null;
  avatar: string;
}

export interface GameStats {
  totalRounds: number;
  averageCrash: number;
  highestCrash: number;
  lowestCrash: number;
  totalWins: number;
  totalLosses: number;
}

export interface FlightPathPoint {
  x: number;
  y: number;
}

export interface ExhaustParticle {
  id: number;
  x: number;
  y: number;
}

export interface AviatorGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

export interface CrashResult {
  crashPoint: number;
  seed: string;
}

export const DEFAULT_GAME_STATS: GameStats = {
  totalRounds: 0,
  averageCrash: 2.0,
  highestCrash: 0,
  lowestCrash: Infinity,
  totalWins: 0,
  totalLosses: 0
};
