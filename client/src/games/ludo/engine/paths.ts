/**
 * PROFESSIONAL LUDO GAME - PATH SYSTEM
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains the complete path system for all players,
 * including main paths, home stretches, and position calculations.
 */

import type { Position, PlayerType, PlayerColor, Token, TokenState } from '../types';
import {
  MAIN_PATH,
  HOME_STRETCH_POSITIONS,
  HOME_BASE_POSITIONS,
  PLAYER_START_POSITIONS,
  HOME_STRETCH_ENTRY,
  TOTAL_PATH_LENGTH,
  HOME_STRETCH_LENGTH,
  HOME_BASE_POSITION,
  FINISHED_POSITION,
  SAFE_ZONES,
  CENTER_HOME,
} from '../constants';

const PLAYER_PATH: Position[] = [];
const AI_PATH: Position[] = [];
const GREEN_PATH: Position[] = [];
const YELLOW_PATH: Position[] = [];

const generateAllPaths = (): void => {
  if (PLAYER_PATH.length > 0) return;

  const playerHomeStretch: Position[] = [
    { x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, 
    { x: 7, y: 10 }, { x: 7, y: 9 }, { x: 7, y: 8 },
  ];

  const aiHomeStretch: Position[] = [
    { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 },
    { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 7, y: 6 },
  ];

  const greenHomeStretch: Position[] = [
    { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 },
    { x: 4, y: 7 }, { x: 5, y: 7 }, { x: 6, y: 7 },
  ];

  const yellowHomeStretch: Position[] = [
    { x: 13, y: 7 }, { x: 12, y: 7 }, { x: 11, y: 7 },
    { x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 },
  ];

  for (let i = 0; i < MAIN_PATH.length; i++) {
    PLAYER_PATH.push({ ...MAIN_PATH[i] });
  }
  for (const pos of playerHomeStretch) {
    PLAYER_PATH.push({ ...pos });
  }

  const blueStart = 39;
  for (let i = 0; i < MAIN_PATH.length; i++) {
    AI_PATH.push({ ...MAIN_PATH[(blueStart + i) % MAIN_PATH.length] });
  }
  for (const pos of aiHomeStretch) {
    AI_PATH.push({ ...pos });
  }

  const greenStart = 13;
  for (let i = 0; i < MAIN_PATH.length; i++) {
    GREEN_PATH.push({ ...MAIN_PATH[(greenStart + i) % MAIN_PATH.length] });
  }
  for (const pos of greenHomeStretch) {
    GREEN_PATH.push({ ...pos });
  }

  const yellowStart = 26;
  for (let i = 0; i < MAIN_PATH.length; i++) {
    YELLOW_PATH.push({ ...MAIN_PATH[(yellowStart + i) % MAIN_PATH.length] });
  }
  for (const pos of yellowHomeStretch) {
    YELLOW_PATH.push({ ...pos });
  }
};

generateAllPaths();

export const getPlayerPath = (): Position[] => PLAYER_PATH;
export const getAIPath = (): Position[] => AI_PATH;
export const getGreenPath = (): Position[] => GREEN_PATH;
export const getYellowPath = (): Position[] => YELLOW_PATH;

export const getPlayerHomePositions = (): Position[] => [
  { x: 1.5, y: 10.5 },
  { x: 3.5, y: 10.5 },
  { x: 1.5, y: 12.5 },
  { x: 3.5, y: 12.5 },
];

export const getAIHomePositions = (): Position[] => [
  { x: 10.5, y: 1.5 },
  { x: 12.5, y: 1.5 },
  { x: 10.5, y: 3.5 },
  { x: 12.5, y: 3.5 },
];

export const getGreenHomePositions = (): Position[] => [
  { x: 1.5, y: 1.5 },
  { x: 3.5, y: 1.5 },
  { x: 1.5, y: 3.5 },
  { x: 3.5, y: 3.5 },
];

export const getYellowHomePositions = (): Position[] => [
  { x: 10.5, y: 10.5 },
  { x: 12.5, y: 10.5 },
  { x: 10.5, y: 12.5 },
  { x: 12.5, y: 12.5 },
];

export function getPathForColor(color: PlayerColor): Position[] {
  switch (color) {
    case 'red': return PLAYER_PATH;
    case 'blue': return AI_PATH;
    case 'green': return GREEN_PATH;
    case 'yellow': return YELLOW_PATH;
    default: return PLAYER_PATH;
  }
}

export function getHomePositionsForColor(color: PlayerColor): Position[] {
  switch (color) {
    case 'red': return getPlayerHomePositions();
    case 'blue': return getAIHomePositions();
    case 'green': return getGreenHomePositions();
    case 'yellow': return getYellowHomePositions();
    default: return getPlayerHomePositions();
  }
}

export function getPathForPlayer(player: PlayerType): Position[] {
  const colorMap: Record<PlayerType, PlayerColor> = {
    player: 'red',
    ai: 'blue',
    player2: 'green',
    player3: 'yellow',
    player4: 'blue',
  };
  return getPathForColor(colorMap[player]);
}

export function getHomePositionsForPlayer(player: PlayerType): Position[] {
  const colorMap: Record<PlayerType, PlayerColor> = {
    player: 'red',
    ai: 'blue',
    player2: 'green',
    player3: 'yellow',
    player4: 'blue',
  };
  return getHomePositionsForColor(colorMap[player]);
}

export function getColorForPlayer(playerType: PlayerType): PlayerColor {
  const colorMap: Record<PlayerType, PlayerColor> = {
    player: 'red',
    ai: 'blue',
    player2: 'green',
    player3: 'yellow',
    player4: 'blue',
  };
  return colorMap[playerType];
}

export function getTokenVisualPosition(token: Token): Position {
  if (token.isHome || token.position === HOME_BASE_POSITION || token.position < 0) {
    const homePositions = getHomePositionsForColor(token.color);
    const homeIndex = (token.homeBaseIndex ?? (token.id % 4)) % homePositions.length;
    return { ...homePositions[homeIndex] };
  }
  
  if (token.isFinished || token.position >= FINISHED_POSITION) {
    return { ...CENTER_HOME };
  }
  
  const path = getPathForColor(token.color);
  
  if (token.position >= 0 && token.position < path.length) {
    return { ...path[token.position] };
  }
  
  return { ...CENTER_HOME };
}

export function getMainPathPosition(pathIndex: number): Position {
  const safeIndex = ((pathIndex % TOTAL_PATH_LENGTH) + TOTAL_PATH_LENGTH) % TOTAL_PATH_LENGTH;
  return { ...MAIN_PATH[safeIndex] };
}

export function toGlobalPathIndex(playerPosition: number, color: PlayerColor): number {
  if (playerPosition < 0 || playerPosition >= TOTAL_PATH_LENGTH) {
    return -1;
  }
  
  const startIndex = PLAYER_START_POSITIONS[color];
  return (startIndex + playerPosition) % TOTAL_PATH_LENGTH;
}

export function toPlayerPathIndex(globalIndex: number, color: PlayerColor): number {
  if (globalIndex < 0 || globalIndex >= TOTAL_PATH_LENGTH) {
    return -1;
  }
  
  const startIndex = PLAYER_START_POSITIONS[color];
  return (globalIndex - startIndex + TOTAL_PATH_LENGTH) % TOTAL_PATH_LENGTH;
}

export function getHomeStretchEntry(color: PlayerColor): number {
  return HOME_STRETCH_ENTRY[color];
}

export function isInHomeStretch(position: number): boolean {
  return position >= TOTAL_PATH_LENGTH && position < TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
}

export function isAtFinish(position: number): boolean {
  return position >= FINISHED_POSITION;
}

export function getHomeStretchIndex(position: number): number {
  if (!isInHomeStretch(position)) return -1;
  return position - TOTAL_PATH_LENGTH;
}

export function getHomeBasePosition(color: PlayerColor, tokenIndex: number): Position {
  const homePositions = getHomePositionsForColor(color);
  const safeIndex = tokenIndex % homePositions.length;
  return { ...homePositions[safeIndex] };
}

export function isSafeZonePosition(position: number): boolean {
  return SAFE_ZONES.includes(position);
}

export function isStartingPoint(position: number): boolean {
  return Object.values(PLAYER_START_POSITIONS).includes(position);
}

export function getDistance(from: number, to: number): number {
  if (from < 0 || to < 0) return -1;
  
  if (to >= from) {
    return to - from;
  }
  
  return TOTAL_PATH_LENGTH - from + to;
}

export function getPathBetween(from: number, to: number, color: PlayerColor): Position[] {
  const path = getPathForColor(color);
  const positions: Position[] = [];
  
  if (from < 0 || to < 0 || to <= from) {
    return positions;
  }
  
  for (let i = from + 1; i < to; i++) {
    if (i < path.length) {
      positions.push({ ...path[i] });
    }
  }
  
  return positions;
}

export function getNextSafeZone(fromPosition: number): number {
  for (const safePos of SAFE_ZONES) {
    if (safePos > fromPosition) {
      return safePos;
    }
  }
  return SAFE_ZONES[0];
}

export function getPrevSafeZone(fromPosition: number): number {
  for (let i = SAFE_ZONES.length - 1; i >= 0; i--) {
    if (SAFE_ZONES[i] < fromPosition) {
      return SAFE_ZONES[i];
    }
  }
  return SAFE_ZONES[SAFE_ZONES.length - 1];
}

export function getStepsToFinish(token: Token): number {
  if (token.isHome) {
    return TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH + 1;
  }
  
  if (token.isFinished) {
    return 0;
  }
  
  const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
  return Math.max(0, maxPosition - token.position);
}

export function wouldFinish(currentPosition: number, diceValue: number): boolean {
  const targetPosition = currentPosition + diceValue;
  return targetPosition === TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
}

export function isValidMove(currentPosition: number, diceValue: number): boolean {
  if (currentPosition < 0) {
    return diceValue === 6;
  }
  
  const targetPosition = currentPosition + diceValue;
  return targetPosition <= TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
}

export function wouldCollide(
  movingToken: Token, 
  targetPosition: number, 
  allTokens: Token[]
): Token | null {
  const movingPath = getPathForColor(movingToken.color);
  
  if (targetPosition < 0 || targetPosition >= TOTAL_PATH_LENGTH) {
    return null;
  }
  
  const targetVisualPos = movingPath[targetPosition];
  
  for (const token of allTokens) {
    if (token.id === movingToken.id) continue;
    if (token.isHome || token.isFinished) continue;
    if (token.color === movingToken.color) continue;
    
    const tokenPath = getPathForColor(token.color);
    if (token.position >= 0 && token.position < TOTAL_PATH_LENGTH) {
      const tokenVisualPos = tokenPath[token.position];
      
      if (targetVisualPos.x === tokenVisualPos.x && targetVisualPos.y === tokenVisualPos.y) {
        return token;
      }
    }
  }
  
  return null;
}

export function getTokensAtPosition(position: Position, tokens: Token[]): Token[] {
  return tokens.filter(token => {
    if (token.isHome || token.isFinished) return false;
    const tokenPos = getTokenVisualPosition(token);
    return tokenPos.x === position.x && tokenPos.y === position.y;
  });
}

export function getTokensOnPath(tokens: Token[], color: PlayerColor): Token[] {
  return tokens.filter(token => 
    token.color === color && 
    !token.isHome && 
    !token.isFinished && 
    token.position >= 0 &&
    token.position < TOTAL_PATH_LENGTH
  );
}

export function getTokensInHomeStretch(tokens: Token[], color: PlayerColor): Token[] {
  return tokens.filter(token => 
    token.color === color && 
    !token.isHome && 
    !token.isFinished && 
    token.position >= TOTAL_PATH_LENGTH &&
    token.position < TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH
  );
}

export function getAnimationPath(
  token: Token, 
  fromPosition: number, 
  toPosition: number
): Position[] {
  const path = getPathForColor(token.color);
  const positions: Position[] = [];
  
  if (fromPosition < 0) {
    positions.push(getHomeBasePosition(token.color, token.homeBaseIndex ?? (token.id % 4)));
    for (let i = 0; i <= Math.min(toPosition, path.length - 1); i++) {
      positions.push({ ...path[i] });
    }
    return positions;
  }
  
  for (let i = fromPosition; i <= Math.min(toPosition, path.length - 1); i++) {
    if (i < path.length) {
      positions.push({ ...path[i] });
    }
  }
  
  return positions;
}

export function getCaptureTrailPath(
  fromPosition: Position, 
  toPosition: Position, 
  segments: number = 20
): Position[] {
  const path: Position[] = [];
  const midX = (fromPosition.x + toPosition.x) / 2;
  const midY = Math.min(fromPosition.y, toPosition.y) - 3;
  
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const u = 1 - t;
    
    const x = u * u * fromPosition.x + 2 * u * t * midX + t * t * toPosition.x;
    const y = u * u * fromPosition.y + 2 * u * t * midY + t * t * toPosition.y;
    
    path.push({ x, y });
  }
  
  return path;
}

export function getGhostPosition(token: Token, diceValue: number): Position | null {
  if (token.isHome && diceValue !== 6) {
    return null;
  }
  
  if (token.isFinished) {
    return null;
  }
  
  const newPosition = token.isHome ? 0 : token.position + diceValue;
  
  if (!isValidMove(token.position, diceValue)) {
    return null;
  }
  
  const path = getPathForColor(token.color);
  
  if (newPosition >= path.length) {
    if (newPosition === TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH) {
      return { ...CENTER_HOME };
    }
    return null;
  }
  
  return { ...path[newPosition] };
}

export function getMainPathCells(): Array<{
  position: Position;
  index: number;
  isSafe: boolean;
  isStart: boolean;
  startColor: PlayerColor | null;
}> {
  return MAIN_PATH.map((pos, index) => {
    const isSafe = SAFE_ZONES.includes(index);
    const startColorEntry = Object.entries(PLAYER_START_POSITIONS).find(
      ([, startIndex]) => startIndex === index
    );
    
    return {
      position: { ...pos },
      index,
      isSafe,
      isStart: !!startColorEntry,
      startColor: startColorEntry ? (startColorEntry[0] as PlayerColor) : null,
    };
  });
}

export function getHomeStretchCells(color: PlayerColor): Array<{
  position: Position;
  index: number;
}> {
  return HOME_STRETCH_POSITIONS[color].map((pos, index) => ({
    position: { ...pos },
    index,
  }));
}

export function getSafeZonePositions(): Position[] {
  return SAFE_ZONES.map(index => ({ ...MAIN_PATH[index] }));
}

export function getTokenState(position: number): TokenState {
  if (position === HOME_BASE_POSITION || position < 0) {
    return 'home';
  }
  
  if (position >= FINISHED_POSITION) {
    return 'finished';
  }
  
  if (position >= TOTAL_PATH_LENGTH) {
    return 'in_home_stretch';
  }
  
  return 'in_play';
}

export function calculatePathDistance(positions: Position[]): number {
  let distance = 0;
  
  for (let i = 1; i < positions.length; i++) {
    const dx = positions[i].x - positions[i - 1].x;
    const dy = positions[i].y - positions[i - 1].y;
    distance += Math.sqrt(dx * dx + dy * dy);
  }
  
  return distance;
}

export function validatePaths(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  for (const color of ['red', 'green', 'yellow', 'blue'] as PlayerColor[]) {
    const path = getPathForColor(color);
    
    if (path.length !== TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH) {
      errors.push(`Path for ${color} has incorrect length: ${path.length}`);
    }
    
    const homePositions = getHomePositionsForColor(color);
    if (homePositions.length !== 4) {
      errors.push(`Home base for ${color} has incorrect positions: ${homePositions.length}`);
    }
    
    const homeStretch = HOME_STRETCH_POSITIONS[color];
    if (homeStretch.length !== HOME_STRETCH_LENGTH) {
      errors.push(`Home stretch for ${color} has incorrect length: ${homeStretch.length}`);
    }
  }
  
  if (MAIN_PATH.length !== TOTAL_PATH_LENGTH) {
    errors.push(`Main path has incorrect length: ${MAIN_PATH.length}`);
  }
  
  for (const safeZone of SAFE_ZONES) {
    if (safeZone < 0 || safeZone >= TOTAL_PATH_LENGTH) {
      errors.push(`Invalid safe zone index: ${safeZone}`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
