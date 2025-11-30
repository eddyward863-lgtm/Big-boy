export type Player = 'player' | 'ai';
export type PieceType = 'normal' | 'king';
export type GamePhase = 'settings' | 'playing' | 'finished';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type DraughtsSoundType = 
  | 'pieceMove' 
  | 'pieceCapture' 
  | 'multiCapture' 
  | 'kingPromotion' 
  | 'victory' 
  | 'defeat' 
  | 'invalidMove' 
  | 'turnStart';

export interface Piece {
  owner: Player;
  type: PieceType;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captures: Position[];
  isJump: boolean;
  promotesToKing?: boolean;
}

export interface MoveHistoryItem {
  board: Board;
  from: Position;
  to: Position;
  player: Player;
  captures: number;
  wasKinging: boolean;
  timestamp: number;
}

export interface LastMoveInfo {
  from: Position;
  to: Position;
}

export interface AnimatingPiece {
  from: Position;
  to: Position;
  piece: Piece;
}

export interface CapturingPiece {
  position: Position;
}

export type Board = (Piece | null)[][];

export interface DraughtsGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

export interface PieceCounts {
  player: number;
  ai: number;
  playerKings: number;
  aiKings: number;
}

export interface GameState {
  board: Board;
  currentPlayer: Player;
  selectedPiece: Position | null;
  validMoves: Move[];
  winner: Player | null;
  gamePhase: GamePhase;
  message: string;
  moveHistory: MoveHistoryItem[];
  lastMove: LastMoveInfo | null;
  animatingPiece: AnimatingPiece | null;
  capturingPieces: CapturingPiece[];
  promotingPosition: Position | null;
  isAIThinking: boolean;
  showConfetti: boolean;
  isHistoryOpen: boolean;
  isMuted: boolean;
  difficulty: AIDifficulty;
  mustCapture: boolean;
  allCapturePieces: Position[];
}
