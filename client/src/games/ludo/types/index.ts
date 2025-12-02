/**
 * PROFESSIONAL LUDO GAME - COMPREHENSIVE TYPE DEFINITIONS
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains all TypeScript interfaces and types for the Ludo game.
 * Total: 400+ lines of comprehensive type definitions
 */

// =============================================================================
// CORE ENUMS AND LITERAL TYPES
// =============================================================================

/** Player identifiers for the game */
export type PlayerType = 'player' | 'ai' | 'player2' | 'player3' | 'player4';

/** Backward compatible alias for Player */
export type Player = PlayerType;

/** Human vs AI or multiplayer mode */
export type PlayerKind = 'human' | 'ai';

/** Colors available for players */
export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';

/** Number of dice used in game */
export type DiceCount = 1 | 2 | 3;

/** AI difficulty levels */
export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

/** Game phases */
export type GamePhase = 'idle' | 'settings' | 'vs_screen' | 'countdown' | 'playing' | 'paused' | 'game_over' | 'results';

/** Token states */
export type TokenState = 'home' | 'in_play' | 'in_home_stretch' | 'finished' | 'captured';

/** Turn phases */
export type TurnPhase = 'waiting' | 'rolling' | 'rolled' | 'selecting' | 'moving' | 'capturing' | 'bonus_turn' | 'forfeited' | 'complete';

/** Animation states */
export type AnimationState = 'idle' | 'animating' | 'complete';

/** Sound effect types */
export type LudoSoundType = 
  | 'dice_roll'
  | 'dice_land'
  | 'token_move'
  | 'token_land'
  | 'token_capture'
  | 'token_home'
  | 'token_finish'
  | 'six_rolled'
  | 'triple_six'
  | 'turn_start'
  | 'turn_end'
  | 'invalid_move'
  | 'victory'
  | 'defeat'
  | 'countdown_tick'
  | 'game_start'
  | 'bonus_turn'
  | 'warning'
  | 'button_click'
  | 'popup_open'
  | 'popup_close'
  | 'background_music'
  | 'dice'
  | 'move'
  | 'capture'
  | 'home'
  | 'turnStart'
  | 'invalid';

/** Haptic feedback types */
export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

/** Board cell types */
export type CellType = 
  | 'empty' 
  | 'path' 
  | 'safe_zone' 
  | 'starting_point' 
  | 'home_stretch' 
  | 'home_base' 
  | 'center_home'
  | 'quadrant';

// =============================================================================
// POSITION AND COORDINATE INTERFACES
// =============================================================================

/** 2D coordinate position */
export interface Position {
  x: number;
  y: number;
}

/** 3D position for advanced animations */
export interface Position3D extends Position {
  z: number;
}

/** Board cell with metadata */
export interface BoardCell {
  position: Position;
  type: CellType;
  owner?: PlayerColor;
  isSafe: boolean;
  pathIndex?: number;
  homeStretchIndex?: number;
}

/** Rectangle bounds for hit detection */
export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

// =============================================================================
// TOKEN INTERFACES
// =============================================================================

/** Individual game token/piece */
export interface Token {
  id: number;
  player: PlayerType;
  color: PlayerColor;
  position: number;
  pathPosition: Position;
  state: TokenState;
  isHome: boolean;
  isFinished: boolean;
  isInHomeStretch: boolean;
  canMove: boolean;
  homeBaseIndex: number;
  animationState: AnimationState;
  lastMoveTime: number;
  capturedCount: number;
  distanceTraveled: number;
}

/** Token visual properties */
export interface TokenVisual {
  size: number;
  elevation: number;
  rotation: number;
  scale: number;
  opacity: number;
  glowIntensity: number;
  shadowBlur: number;
  isHighlighted: boolean;
  isPulsing: boolean;
  isSelected: boolean;
}

/** Token animation data */
export interface TokenAnimation {
  tokenId: number;
  type: 'move' | 'capture' | 'home' | 'finish' | 'bounce' | 'pulse' | 'shake';
  startPosition: Position;
  endPosition: Position;
  startTime: number;
  duration: number;
  easing: string;
  path?: Position[];
  onComplete?: () => void;
}

/** Token with full visual data */
export interface TokenWithVisual extends Token {
  visual: TokenVisual;
  animation?: TokenAnimation;
}

// =============================================================================
// DICE INTERFACES
// =============================================================================

/** Single die result */
export interface DieResult {
  value: number;
  id: string;
  isUsed: boolean;
  wasRolled: boolean;
}

/** Complete dice roll result */
export interface DiceResult {
  values: number[];
  dice: DieResult[];
  total: number;
  hasSix: boolean;
  sixCount: number;
  isDouble: boolean;
  isTriple: boolean;
  rollId: string;
  timestamp: number;
}

/** Dice visual state */
export interface DiceVisual {
  position: Position3D;
  rotation: Position3D;
  velocity: Position3D;
  angularVelocity: Position3D;
  isBouncing: boolean;
  bounceCount: number;
}

/** Dice animation state */
export interface DiceAnimation {
  isRolling: boolean;
  rollDuration: number;
  startTime: number;
  currentFrame: number;
  totalFrames: number;
  finalValues: number[];
  diceVisuals: DiceVisual[];
}

// =============================================================================
// PLAYER INTERFACES
// =============================================================================

/** Player data */
export interface PlayerData {
  id: PlayerType;
  name: string;
  color: PlayerColor;
  kind: PlayerKind;
  difficulty?: AIDifficulty;
  tokens: Token[];
  finishedCount: number;
  captureCount: number;
  turnCount: number;
  totalDistanceTraveled: number;
  sixRolledCount: number;
  bonusTurnsUsed: number;
  isActive: boolean;
  isReady: boolean;
  isConnected: boolean;
  avatar?: string;
  rank?: string;
  stats: PlayerStats;
}

/** Player statistics */
export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  avgTurnsPerGame: number;
  avgCapturesPerGame: number;
  fastestWin: number;
  longestGame: number;
  totalCaptures: number;
  totalTokensFinished: number;
  perfectGames: number;
}

/** Player turn state */
export interface PlayerTurn {
  player: Player;
  phase: TurnPhase;
  diceResult?: DiceResult;
  availableMoves: Move[];
  selectedTokenId?: number;
  consecutiveSixes: number;
  turnNumber: number;
  startTime: number;
  timeRemaining?: number;
  canRoll: boolean;
  canPass: boolean;
  mustMove: boolean;
}

// =============================================================================
// MOVE AND ACTION INTERFACES
// =============================================================================

/** A possible move */
export interface Move {
  tokenId: number;
  from: number;
  to: number;
  fromPosition: Position;
  toPosition: Position;
  diceValue: number;
  isCapture: boolean;
  capturedTokenId?: number;
  isFinish: boolean;
  isEnterPlay: boolean;
  isEnterHomeStretch: boolean;
  isSafeZone: boolean;
  priority: number;
  score: number;
}

/** Executed move with results */
export interface MoveResult {
  move: Move;
  wasCapture: boolean;
  capturedToken?: Token;
  reachedHome: boolean;
  earnedBonusTurn: boolean;
  timestamp: number;
}

/** Move in history */
export interface MoveHistoryItem {
  player: PlayerType;
  playerColor: PlayerColor;
  tokenId: number;
  from: number;
  to: number;
  fromPosition: Position;
  toPosition: Position;
  wasCapture: boolean;
  capturedTokenId?: number;
  capturedPlayerColor?: PlayerColor;
  reachedHome: boolean;
  wasEnterPlay: boolean;
  diceValues: number[];
  turnNumber: number;
  timestamp: number;
  description: string;
}

/** Last move information for display */
export interface LastMoveInfo {
  player: PlayerType;
  playerColor: PlayerColor;
  tokenId: number;
  description: string;
  wasCapture: boolean;
  reachedHome: boolean;
  timestamp: number;
}

// =============================================================================
// GAME STATE INTERFACES
// =============================================================================

/** Core game state */
export interface LudoGameState {
  gameId: string;
  phase: GamePhase;
  turnPhase: TurnPhase;
  players: PlayerData[];
  currentPlayerIndex: number;
  currentPlayer: PlayerType;
  tokens: Token[];
  diceCount: DiceCount;
  diceResult: DiceResult;
  isRolling: boolean;
  hasRolled: boolean;
  movableTokens: number[];
  selectedTokenId: number | null;
  consecutiveSixes: number;
  turnNumber: number;
  gameOver: boolean;
  winner: PlayerType | null;
  winnerRank: number;
  rankings: PlayerType[];
  moveHistory: MoveHistoryItem[];
  lastMove: LastMoveInfo | null;
  message: string;
  timestamp: number;
  startTime: number;
  endTime?: number;
  elapsedTime: number;
  isPaused: boolean;
  settings: GameSettings;
  animations: AnimationQueue;
}

/** Game settings */
export interface GameSettings {
  diceCount: DiceCount;
  aiDifficulty: AIDifficulty;
  enableTimer: boolean;
  turnTimeLimit: number;
  enableSound: boolean;
  soundVolume: number;
  enableMusic: boolean;
  musicVolume: number;
  enableHaptics: boolean;
  enableAnimations: boolean;
  animationSpeed: number;
  showMoveHints: boolean;
  autoRoll: boolean;
  confirmMoves: boolean;
  showHistory: boolean;
  boardTheme: BoardTheme;
  tokenStyle: TokenStyle;
  diceStyle: DiceStyle;
}

/** Board theme options */
export type BoardTheme = 'classic' | 'modern' | 'wooden' | 'marble' | 'neon' | 'royal';

/** Token style options */
export type TokenStyle = 'classic' | 'glossy' | 'matte' | 'metallic' | 'crystal';

/** Dice style options */
export type DiceStyle = 'classic' | 'rounded' | 'beveled' | 'flat' | 'casino';

// =============================================================================
// ANIMATION INTERFACES
// =============================================================================

/** Animation in queue */
export interface QueuedAnimation {
  id: string;
  type: 'token_move' | 'token_capture' | 'token_home' | 'dice_roll' | 'screen_shake' | 'confetti' | 'explosion' | 'trail' | 'glow';
  data: Record<string, unknown>;
  priority: number;
  startTime: number;
  duration: number;
  onComplete?: () => void;
}

/** Animation queue state */
export interface AnimationQueue {
  queue: QueuedAnimation[];
  isPlaying: boolean;
  currentAnimation: QueuedAnimation | null;
  completedCount: number;
}

/** Capture animation state */
export interface CaptureAnimationState {
  isActive: boolean;
  capturedTokenId: number;
  capturingTokenId: number;
  startPosition: Position;
  endPosition: Position;
  explosionPosition: Position;
  trailPath: Position[];
  startTime: number;
  duration: number;
}

/** Explosion effect state */
export interface ExplosionState {
  isActive: boolean;
  position: Position;
  particles: Particle[];
  startTime: number;
  duration: number;
}

/** Particle for effects */
export interface Particle {
  id: string;
  position: Position;
  velocity: Position;
  acceleration: Position;
  size: number;
  color: string;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  lifetime: number;
  age: number;
}

/** Confetti configuration */
export interface ConfettiConfig {
  particleCount: number;
  spread: number;
  startVelocity: number;
  decay: number;
  gravity: number;
  colors: string[];
  shapes: ('square' | 'circle' | 'star')[];
  duration: number;
}

/** Screen shake configuration */
export interface ScreenShakeConfig {
  intensity: number;
  duration: number;
  frequency: number;
  decay: number;
}

// =============================================================================
// UI STATE INTERFACES
// =============================================================================

/** UI overlay states */
export interface UIState {
  showSettings: boolean;
  showVSScreen: boolean;
  showWinScreen: boolean;
  showPauseMenu: boolean;
  showConfirmDialog: boolean;
  showHistory: boolean;
  showTutorial: boolean;
  showChat: boolean;
  showEmoji: boolean;
  isFullscreen: boolean;
  isLandscape: boolean;
  isMobile: boolean;
  touchMode: boolean;
  zoomLevel: number;
  panOffset: Position;
}

/** Toast/notification state */
export interface ToastState {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration: number;
  position: 'top' | 'bottom' | 'center';
  timestamp: number;
}

/** Confirm dialog state */
export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  type: 'danger' | 'warning' | 'info';
}

// =============================================================================
// TIMER INTERFACES
// =============================================================================

/** Turn timer state */
export interface TurnTimerState {
  isActive: boolean;
  startTime: number;
  duration: number;
  remaining: number;
  percentage: number;
  isWarning: boolean;
  isCritical: boolean;
  isPaused: boolean;
}

/** Game timer state */
export interface GameTimerState {
  isActive: boolean;
  startTime: number;
  elapsed: number;
  formatted: string;
  isPaused: boolean;
}

// =============================================================================
// AI INTERFACES
// =============================================================================

/** AI decision making context */
export interface AIContext {
  gameState: LudoGameState;
  availableMoves: Move[];
  difficulty: AIDifficulty;
  thinkingTime: { min: number; max: number };
  randomnessFactor: number;
}

/** AI move evaluation */
export interface MoveEvaluation {
  move: Move;
  score: number;
  factors: MoveEvaluationFactors;
  reasoning?: string;
}

/** Factors considered in move evaluation */
export interface MoveEvaluationFactors {
  captureValue: number;
  progressValue: number;
  safetyValue: number;
  blockingValue: number;
  finishValue: number;
  enterPlayValue: number;
  riskValue: number;
  strategicValue: number;
  defensiveValue: number;
  offensiveValue: number;
  positionValue: number;
  endgameValue: number;
}

/** AI thinking state */
export interface AIThinkingState {
  isThinking: boolean;
  player: PlayerType;
  startTime: number;
  estimatedDuration: number;
  progress: number;
  currentEvaluation?: MoveEvaluation;
  topMoves: MoveEvaluation[];
}

// =============================================================================
// MULTIPLAYER INTERFACES
// =============================================================================

/** Multiplayer game room */
export interface GameRoom {
  id: string;
  code: string;
  hostId: string;
  players: RoomPlayer[];
  maxPlayers: number;
  status: 'waiting' | 'starting' | 'playing' | 'finished';
  settings: GameSettings;
  stake: number;
  createdAt: number;
  startedAt?: number;
}

/** Player in room lobby */
export interface RoomPlayer {
  id: string;
  name: string;
  avatar?: string;
  color: PlayerColor;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  rank?: string;
  stats?: PlayerStats;
}

/** Chat message */
export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: PlayerColor;
  message: string;
  type: 'text' | 'emoji' | 'system';
  timestamp: number;
}

/** Game event for sync */
export interface GameEvent {
  id: string;
  type: 'roll' | 'move' | 'capture' | 'finish' | 'win' | 'forfeit' | 'chat' | 'emoji';
  playerId: string;
  data: Record<string, unknown>;
  timestamp: number;
}

// =============================================================================
// COMPONENT PROP INTERFACES
// =============================================================================

/** Main Ludo game props */
export interface LudoGameProps {
  stake: number;
  isPractice: boolean;
  difficulty?: AIDifficulty;
  playerCount?: number;
  onGameEnd: (won: boolean, score?: number) => void;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

/** Board component props */
export interface LudoBoardProps {
  tokens: TokenWithVisual[];
  movableTokens: number[];
  selectedTokenId: number | null;
  currentPlayer: PlayerType;
  screenShake: boolean;
  showMoveHints: boolean;
  theme: BoardTheme;
  onTokenClick: (tokenId: number) => void;
  onCellClick?: (cell: BoardCell) => void;
  children?: React.ReactNode;
}

/** Token component props */
export interface LudoTokenProps {
  token: TokenWithVisual;
  isMovable: boolean;
  isSelected: boolean;
  isCurrentPlayer: boolean;
  style: TokenStyle;
  ghostPosition?: Position;
  onClick: () => void;
}

/** Dice component props */
export interface LudoDiceProps {
  values: number[];
  isRolling: boolean;
  diceCount: DiceCount;
  style: DiceStyle;
  size: number;
  disabled: boolean;
  onRollComplete?: () => void;
}

/** Player panel props */
export interface PlayerPanelProps {
  players: PlayerData[];
  currentPlayer: PlayerType;
  isAiThinking: boolean;
  turnTimer?: TurnTimerState;
  gameTimer?: GameTimerState;
  showTimer: boolean;
}

/** Settings panel props */
export interface SettingsPanelProps {
  settings: GameSettings;
  onSettingsChange: (settings: Partial<GameSettings>) => void;
  onStartGame: () => void;
  onBack?: () => void;
}

/** Game over panel props */
export interface GameOverPanelProps {
  winner: PlayerData;
  players: PlayerData[];
  stats: GameStats;
  stake: number;
  winnings: number;
  onPlayAgain: () => void;
  onExit: () => void;
}

/** Game statistics */
export interface GameStats {
  totalTurns: number;
  totalMoves: number;
  totalCaptures: number;
  duration: number;
  formattedDuration: string;
}

/** VS Screen player data */
export interface VSPlayer {
  name: string;
  avatar?: string;
  color: PlayerColor;
  isHost: boolean;
  rank?: string;
  stats?: PlayerStats;
}

/** VS Screen props */
export interface VSScreenProps {
  player1: VSPlayer;
  player2: VSPlayer;
  stake: number;
  onComplete: () => void;
}

/** Win screen player stats */
export interface WinScreenPlayerStats {
  name: string;
  color: PlayerColor;
  score: number;
  captures: number;
  finished: number;
}

/** Win screen props */
export interface WinScreenProps {
  won: boolean;
  player1Stats: WinScreenPlayerStats;
  player2Stats: WinScreenPlayerStats;
  stake: number;
  winnings: number;
  gameStats: GameStats;
  onPlayAgain: () => void;
  onExit: () => void;
}

// =============================================================================
// HOOK RETURN TYPES
// =============================================================================

/** useGameState hook return type */
export interface UseGameStateReturn {
  gameState: LudoGameState;
  tokens: Token[];
  currentPlayer: PlayerType;
  diceResult: DiceResult;
  isRolling: boolean;
  hasRolled: boolean;
  movableTokens: number[];
  selectedTokenId: number | null;
  gameOver: boolean;
  winner: PlayerType | null;
  message: string;
  moveHistory: MoveHistoryItem[];
  lastMove: LastMoveInfo | null;
  isAiThinking: boolean;
  playerFinished: number;
  aiFinished: number;
  rollDice: (player: PlayerType) => void;
  handleTokenClick: (tokenId: number) => void;
  selectToken: (tokenId: number) => void;
  executeMove: (move: Move) => void;
  passTurn: () => void;
  resetGame: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  forfeitGame: () => void;
  setSettings: (settings: Partial<GameSettings>) => void;
  getTokenPosition: (token: Token) => Position;
  getGhostPosition: (token: Token, diceTotal: number) => Position | null;
}

/** useAI hook return type */
export interface UseAIReturn {
  isThinking: boolean;
  thinkingProgress: number;
  currentEvaluation: MoveEvaluation | null;
  topMoves: MoveEvaluation[];
  evaluateMove: (move: Move, context: AIContext) => MoveEvaluation;
  selectBestMove: (context: AIContext) => Move | null;
  executeAITurn: () => void;
  cancelThinking: () => void;
}

/** useAudio hook return type */
export interface UseAudioReturn {
  isMuted: boolean;
  soundVolume: number;
  musicVolume: number;
  isInitialized: boolean;
  playSound: (sound: LudoSoundType) => void;
  playMusic: () => void;
  stopMusic: () => void;
  toggleMute: () => void;
  setSoundVolume: (volume: number) => void;
  setMusicVolume: (volume: number) => void;
  initAudio: () => void;
}

/** useAnimations hook return type */
export interface UseAnimationsReturn {
  animationQueue: AnimationQueue;
  showConfetti: boolean;
  screenShake: boolean;
  explosionPos: Position | null;
  captureAnimation: CaptureAnimationState | null;
  queueAnimation: (animation: QueuedAnimation) => void;
  triggerConfetti: (config?: Partial<ConfettiConfig>) => void;
  triggerScreenShake: (config?: Partial<ScreenShakeConfig>) => void;
  triggerExplosion: (position: Position) => void;
  triggerCaptureAnimation: (state: CaptureAnimationState) => void;
  clearAnimations: () => void;
}

/** useTimer hook return type */
export interface UseTimerReturn {
  turnTimer: TurnTimerState;
  gameTimer: GameTimerState;
  startTurnTimer: (duration: number) => void;
  pauseTurnTimer: () => void;
  resumeTurnTimer: () => void;
  resetTurnTimer: () => void;
  startGameTimer: () => void;
  pauseGameTimer: () => void;
  resumeGameTimer: () => void;
  resetGameTimer: () => void;
  formatTime: (seconds: number) => string;
}

/** useDragDrop hook return type */
export interface UseDragDropReturn {
  isDragging: boolean;
  draggedTokenId: number | null;
  dragPosition: Position | null;
  dropTarget: BoardCell | null;
  startDrag: (tokenId: number, position: Position) => void;
  updateDrag: (position: Position) => void;
  endDrag: () => void;
  cancelDrag: () => void;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/** Deep partial type */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/** Make specific keys required */
export type RequiredKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

/** Make specific keys optional */
export type OptionalKeys<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/** Extract array element type */
export type ArrayElement<T> = T extends (infer U)[] ? U : never;

/** Action types for reducers */
export type GameAction = 
  | { type: 'SET_PHASE'; payload: GamePhase }
  | { type: 'SET_DICE_RESULT'; payload: DiceResult }
  | { type: 'SET_ROLLING'; payload: boolean }
  | { type: 'SET_HAS_ROLLED'; payload: boolean }
  | { type: 'SET_MOVABLE_TOKENS'; payload: number[] }
  | { type: 'SELECT_TOKEN'; payload: number | null }
  | { type: 'EXECUTE_MOVE'; payload: Move }
  | { type: 'CAPTURE_TOKEN'; payload: { capturedId: number; capturingId: number } }
  | { type: 'FINISH_TOKEN'; payload: number }
  | { type: 'NEXT_TURN' }
  | { type: 'BONUS_TURN' }
  | { type: 'FORFEIT_TURN' }
  | { type: 'SET_WINNER'; payload: PlayerType }
  | { type: 'SET_MESSAGE'; payload: string }
  | { type: 'ADD_HISTORY'; payload: MoveHistoryItem }
  | { type: 'SET_AI_THINKING'; payload: boolean }
  | { type: 'RESET_GAME' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<GameSettings> }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' };

// =============================================================================
// CONSTANTS FOR TYPE VALIDATION
// =============================================================================

export const PLAYER_COLORS: readonly PlayerColor[] = ['red', 'blue', 'green', 'yellow'] as const;
export const AI_DIFFICULTIES: readonly AIDifficulty[] = ['easy', 'medium', 'hard', 'expert'] as const;
export const DICE_COUNTS: readonly DiceCount[] = [1, 2, 3] as const;
export const GAME_PHASES: readonly GamePhase[] = ['idle', 'settings', 'vs_screen', 'countdown', 'playing', 'paused', 'game_over', 'results'] as const;
export const TOKEN_STATES: readonly TokenState[] = ['home', 'in_play', 'in_home_stretch', 'finished', 'captured'] as const;

// =============================================================================
// TYPE GUARDS
// =============================================================================

export function isPlayerColor(value: string): value is PlayerColor {
  return PLAYER_COLORS.includes(value as PlayerColor);
}

export function isAIDifficulty(value: string): value is AIDifficulty {
  return AI_DIFFICULTIES.includes(value as AIDifficulty);
}

export function isDiceCount(value: number): value is DiceCount {
  return DICE_COUNTS.includes(value as DiceCount);
}

export function isGamePhase(value: string): value is GamePhase {
  return GAME_PHASES.includes(value as GamePhase);
}

export function isTokenState(value: string): value is TokenState {
  return TOKEN_STATES.includes(value as TokenState);
}

// =============================================================================
// DEFAULT VALUES
// =============================================================================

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

export const DEFAULT_DICE_RESULT: DiceResult = {
  values: [1],
  dice: [{ value: 1, id: '1', isUsed: false, wasRolled: false }],
  total: 1,
  hasSix: false,
  sixCount: 0,
  isDouble: false,
  isTriple: false,
  rollId: '',
  timestamp: 0,
};

export const DEFAULT_TURN_TIMER: TurnTimerState = {
  isActive: false,
  startTime: 0,
  duration: 30000,
  remaining: 30000,
  percentage: 100,
  isWarning: false,
  isCritical: false,
  isPaused: false,
};

export const DEFAULT_GAME_TIMER: GameTimerState = {
  isActive: false,
  startTime: 0,
  elapsed: 0,
  formatted: '00:00',
  isPaused: false,
};
