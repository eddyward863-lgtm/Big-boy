import type { LucideIcon } from 'lucide-react';

export type Shape = 'circle' | 'triangle' | 'cross' | 'square' | 'star' | 'whot';
export type Player = 'player' | 'ai';
export type GamePhase = 'ready' | 'vs_screen' | 'playing' | 'shape_select' | 'finished';

export type WhotSoundType = 
  | 'cardPlay' 
  | 'cardDraw' 
  | 'cardFlip'
  | 'specialCard' 
  | 'whotCard' 
  | 'checkUp' 
  | 'lastCard' 
  | 'victory' 
  | 'defeat' 
  | 'invalidMove' 
  | 'shuffle'
  | 'holdOn'
  | 'pickTwo'
  | 'pickThree'
  | 'suspension'
  | 'generalMarket';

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
  icon: string;
  color: string;
}

export interface ShapeColorConfig {
  bg: string;
  text: string;
  border: string;
  glow: string;
  hex: string;
  gradient: string;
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

export interface PlayerInfo {
  name: string;
  avatar?: string;
  cardCount: number;
  isActive: boolean;
  hasLastCard: boolean;
}

export interface SpecialCardAnimation {
  type: 'holdOn' | 'pickTwo' | 'pickThree' | 'suspension' | 'generalMarket' | 'whot';
  player: Player;
  value?: number;
}
