import type { Board, Move, Player, PieceCounts, Position } from '../types';
import { BOARD_SIZE } from '../constants';
import { copyBoard } from './board';
import { getValidMoves } from './moves';

export const applyMove = (board: Board, move: Move): Board => {
  const newBoard = copyBoard(board);
  const piece = newBoard[move.from.row][move.from.col];
  if (!piece) return newBoard;
  
  newBoard[move.from.row][move.from.col] = null;
  move.captures.forEach(cap => { 
    newBoard[cap.row][cap.col] = null; 
  });
  
  if ((piece.owner === 'player' && move.to.row === 0) || 
      (piece.owner === 'ai' && move.to.row === BOARD_SIZE - 1)) {
    piece.type = 'king';
  }
  newBoard[move.to.row][move.to.col] = piece;
  return newBoard;
};

export const countPieces = (board: Board): PieceCounts => {
  let player = 0, ai = 0, playerKings = 0, aiKings = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      if (p) { 
        if (p.owner === 'player') {
          player++;
          if (p.type === 'king') playerKings++;
        } else {
          ai++;
          if (p.type === 'king') aiKings++;
        }
      }
    }
  }
  return { player, ai, playerKings, aiKings };
};

export const checkWinner = (board: Board, currentPlayer: Player): Player | null => {
  const counts = countPieces(board);
  
  if (counts.player === 0) return 'ai';
  if (counts.ai === 0) return 'player';
  
  const moves = getValidMoves(board, currentPlayer);
  if (moves.length === 0) {
    return currentPlayer === 'player' ? 'ai' : 'player';
  }
  
  return null;
};

export const shouldPromote = (player: Player, toRow: number): boolean => {
  return (player === 'player' && toRow === 0) || 
         (player === 'ai' && toRow === BOARD_SIZE - 1);
};

export const isValidMovePosition = (
  board: Board, 
  player: Player, 
  from: Position, 
  to: Position
): Move | null => {
  const moves = getValidMoves(board, player);
  return moves.find(m => 
    m.from.row === from.row && 
    m.from.col === from.col && 
    m.to.row === to.row && 
    m.to.col === to.col
  ) || null;
};

export const isMandatoryCapture = (board: Board, player: Player): boolean => {
  const moves = getValidMoves(board, player);
  return moves.length > 0 && moves[0].isJump;
};
