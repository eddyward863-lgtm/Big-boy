import type { Board, Piece, Position } from '../types';
import { BOARD_SIZE } from '../constants';

export const createInitialBoard = (): Board => {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { owner: 'ai', type: 'normal' };
      }
    }
  }
  
  for (let row = 5; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { owner: 'player', type: 'normal' };
      }
    }
  }
  
  return board;
};

export const copyBoard = (board: Board): Board => {
  return board.map(row => row.map(cell => cell ? { ...cell } : null));
};

export const posEqual = (a: Position, b: Position): boolean => {
  return a.row === b.row && a.col === b.col;
};

export const getPieceAt = (board: Board, pos: Position): Piece | null => {
  if (pos.row < 0 || pos.row >= BOARD_SIZE || pos.col < 0 || pos.col >= BOARD_SIZE) {
    return null;
  }
  return board[pos.row][pos.col];
};

export const isValidPosition = (pos: Position): boolean => {
  return pos.row >= 0 && pos.row < BOARD_SIZE && pos.col >= 0 && pos.col < BOARD_SIZE;
};

export const isDarkSquare = (row: number, col: number): boolean => {
  return (row + col) % 2 === 1;
};
