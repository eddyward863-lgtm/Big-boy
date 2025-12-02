export type Player = 'player' | 'ai';
export type GamePhase = 'ready' | 'vs_screen' | 'playing' | 'paused' | 'animating' | 'game_over';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type SquareType = 'normal' | 'dl' | 'tl' | 'dw' | 'tw' | 'center';
export type Direction = 'horizontal' | 'vertical';

export type ScrabbleSoundType =
  | 'tilePickup'
  | 'tilePlacement'
  | 'invalidWord'
  | 'validWord'
  | 'highScore'
  | 'bingo'
  | 'shuffle'
  | 'exchange'
  | 'pass'
  | 'victory'
  | 'defeat'
  | 'turnChange'
  | 'aiThinking'
  | 'timerWarning';

export interface Tile {
  id: string;
  letter: string;
  points: number;
  isBlank: boolean;
  isPlaced: boolean;
  isLocked: boolean;
  position?: BoardPosition;
}

export interface BoardPosition {
  row: number;
  col: number;
}

export interface BoardSquare {
  row: number;
  col: number;
  type: SquareType;
  tile: Tile | null;
  isNewlyPlaced: boolean;
  isHighlighted: boolean;
  isValid: boolean;
  isInvalid: boolean;
}

export interface PlacedWord {
  word: string;
  tiles: Tile[];
  positions: BoardPosition[];
  direction: Direction;
  score: number;
  isValid: boolean;
  wordMultiplier: number;
  letterMultipliers: number[];
}

export interface MoveResult {
  words: PlacedWord[];
  totalScore: number;
  isBingo: boolean;
  isValid: boolean;
  invalidWords: string[];
  newTilesUsed: number;
}

export interface PlayerState {
  name: string;
  score: number;
  rack: Tile[];
  avatar?: string;
  isActive: boolean;
  consecutivePasses: number;
  lastWord?: string;
  lastScore?: number;
}

export interface GameState {
  board: BoardSquare[][];
  tileBag: Tile[];
  players: {
    player: PlayerState;
    ai: PlayerState;
  };
  currentPlayer: Player;
  gamePhase: GamePhase;
  difficulty: Difficulty;
  turnNumber: number;
  moveHistory: MoveHistoryItem[];
  winner: Player | null;
  pendingTiles: Tile[];
  selectedTileId: string | null;
  message: string;
  timerEnabled: boolean;
  turnTimeLimit: number;
  turnTimeRemaining: number;
  lastPlayedWord: string;
  lastPlayedScore: number;
  gameEndReason: 'empty_bag' | 'consecutive_passes' | 'resignation' | null;
  exchangeMode: boolean;
  selectedForExchange: string[];
}

export interface MoveHistoryItem {
  player: Player;
  turnNumber: number;
  action: 'play' | 'pass' | 'exchange';
  words?: PlacedWord[];
  totalScore?: number;
  tilesExchanged?: number;
  timestamp: number;
}

export interface AIMove {
  tiles: Tile[];
  positions: BoardPosition[];
  direction: Direction;
  word: string;
  score: number;
  evaluationScore: number;
}

export interface ScrabbleGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

export interface TileDistribution {
  letter: string;
  count: number;
  points: number;
}

export interface WordValidationResult {
  isValid: boolean;
  definition?: string;
  partOfSpeech?: string;
}

export interface ScoreBreakdown {
  baseScore: number;
  letterMultipliers: { letter: string; multiplier: number; points: number }[];
  wordMultipliers: { multiplier: number }[];
  bingoBonus: number;
  totalScore: number;
}

export interface DragState {
  isDragging: boolean;
  draggedTileId: string | null;
  sourcePosition: 'rack' | BoardPosition | null;
  dropTarget: BoardPosition | null;
  isValidDrop: boolean;
}

export interface BoardDimensions {
  size: number;
  squareSize: number;
  gap: number;
  totalSize: number;
}

export interface GameSettings {
  difficulty: Difficulty;
  timerEnabled: boolean;
  turnTimeLimit: number;
  soundEnabled: boolean;
  showHints: boolean;
  showPotentialScore: boolean;
}

export interface AIThinkingState {
  isThinking: boolean;
  progress: number;
  message: string;
  possibleMovesCount: number;
}

export interface AnimationState {
  type: 'tilePlacement' | 'scorePopup' | 'invalidWord' | 'bingo' | 'gameOver' | null;
  data?: unknown;
  duration: number;
}

export interface ExchangeState {
  isActive: boolean;
  selectedTiles: string[];
  maxTiles: number;
}

export interface RackPosition {
  index: number;
  x: number;
  y: number;
}

export interface TileAnimation {
  tileId: string;
  fromPosition: { x: number; y: number };
  toPosition: { x: number; y: number };
  duration: number;
  delay: number;
}

export interface ScoreAnimation {
  score: number;
  position: BoardPosition;
  isBonus: boolean;
  word?: string;
}

export interface GameEndStats {
  winner: Player;
  playerScore: number;
  aiScore: number;
  wordsPlayed: number;
  highestWord: { word: string; score: number };
  bingoCount: number;
  turnsPlayed: number;
  averageWordScore: number;
}

export interface LetterInfo {
  letter: string;
  points: number;
  remaining: number;
  total: number;
}

export interface DictionaryEntry {
  word: string;
  definition?: string;
  isValid: boolean;
}
