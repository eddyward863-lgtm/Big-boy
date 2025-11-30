import type { Game, User as UserType } from "@shared/schema";

export type GameWithPlayer = Game & { player1: UserType };

export type GameType = 
  | "ludo" 
  | "word_battle" 
  | "trivia" 
  | "whot" 
  | "quick_draw" 
  | "speed_typing" 
  | "campus_bingo" 
  | "truth_or_dare" 
  | "guess_the_price" 
  | "ayo_olopon" 
  | "aviator" 
  | "colour_colour" 
  | "spin_wheel" 
  | "dice_duel" 
  | "draughts" 
  | "chess_blitz";

export type GameMode = "single_player" | "multiplayer";

export type SinglePlayerMode = "practice" | "challenge";

export type SessionPhase = "playing" | "results" | "idle";

export interface GameInfoType {
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  stakeAmounts: string[];
  platformFee: number;
  playerType: string;
  supportsSinglePlayer: boolean;
  supportsMultiplayer: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  gamesPlayed: number;
  winRate: number;
}

export interface GameResult {
  won: boolean;
  score?: number;
  playerScore?: number;
  aiScore?: number;
  turns?: number;
  captures?: number;
  timeElapsed?: number;
  stats?: Record<string, number | string>;
}

export interface ActiveGame {
  type: GameType;
  stake: number;
  isPractice: boolean;
  phase?: SessionPhase;
  result?: GameResult | null;
}
