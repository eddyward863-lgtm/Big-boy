import type { Board, Move, AIDifficulty, Player } from '../types';
import { BOARD_SIZE, DIFFICULTY_DEPTHS, PIECE_VALUES } from '../constants';
import { getValidMoves } from './moves';
import { applyMove, countPieces } from './rules';

export const evaluateBoard = (board: Board, depth: number): number => {
  const counts = countPieces(board);
  
  if (counts.player === 0) return 1000 + depth;
  if (counts.ai === 0) return -1000 - depth;
  
  let score = 0;
  
  const pieceValue = PIECE_VALUES.normal;
  const kingValue = PIECE_VALUES.king;
  score += (counts.ai - counts.player) * pieceValue;
  score += (counts.aiKings - counts.playerKings) * (kingValue - pieceValue);
  
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      if (!p) continue;
      
      const isAI = p.owner === 'ai';
      const mult = isAI ? 1 : -1;
      
      if (c >= 3 && c <= 6 && r >= 3 && r <= 6) {
        score += mult * 2;
      }
      
      if (p.type === 'normal') {
        const advance = isAI ? r / (BOARD_SIZE - 1) : (BOARD_SIZE - 1 - r) / (BOARD_SIZE - 1);
        score += mult * advance * 3;
      }
      
      if (c === 0 || c === BOARD_SIZE - 1) {
        score += mult * 1;
      }
      
      if ((isAI && r === 0) || (!isAI && r === BOARD_SIZE - 1)) {
        score += mult * 1;
      }
    }
  }
  
  const aiMoves = getValidMoves(board, 'ai');
  const playerMoves = getValidMoves(board, 'player');
  score += (aiMoves.length - playerMoves.length) * 0.5;
  
  const aiMaxCaptures = aiMoves.length > 0 ? Math.max(...aiMoves.map(m => m.captures.length)) : 0;
  const playerMaxCaptures = playerMoves.length > 0 ? Math.max(...playerMoves.map(m => m.captures.length)) : 0;
  score += (aiMaxCaptures - playerMaxCaptures) * 3;
  
  return score;
};

export const minimax = (
  board: Board, 
  depth: number, 
  alpha: number, 
  beta: number, 
  isMax: boolean,
  originalDepth: number
): { score: number; move: Move | null } => {
  const player: Player = isMax ? 'ai' : 'player';
  const moves = getValidMoves(board, player);
  
  if (depth === 0 || moves.length === 0) {
    return { score: evaluateBoard(board, originalDepth - depth), move: null };
  }
  
  let best: Move | null = null;
  
  const sortedMoves = [...moves].sort((a, b) => {
    const aScore = a.captures.length * 10 + (a.promotesToKing ? 5 : 0);
    const bScore = b.captures.length * 10 + (b.promotesToKing ? 5 : 0);
    return isMax ? bScore - aScore : aScore - bScore;
  });
  
  if (isMax) {
    let maxS = -Infinity;
    for (const m of sortedMoves) {
      const nb = applyMove(board, m);
      const res = minimax(nb, depth - 1, alpha, beta, false, originalDepth);
      if (res.score > maxS) { 
        maxS = res.score; 
        best = m; 
      }
      alpha = Math.max(alpha, res.score);
      if (beta <= alpha) break;
    }
    return { score: maxS, move: best };
  } else {
    let minS = Infinity;
    for (const m of sortedMoves) {
      const nb = applyMove(board, m);
      const res = minimax(nb, depth - 1, alpha, beta, true, originalDepth);
      if (res.score < minS) { 
        minS = res.score; 
        best = m; 
      }
      beta = Math.min(beta, res.score);
      if (beta <= alpha) break;
    }
    return { score: minS, move: best };
  }
};

export const getAIMove = (board: Board, difficulty: AIDifficulty): Move | null => {
  const depth = DIFFICULTY_DEPTHS[difficulty];
  return minimax(board, depth, -Infinity, Infinity, true, depth).move;
};

export const evaluateMoveQuality = (board: Board, move: Move): number => {
  let quality = 0;
  
  quality += move.captures.length * 20;
  
  if (move.promotesToKing) {
    quality += 15;
  }
  
  if (move.to.col === 0 || move.to.col === BOARD_SIZE - 1) {
    quality += 3;
  }
  
  if (move.to.row >= 3 && move.to.row <= 6 && move.to.col >= 3 && move.to.col <= 6) {
    quality += 5;
  }
  
  return quality;
};
