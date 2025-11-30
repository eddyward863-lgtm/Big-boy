import type { LucideIcon } from 'lucide-react';

export type Shape = 'circle' | 'triangle' | 'cross' | 'square' | 'star' | 'whot';
export type Player = 'player' | 'ai';
export type GamePhase = 'ready' | 'playing' | 'finished';

export type WhotSoundType = 
  | 'cardPlay' 
  | 'cardDraw' 
  | 'specialCard' 
  | 'whotCard' 
  | 'checkUp' 
  | 'lastCard' 
  | 'victory' 
  | 'defeat' 
  | 'invalidMove' 
  | 'shuffle';

export interface WhotCard {
  id: string;
  shape: Shape;
  number: number;
}

export interface MoveHistoryItem {
  player: Player;
  cardId: string;
  cardNumber: number;
  cardShape: Shape;
  action: 'play' | 'draw' | 'checkup';
  timestamp: number;
}

export interface WhotGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

export interface SpecialCardInfo {
  name: string;
  effect: string;
}

export interface ShapeColorConfig {
  bg: string;
  text: string;
  border: string;
  glow: string;
}

export interface GameState {
  deck: WhotCard[];
  discardPile: WhotCard[];
  playerHand: WhotCard[];
  aiHand: WhotCard[];
  currentPlayer: Player;
  gamePhase: GamePhase;
  calledShape: Shape | null;
  pendingPickUp: number;
  isBlocked: boolean;
  winner: Player | null;
  message: string;
  checkUpCalled: boolean;
  aiCheckUpCalled: boolean;
  moveHistory: MoveHistoryItem[];
}

export interface AICardSelection {
  card: WhotCard;
  complexity: 'simple' | 'medium' | 'complex';
}

export type ShapeIconMap = Record<Shape, LucideIcon>;
