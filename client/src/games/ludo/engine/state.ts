/**
 * PROFESSIONAL LUDO GAME - STATE MANAGEMENT
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains state creation, dice rolling, and game state utilities.
 */

import type { 
  Token, 
  DiceCount, 
  DiceResult, 
  DieResult,
  LudoGameState, 
  GameSettings,
  PlayerData,
  PlayerType,
  PlayerColor,
  MoveHistoryItem,
  AnimationQueue,
  GamePhase,
  TurnPhase,
  AIDifficulty
} from '../types';
import { DEFAULT_GAME_SETTINGS, GAME_RULES, TOTAL_PATH_LENGTH, HOME_STRETCH_LENGTH } from '../constants';
import { secureRandom } from '@/games/shared';
import { getColorForPlayer } from './paths';

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const createToken = (
  id: number, 
  player: PlayerType, 
  color: PlayerColor
): Token => ({
  id,
  player,
  color,
  position: -1,
  pathPosition: { x: 0, y: 0 },
  state: 'home',
  isHome: true,
  isFinished: false,
  isInHomeStretch: false,
  canMove: false,
  homeBaseIndex: id % 4,
  animationState: 'idle',
  lastMoveTime: 0,
  capturedCount: 0,
  distanceTraveled: 0,
});

export const createInitialTokens = (playerCount: number = 2): Token[] => {
  const tokens: Token[] = [];
  
  for (let i = 0; i < 4; i++) {
    tokens.push(createToken(i, 'player', 'red'));
  }
  
  for (let i = 0; i < 4; i++) {
    tokens.push(createToken(4 + i, 'ai', 'blue'));
  }
  
  if (playerCount >= 3) {
    for (let i = 0; i < 4; i++) {
      tokens.push(createToken(8 + i, 'player2', 'green'));
    }
  }
  
  if (playerCount >= 4) {
    for (let i = 0; i < 4; i++) {
      tokens.push(createToken(12 + i, 'player3', 'yellow'));
    }
  }
  
  return tokens;
};

export const createPlayer = (
  id: PlayerType,
  name: string,
  color: PlayerColor,
  isAI: boolean = false,
  difficulty?: AIDifficulty
): PlayerData => ({
  id,
  name,
  color,
  kind: isAI ? 'ai' : 'human',
  difficulty,
  tokens: [],
  finishedCount: 0,
  captureCount: 0,
  turnCount: 0,
  totalDistanceTraveled: 0,
  sixRolledCount: 0,
  bonusTurnsUsed: 0,
  isActive: true,
  isReady: true,
  isConnected: true,
  stats: {
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    avgTurnsPerGame: 0,
    avgCapturesPerGame: 0,
    fastestWin: 0,
    longestGame: 0,
    totalCaptures: 0,
    totalTokensFinished: 0,
    perfectGames: 0,
  },
});

export const createInitialPlayers = (
  playerCount: number = 2,
  aiDifficulty: AIDifficulty = 'medium'
): PlayerData[] => {
  const players: PlayerData[] = [];
  
  players.push(createPlayer('player', 'You', 'red', false));
  players.push(createPlayer('ai', 'AI', 'blue', true, aiDifficulty));
  
  if (playerCount >= 3) {
    players.push(createPlayer('player2', 'Player 2', 'green', true, aiDifficulty));
  }
  
  if (playerCount >= 4) {
    players.push(createPlayer('player3', 'Player 3', 'yellow', true, aiDifficulty));
  }
  
  return players;
};

export const createDieResult = (value: number, id: string): DieResult => ({
  value,
  id,
  isUsed: false,
  wasRolled: true,
});

export const createInitialDiceResult = (diceCount: DiceCount): DiceResult => ({
  values: Array(diceCount).fill(1),
  dice: Array.from({ length: diceCount }, (_, i) => ({
    value: 1,
    id: `die-${i}`,
    isUsed: false,
    wasRolled: false,
  })),
  total: diceCount,
  hasSix: false,
  sixCount: 0,
  isDouble: false,
  isTriple: false,
  rollId: '',
  timestamp: 0,
});

export const createEmptyAnimationQueue = (): AnimationQueue => ({
  queue: [],
  isPlaying: false,
  currentAnimation: null,
  completedCount: 0,
});

export const createInitialGameState = (
  diceCount: DiceCount = 1,
  playerCount: number = 2,
  settings?: Partial<GameSettings>
): LudoGameState => {
  const gameSettings: GameSettings = {
    ...DEFAULT_GAME_SETTINGS,
    ...settings,
    diceCount,
  };
  
  return {
    gameId: generateId(),
    phase: 'settings',
    turnPhase: 'waiting',
    players: createInitialPlayers(playerCount, gameSettings.aiDifficulty),
    currentPlayerIndex: 0,
    currentPlayer: 'player',
    tokens: createInitialTokens(playerCount),
    diceCount,
    diceResult: createInitialDiceResult(diceCount),
    isRolling: false,
    hasRolled: false,
    movableTokens: [],
    selectedTokenId: null,
    consecutiveSixes: 0,
    turnNumber: 0,
    gameOver: false,
    winner: null,
    winnerRank: 0,
    rankings: [],
    moveHistory: [],
    lastMove: null,
    message: 'Roll the dice to start!',
    timestamp: Date.now(),
    startTime: 0,
    elapsedTime: 0,
    isPaused: false,
    settings: gameSettings,
    animations: createEmptyAnimationQueue(),
  };
};

export const rollSingleDie = (): number => {
  return Math.floor(secureRandom() * 6) + 1;
};

export const rollDiceSet = (count: DiceCount): DiceResult => {
  const values: number[] = [];
  const dice: DieResult[] = [];
  const rollId = generateId();
  
  for (let i = 0; i < count; i++) {
    const value = rollSingleDie();
    values.push(value);
    dice.push(createDieResult(value, `die-${rollId}-${i}`));
  }
  
  const sixCount = values.filter(v => v === 6).length;
  const total = values.reduce((a, b) => a + b, 0);
  
  return {
    values,
    dice,
    total,
    hasSix: sixCount > 0,
    sixCount,
    isDouble: count >= 2 && values[0] === values[1],
    isTriple: count === 3 && values[0] === values[1] && values[1] === values[2],
    rollId,
    timestamp: Date.now(),
  };
};

export const resetGameState = (
  diceCount: DiceCount,
  playerCount: number = 2,
  settings?: Partial<GameSettings>
): Partial<LudoGameState> => {
  const gameSettings: GameSettings = {
    ...DEFAULT_GAME_SETTINGS,
    ...settings,
    diceCount,
  };
  
  return {
    gameId: generateId(),
    phase: 'playing',
    turnPhase: 'waiting',
    players: createInitialPlayers(playerCount, gameSettings.aiDifficulty),
    currentPlayerIndex: 0,
    currentPlayer: 'player',
    tokens: createInitialTokens(playerCount),
    diceResult: createInitialDiceResult(diceCount),
    isRolling: false,
    hasRolled: false,
    movableTokens: [],
    selectedTokenId: null,
    consecutiveSixes: 0,
    turnNumber: 1,
    gameOver: false,
    winner: null,
    winnerRank: 0,
    rankings: [],
    moveHistory: [],
    lastMove: null,
    message: 'Roll the dice to start!',
    timestamp: Date.now(),
    startTime: Date.now(),
    elapsedTime: 0,
    isPaused: false,
    settings: gameSettings,
    animations: createEmptyAnimationQueue(),
  };
};

export const getNextPlayer = (
  currentPlayer: PlayerType,
  players: PlayerData[]
): PlayerType => {
  const activePlayers = players.filter(p => p.isActive);
  const currentIndex = activePlayers.findIndex(p => p.id === currentPlayer);
  const nextIndex = (currentIndex + 1) % activePlayers.length;
  return activePlayers[nextIndex].id;
};

export const updateTokenState = (
  tokens: Token[],
  tokenId: number,
  updates: Partial<Token>
): Token[] => {
  return tokens.map(t => 
    t.id === tokenId ? { ...t, ...updates } : t
  );
};

export const moveToken = (
  tokens: Token[],
  tokenId: number,
  newPosition: number
): Token[] => {
  return tokens.map(t => {
    if (t.id !== tokenId) return t;
    
    const isFinished = newPosition >= TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
    const isInHomeStretch = newPosition >= TOTAL_PATH_LENGTH && !isFinished;
    
    return {
      ...t,
      position: newPosition,
      isHome: false,
      isFinished,
      isInHomeStretch,
      state: isFinished ? 'finished' : isInHomeStretch ? 'in_home_stretch' : 'in_play',
      lastMoveTime: Date.now(),
      distanceTraveled: (t.distanceTraveled ?? 0) + (newPosition - (t.position < 0 ? 0 : t.position)),
    };
  });
};

export const sendTokenHome = (
  tokens: Token[],
  tokenId: number
): Token[] => {
  return tokens.map(t => {
    if (t.id !== tokenId) return t;
    
    return {
      ...t,
      position: -1,
      isHome: true,
      isFinished: false,
      isInHomeStretch: false,
      state: 'home',
      lastMoveTime: Date.now(),
    };
  });
};

export const addMoveToHistory = (
  history: MoveHistoryItem[],
  item: MoveHistoryItem,
  maxLength: number = 100
): MoveHistoryItem[] => {
  const newHistory = [...history, item];
  if (newHistory.length > maxLength) {
    return newHistory.slice(-maxLength);
  }
  return newHistory;
};

export const getFinishedCount = (tokens: Token[], player: PlayerType): number => {
  return tokens.filter(t => t.player === player && t.isFinished).length;
};

export const getCaptureCount = (tokens: Token[], player: PlayerType): number => {
  return tokens
    .filter(t => t.player === player)
    .reduce((sum, t) => sum + (t.capturedCount ?? 0), 0);
};

export const getPlayerStats = (tokens: Token[], player: PlayerType): {
  finished: number;
  onBoard: number;
  atHome: number;
  inHomeStretch: number;
  captures: number;
  distanceTraveled: number;
} => {
  const playerTokens = tokens.filter(t => t.player === player);
  
  return {
    finished: playerTokens.filter(t => t.isFinished).length,
    onBoard: playerTokens.filter(t => !t.isHome && !t.isFinished && !t.isInHomeStretch).length,
    atHome: playerTokens.filter(t => t.isHome).length,
    inHomeStretch: playerTokens.filter(t => t.isInHomeStretch).length,
    captures: playerTokens.reduce((sum, t) => sum + (t.capturedCount ?? 0), 0),
    distanceTraveled: playerTokens.reduce((sum, t) => sum + (t.distanceTraveled ?? 0), 0),
  };
};

export const formatGameTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const calculateElapsedTime = (startTime: number, pausedDuration: number = 0): number => {
  if (startTime === 0) return 0;
  return Date.now() - startTime - pausedDuration;
};

export const generateMoveDescription = (
  isEnterPlay: boolean,
  isFinish: boolean,
  isCapture: boolean,
  from: number,
  to: number
): string => {
  if (isEnterPlay) {
    return 'Left home base';
  }
  if (isFinish) {
    return 'Reached center home!';
  }
  if (isCapture) {
    return `Captured opponent!`;
  }
  return `Moved ${to - from} spaces`;
};

export const canUndoMove = (history: MoveHistoryItem[]): boolean => {
  return history.length > 0;
};

export const getLastMoveByPlayer = (
  history: MoveHistoryItem[],
  player: PlayerType
): MoveHistoryItem | null => {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].player === player) {
      return history[i];
    }
  }
  return null;
};

export const serializeGameState = (state: LudoGameState): string => {
  return JSON.stringify(state);
};

export const deserializeGameState = (data: string): LudoGameState => {
  return JSON.parse(data) as LudoGameState;
};

export const cloneGameState = (state: LudoGameState): LudoGameState => {
  return JSON.parse(JSON.stringify(state));
};

export const validateGameState = (state: LudoGameState): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!state.gameId) {
    errors.push('Missing game ID');
  }
  
  if (!state.tokens || state.tokens.length === 0) {
    errors.push('No tokens in game state');
  }
  
  if (!state.players || state.players.length === 0) {
    errors.push('No players in game state');
  }
  
  const validPlayers: PlayerType[] = ['player', 'ai', 'player2', 'player3', 'player4'];
  if (!validPlayers.includes(state.currentPlayer)) {
    errors.push(`Invalid current player: ${state.currentPlayer}`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};
