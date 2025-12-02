/**
 * PROFESSIONAL LUDO GAME - GAME RULES ENGINE
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains all game rules, move validation, capture logic,
 * and win condition checking.
 */

import type { 
  Token, 
  PlayerType, 
  PlayerColor, 
  DiceCount, 
  DiceResult, 
  Position, 
  Move,
  MoveResult,
  MoveHistoryItem
} from '../types';
import { 
  TOTAL_PATH_LENGTH, 
  HOME_STRETCH_LENGTH, 
  SAFE_ZONES,
  GAME_RULES,
  SCORING,
  FINISHED_POSITION
} from '../constants';
import { 
  getPathForColor, 
  getHomePositionsForColor,
  getTokenVisualPosition,
  getColorForPlayer,
  isInHomeStretch,
  isAtFinish,
  isSafeZonePosition,
  wouldCollide
} from './paths';

export const isSafeZone = (position: number): boolean => {
  if (position < 0 || position >= TOTAL_PATH_LENGTH) {
    return false;
  }
  return SAFE_ZONES.includes(position);
};

export const isValidPosition = (position: number): boolean => {
  return position >= -1 && position <= TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
};

export const canExitHome = (
  diceResult: DiceResult, 
  diceCount: DiceCount
): boolean => {
  if (diceCount === 1) {
    return diceResult.total === 6;
  }
  return diceResult.hasSix;
};

export const canMoveToken = (
  token: Token,
  diceTotal: number,
  hasSix: boolean,
  diceCount: DiceCount
): boolean => {
  if (token.isFinished) return false;
  
  if (token.isHome) {
    if (diceCount === 1) {
      return diceTotal === 6;
    }
    return hasSix;
  }
  
  const newPosition = token.position + diceTotal;
  const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
  
  if (GAME_RULES.exactRollToFinish) {
    return newPosition <= maxPosition;
  }
  
  return newPosition <= maxPosition;
};

export const getMovableTokens = (
  tokens: Token[],
  player: PlayerType,
  diceResult: DiceResult,
  diceCount: DiceCount
): number[] => {
  return tokens
    .filter(t => {
      if (t.player !== player) return false;
      return canMoveToken(t, diceResult.total, diceResult.hasSix, diceCount);
    })
    .map(t => t.id);
};

export const getTokenPosition = (token: Token): Position => {
  return getTokenVisualPosition(token);
};

export const getTokensByPlayer = (tokens: Token[], player: PlayerType): Token[] => {
  return tokens.filter(t => t.player === player);
};

export const getTokensByColor = (tokens: Token[], color: PlayerColor): Token[] => {
  return tokens.filter(t => t.color === color);
};

export const getActiveTokens = (tokens: Token[], player: PlayerType): Token[] => {
  return tokens.filter(t => 
    t.player === player && 
    !t.isHome && 
    !t.isFinished
  );
};

export const getHomeTokens = (tokens: Token[], player: PlayerType): Token[] => {
  return tokens.filter(t => t.player === player && t.isHome);
};

export const getFinishedTokens = (tokens: Token[], player: PlayerType): Token[] => {
  return tokens.filter(t => t.player === player && t.isFinished);
};

export const checkWinner = (tokens: Token[]): PlayerType | null => {
  const playerTypes: PlayerType[] = ['player', 'ai', 'player2', 'player3', 'player4'];
  
  for (const playerType of playerTypes) {
    const playerTokens = tokens.filter(t => t.player === playerType);
    if (playerTokens.length === 0) continue;
    
    if (playerTokens.every(t => t.isFinished)) {
      return playerType;
    }
  }
  
  return null;
};

export const getWinners = (tokens: Token[]): PlayerType[] => {
  const winners: PlayerType[] = [];
  const playerTypes: PlayerType[] = ['player', 'ai', 'player2', 'player3', 'player4'];
  
  for (const playerType of playerTypes) {
    const playerTokens = tokens.filter(t => t.player === playerType);
    if (playerTokens.length === 0) continue;
    
    if (playerTokens.every(t => t.isFinished)) {
      winners.push(playerType);
    }
  }
  
  return winners;
};

export const checkCaptureOpportunity = (
  movingToken: Token,
  newPosition: number,
  allTokens: Token[]
): Token | null => {
  if (!GAME_RULES.captureEnabled) return null;
  
  if (newPosition >= TOTAL_PATH_LENGTH) return null;
  
  if (GAME_RULES.safeZonesEnabled && isSafeZone(newPosition)) return null;
  
  const path = getPathForColor(movingToken.color);
  if (newPosition >= path.length) return null;
  
  const targetPos = path[newPosition];
  
  const enemyTokens = allTokens.filter(t => 
    t.player !== movingToken.player && 
    t.color !== movingToken.color &&
    !t.isHome && 
    !t.isFinished
  );
  
  for (const enemyToken of enemyTokens) {
    const enemyPos = getTokenPosition(enemyToken);
    
    if (enemyPos.x === targetPos.x && enemyPos.y === targetPos.y) {
      if (GAME_RULES.safeZonesEnabled && isSafeZone(enemyToken.position)) {
        continue;
      }
      return enemyToken;
    }
  }
  
  return null;
};

export const getAllPossibleMoves = (
  tokens: Token[],
  player: PlayerType,
  diceResult: DiceResult,
  diceCount: DiceCount
): Move[] => {
  const moves: Move[] = [];
  const movableTokenIds = getMovableTokens(tokens, player, diceResult, diceCount);
  const color = getColorForPlayer(player);
  const path = getPathForColor(color);
  
  for (const tokenId of movableTokenIds) {
    const token = tokens.find(t => t.id === tokenId);
    if (!token) continue;
    
    let fromPosition = token.position;
    let toPosition: number;
    let isEnterPlay = false;
    
    if (token.isHome) {
      fromPosition = -1;
      toPosition = 0;
      isEnterPlay = true;
    } else {
      toPosition = token.position + diceResult.total;
    }
    
    if (toPosition > TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH) {
      continue;
    }
    
    const capturedToken = checkCaptureOpportunity(token, toPosition, tokens);
    const isFinish = toPosition === TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
    const isEnterHomeStretch = fromPosition < TOTAL_PATH_LENGTH && toPosition >= TOTAL_PATH_LENGTH;
    const isSafe = isSafeZone(toPosition);
    
    const fromPos = token.isHome 
      ? getHomePositionsForColor(color)[token.homeBaseIndex ?? (token.id % 4)]
      : path[fromPosition];
    
    const toPos = isFinish 
      ? { x: 7, y: 7 }
      : path[Math.min(toPosition, path.length - 1)];
    
    const move: Move = {
      tokenId,
      from: fromPosition,
      to: toPosition,
      fromPosition: { ...fromPos },
      toPosition: { ...toPos },
      diceValue: diceResult.total,
      isCapture: !!capturedToken,
      capturedTokenId: capturedToken?.id,
      isFinish,
      isEnterPlay,
      isEnterHomeStretch,
      isSafeZone: isSafe,
      priority: 0,
      score: 0,
    };
    
    move.score = calculateMoveScore(move, token, tokens, player);
    move.priority = calculateMovePriority(move);
    
    moves.push(move);
  }
  
  return moves.sort((a, b) => b.priority - a.priority);
};

export const calculateMoveScore = (
  move: Move,
  token: Token,
  allTokens: Token[],
  player: PlayerType
): number => {
  let score = 0;
  
  if (move.isCapture) {
    score += SCORING.captureOpponent;
  }
  
  if (move.isFinish) {
    score += SCORING.finishToken;
  }
  
  if (move.isEnterPlay) {
    score += 30;
  }
  
  if (move.isSafeZone) {
    score += 15;
  }
  
  if (move.isEnterHomeStretch) {
    score += 20;
  }
  
  score += (move.to - move.from);
  
  return score;
};

export const calculateMovePriority = (move: Move): number => {
  let priority = 0;
  
  if (move.isFinish) priority += 100;
  if (move.isCapture) priority += 80;
  if (move.isEnterHomeStretch) priority += 40;
  if (move.isEnterPlay) priority += 30;
  if (move.isSafeZone) priority += 20;
  
  return priority;
};

export const executeMove = (
  tokens: Token[],
  move: Move,
  player: PlayerType,
  turnNumber: number,
  diceValues: number[]
): { 
  updatedTokens: Token[]; 
  moveResult: MoveResult;
  historyItem: MoveHistoryItem;
} => {
  const newTokens = tokens.map(t => ({ ...t }));
  const token = newTokens.find(t => t.id === move.tokenId);
  
  if (!token) {
    throw new Error(`Token ${move.tokenId} not found`);
  }
  
  let capturedToken: Token | undefined;
  
  if (move.isCapture && move.capturedTokenId !== undefined) {
    capturedToken = newTokens.find(t => t.id === move.capturedTokenId);
    if (capturedToken) {
      capturedToken.position = -1;
      capturedToken.isHome = true;
      capturedToken.isFinished = false;
      capturedToken.state = 'home';
      capturedToken.canMove = true;
    }
  }
  
  if (token.isHome) {
    token.isHome = false;
    token.position = 0;
    token.state = 'in_play';
  } else {
    token.position = move.to;
  }
  
  if (move.isFinish) {
    token.isFinished = true;
    token.state = 'finished';
    token.position = FINISHED_POSITION;
  } else if (isInHomeStretch(token.position)) {
    token.isInHomeStretch = true;
    token.state = 'in_home_stretch';
  }
  
  token.distanceTraveled = (token.distanceTraveled ?? 0) + Math.abs(move.to - move.from);
  token.lastMoveTime = Date.now();
  
  if (move.isCapture) {
    token.capturedCount = (token.capturedCount ?? 0) + 1;
  }
  
  const earnedBonusTurn = 
    (GAME_RULES.bonusTurnOnCapture && move.isCapture) ||
    (GAME_RULES.bonusTurnOnFinish && move.isFinish);
  
  const moveResult: MoveResult = {
    move,
    wasCapture: move.isCapture,
    capturedToken,
    reachedHome: move.isFinish,
    earnedBonusTurn,
    timestamp: Date.now(),
  };
  
  const color = getColorForPlayer(player);
  let description = '';
  
  if (move.isEnterPlay) {
    description = 'Left home base';
  } else if (move.isFinish) {
    description = 'Reached center home!';
  } else if (move.isCapture) {
    description = `Captured opponent at position ${move.to}`;
  } else if (move.isEnterHomeStretch) {
    description = 'Entered home stretch';
  } else {
    description = `Moved from ${move.from} to ${move.to}`;
  }
  
  const historyItem: MoveHistoryItem = {
    player,
    playerColor: color,
    tokenId: move.tokenId,
    from: move.from,
    to: move.to,
    fromPosition: move.fromPosition,
    toPosition: move.toPosition,
    wasCapture: move.isCapture,
    capturedTokenId: move.capturedTokenId,
    capturedPlayerColor: capturedToken?.color,
    reachedHome: move.isFinish,
    wasEnterPlay: move.isEnterPlay,
    diceValues,
    turnNumber,
    timestamp: Date.now(),
    description,
  };
  
  return {
    updatedTokens: newTokens,
    moveResult,
    historyItem,
  };
};

export const getMaxPosition = (): number => {
  return TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
};

export const willReachHome = (currentPosition: number, total: number): boolean => {
  return currentPosition + total >= getMaxPosition();
};

export const wouldOvershoot = (currentPosition: number, total: number): boolean => {
  return currentPosition + total > getMaxPosition();
};

export const getProgress = (token: Token): number => {
  if (token.isHome) return 0;
  if (token.isFinished) return 100;
  
  const maxPos = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
  return Math.min(100, (token.position / maxPos) * 100);
};

export const getPlayerProgress = (tokens: Token[], player: PlayerType): number => {
  const playerTokens = tokens.filter(t => t.player === player);
  if (playerTokens.length === 0) return 0;
  
  const totalProgress = playerTokens.reduce((sum, token) => sum + getProgress(token), 0);
  return totalProgress / playerTokens.length;
};

export const calculateScore = (
  tokens: Token[], 
  player: PlayerType,
  captures: number,
  turns: number
): number => {
  const playerTokens = tokens.filter(t => t.player === player);
  
  let score = 0;
  
  for (const token of playerTokens) {
    if (token.isFinished) {
      score += SCORING.finishToken;
    }
    
    score += (token.distanceTraveled ?? 0) * SCORING.cellMoved;
  }
  
  score += captures * SCORING.captureOpponent;
  
  const allFinished = playerTokens.every(t => t.isFinished);
  if (allFinished) {
    score += SCORING.winBonus;
    
    if (turns <= SCORING.fastWinThreshold) {
      score = Math.floor(score * SCORING.fastWinMultiplier);
    }
  }
  
  return score;
};

export const shouldGrantBonusTurn = (
  diceResult: DiceResult,
  moveResult?: MoveResult
): boolean => {
  if (diceResult.hasSix && GAME_RULES.bonusTurnOnSix) {
    return true;
  }
  
  if (moveResult?.wasCapture && GAME_RULES.bonusTurnOnCapture) {
    return true;
  }
  
  if (moveResult?.reachedHome && GAME_RULES.bonusTurnOnFinish) {
    return true;
  }
  
  return false;
};

export const shouldForfeitTurn = (consecutiveSixes: number): boolean => {
  return consecutiveSixes >= GAME_RULES.maxConsecutiveSixes;
};

export const validateMove = (
  tokens: Token[],
  move: Move,
  player: PlayerType,
  diceResult: DiceResult
): { valid: boolean; error?: string } => {
  const token = tokens.find(t => t.id === move.tokenId);
  
  if (!token) {
    return { valid: false, error: 'Token not found' };
  }
  
  if (token.player !== player) {
    return { valid: false, error: 'Not your token' };
  }
  
  if (token.isFinished) {
    return { valid: false, error: 'Token already finished' };
  }
  
  if (token.isHome && !canExitHome(diceResult, 1)) {
    return { valid: false, error: 'Need a 6 to exit home' };
  }
  
  if (!token.isHome && wouldOvershoot(token.position, diceResult.total)) {
    return { valid: false, error: 'Move would overshoot finish' };
  }
  
  return { valid: true };
};

export const isGameOver = (tokens: Token[]): boolean => {
  return checkWinner(tokens) !== null;
};

export const getGameState = (tokens: Token[]): {
  isOver: boolean;
  winner: PlayerType | null;
  rankings: PlayerType[];
} => {
  const winner = checkWinner(tokens);
  const rankings = getWinners(tokens);
  
  return {
    isOver: winner !== null,
    winner,
    rankings,
  };
};
