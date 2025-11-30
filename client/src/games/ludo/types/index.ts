export type Player = 'player' | 'ai';
export type DiceCount = 1 | 2 | 3;
export type GamePhase = 'settings' | 'playing';
export type LudoSoundType = 'dice' | 'move' | 'capture' | 'home' | 'victory' | 'defeat' | 'turnStart' | 'invalid';

export interface Token {
  id: number;
  player: Player;
  position: number;
  isHome: boolean;
  isFinished: boolean;
}

export interface DiceResult {
  values: number[];
  total: number;
  hasSix: boolean;
}

export interface MoveHistoryItem {
  player: Player;
  tokenId: number;
  from: number;
  to: number;
  wasCapture: boolean;
  reachedHome: boolean;
  diceValues: number[];
  timestamp: number;
}

export interface LastMoveInfo {
  player: Player;
  tokenId: number;
  description: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface LudoGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

export interface LudoGameState {
  gamePhase: GamePhase;
  diceCount: DiceCount;
  tokens: Token[];
  currentPlayer: Player;
  diceResult: DiceResult;
  isRolling: boolean;
  hasRolled: boolean;
  message: string;
  gameOver: boolean;
  winner: Player | null;
  consecutiveSixes: number;
  movableTokens: number[];
  moveHistory: MoveHistoryItem[];
  lastMove: LastMoveInfo | null;
  isAiThinking: boolean;
  isMuted: boolean;
}

export interface CaptureAnimationState {
  x: number;
  y: number;
}

export interface ExplosionState {
  x: number;
  y: number;
}
