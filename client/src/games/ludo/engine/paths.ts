import type { Position } from '../types';

const PLAYER_PATH: Position[] = [];
const AI_PATH: Position[] = [];

const generatePaths = (): void => {
  if (PLAYER_PATH.length > 0) return;
  
  const basePath: Position[] = [
    { x: 6, y: 13 }, { x: 6, y: 12 }, { x: 6, y: 11 }, { x: 6, y: 10 }, { x: 6, y: 9 },
    { x: 5, y: 8 }, { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 2, y: 8 }, { x: 1, y: 8 }, { x: 0, y: 8 },
    { x: 0, y: 7 },
    { x: 0, y: 6 }, { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 },
    { x: 6, y: 5 }, { x: 6, y: 4 }, { x: 6, y: 3 }, { x: 6, y: 2 }, { x: 6, y: 1 }, { x: 6, y: 0 },
    { x: 7, y: 0 },
    { x: 8, y: 0 }, { x: 8, y: 1 }, { x: 8, y: 2 }, { x: 8, y: 3 }, { x: 8, y: 4 }, { x: 8, y: 5 },
    { x: 9, y: 6 }, { x: 10, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }, { x: 13, y: 6 }, { x: 14, y: 6 },
    { x: 14, y: 7 },
    { x: 14, y: 8 }, { x: 13, y: 8 }, { x: 12, y: 8 }, { x: 11, y: 8 }, { x: 10, y: 8 }, { x: 9, y: 8 },
    { x: 8, y: 9 }, { x: 8, y: 10 }, { x: 8, y: 11 }, { x: 8, y: 12 }, { x: 8, y: 13 }, { x: 8, y: 14 },
    { x: 7, y: 14 },
  ];

  const playerHomeStretch: Position[] = [
    { x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, { x: 7, y: 10 }, { x: 7, y: 9 }, { x: 7, y: 8 },
  ];

  const aiHomeStretch: Position[] = [
    { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 7, y: 6 },
  ];

  for (let i = 0; i < basePath.length; i++) {
    PLAYER_PATH.push(basePath[i]);
  }
  for (let i = 0; i < playerHomeStretch.length; i++) {
    PLAYER_PATH.push(playerHomeStretch[i]);
  }

  for (let i = 0; i < basePath.length; i++) {
    AI_PATH.push(basePath[(i + 26) % basePath.length]);
  }
  for (let i = 0; i < aiHomeStretch.length; i++) {
    AI_PATH.push(aiHomeStretch[i]);
  }
};

generatePaths();

export const getPlayerPath = (): Position[] => PLAYER_PATH;
export const getAIPath = (): Position[] => AI_PATH;

export const getPlayerHomePositions = (): Position[] => [
  { x: 2, y: 11 }, { x: 3, y: 11 }, { x: 2, y: 12 }, { x: 3, y: 12 },
];

export const getAIHomePositions = (): Position[] => [
  { x: 11, y: 2 }, { x: 12, y: 2 }, { x: 11, y: 3 }, { x: 12, y: 3 },
];

export const getPathForPlayer = (player: 'player' | 'ai'): Position[] => {
  return player === 'player' ? PLAYER_PATH : AI_PATH;
};

export const getHomePositionsForPlayer = (player: 'player' | 'ai'): Position[] => {
  return player === 'player' ? getPlayerHomePositions() : getAIHomePositions();
};
