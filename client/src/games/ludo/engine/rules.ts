import type { Token, Player, DiceCount, Position } from '../types';
import { TOTAL_PATH_LENGTH, HOME_STRETCH_LENGTH, SAFE_ZONES } from '../constants';
import { getPlayerPath, getAIPath, getPlayerHomePositions, getAIHomePositions } from './paths';

export const isSafeZone = (position: number): boolean => {
  return SAFE_ZONES.includes(position % TOTAL_PATH_LENGTH);
};

export const canMoveToken = (
  token: Token,
  total: number,
  hasSix: boolean,
  diceCount: DiceCount
): boolean => {
  if (token.isFinished) return false;
  
  if (token.isHome) {
    if (diceCount === 1) {
      return total === 6;
    }
    return hasSix;
  }
  
  const newPosition = token.position + total;
  const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
  
  return newPosition <= maxPosition;
};

export const getMovableTokens = (
  tokens: Token[],
  player: Player,
  total: number,
  hasSix: boolean,
  diceCount: DiceCount
): number[] => {
  return tokens
    .filter((t) => t.player === player && canMoveToken(t, total, hasSix, diceCount))
    .map((t) => t.id);
};

export const getTokenPosition = (token: Token): Position => {
  if (token.isFinished) {
    return { x: 7, y: 7 };
  }
  
  if (token.isHome) {
    const homePositions = token.player === 'player' ? getPlayerHomePositions() : getAIHomePositions();
    const homeIndex = token.id % 4;
    return homePositions[homeIndex];
  }
  
  const path = token.player === 'player' ? getPlayerPath() : getAIPath();
  if (token.position >= 0 && token.position < path.length) {
    return path[token.position];
  }
  
  return { x: 7, y: 7 };
};

export const checkWinner = (tokens: Token[]): Player | null => {
  const playerTokens = tokens.filter((t) => t.player === 'player');
  const aiTokens = tokens.filter((t) => t.player === 'ai');
  
  if (playerTokens.every((t) => t.isFinished)) {
    return 'player';
  }
  if (aiTokens.every((t) => t.isFinished)) {
    return 'ai';
  }
  return null;
};

export const getTokensByPlayer = (tokens: Token[], player: Player): Token[] => {
  return tokens.filter((t) => t.player === player);
};

export const checkCaptureOpportunity = (
  movingToken: Token,
  newPosition: number,
  allTokens: Token[]
): Token | null => {
  if (newPosition >= TOTAL_PATH_LENGTH) return null;
  
  const path = movingToken.player === 'player' ? getPlayerPath() : getAIPath();
  if (newPosition >= path.length) return null;
  
  const targetPos = path[newPosition];
  const enemyPlayer = movingToken.player === 'player' ? 'ai' : 'player';
  const enemyTokens = allTokens.filter(
    (t) => t.player === enemyPlayer && !t.isHome && !t.isFinished
  );
  
  for (const enemyToken of enemyTokens) {
    const enemyPos = getTokenPosition(enemyToken);
    if (enemyPos.x === targetPos.x && enemyPos.y === targetPos.y && !isSafeZone(enemyToken.position)) {
      return enemyToken;
    }
  }
  
  return null;
};

export const canExitHome = (total: number, hasSix: boolean, diceCount: DiceCount): boolean => {
  if (diceCount === 1) {
    return total === 6;
  }
  return hasSix;
};

export const getMaxPosition = (): number => {
  return TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
};

export const willReachHome = (currentPosition: number, total: number): boolean => {
  return currentPosition + total >= getMaxPosition();
};
