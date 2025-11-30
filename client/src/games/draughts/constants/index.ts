import type { AIDifficulty } from '../types';

export const BOARD_SIZE = 10;

export const DIFFICULTY_DEPTHS: Record<AIDifficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 6
};

export const AI_THINK_TIMES: Record<AIDifficulty, [number, number]> = {
  easy: [500, 1000],
  medium: [1000, 1800],
  hard: [1500, 2500]
};

export const PIECE_VALUES = {
  normal: 10,
  king: 25
};

export const CONFETTI_COLORS = [
  '#FF6B6B', 
  '#4ECDC4', 
  '#45B7D1', 
  '#96CEB4', 
  '#FFEAA7', 
  '#DDA0DD', 
  '#98D8C8', 
  '#FFD700'
];
