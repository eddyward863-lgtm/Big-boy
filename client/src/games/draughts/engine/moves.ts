import type { Board, Move, Piece, Position, Player } from '../types';
import { BOARD_SIZE } from '../constants';
import { copyBoard, posEqual } from './board';

export const getSimpleMoves = (board: Board, pos: Position, piece: Piece): Move[] => {
  const moves: Move[] = [];
  const directions = piece.type === 'king' 
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.owner === 'player' 
      ? [[-1, -1], [-1, 1]]
      : [[1, -1], [1, 1]];
  
  const maxDist = piece.type === 'king' ? BOARD_SIZE - 1 : 1;
  
  for (const [dr, dc] of directions) {
    for (let d = 1; d <= maxDist; d++) {
      const nr = pos.row + dr * d;
      const nc = pos.col + dc * d;
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
      if (board[nr][nc] !== null) break;
      
      const promotesToKing = piece.type === 'normal' && 
        ((piece.owner === 'player' && nr === 0) || (piece.owner === 'ai' && nr === BOARD_SIZE - 1));
      
      moves.push({ 
        from: pos, 
        to: { row: nr, col: nc }, 
        captures: [], 
        isJump: false,
        promotesToKing 
      });
    }
  }
  return moves;
};

export const getJumpMoves = (
  board: Board, 
  pos: Position, 
  piece: Piece, 
  capturedSoFar: Position[]
): Move[] => {
  const moves: Move[] = [];
  const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  
  for (const [dr, dc] of directions) {
    if (piece.type === 'normal') {
      const jumpRow = pos.row + dr;
      const jumpCol = pos.col + dc;
      const landRow = pos.row + dr * 2;
      const landCol = pos.col + dc * 2;
      
      if (landRow < 0 || landRow >= BOARD_SIZE || landCol < 0 || landCol >= BOARD_SIZE) continue;
      if (jumpRow < 0 || jumpRow >= BOARD_SIZE || jumpCol < 0 || jumpCol >= BOARD_SIZE) continue;
      
      const jumped = board[jumpRow][jumpCol];
      if (!jumped || jumped.owner === piece.owner) continue;
      if (capturedSoFar.some(c => posEqual(c, { row: jumpRow, col: jumpCol }))) continue;
      if (board[landRow][landCol] !== null) continue;
      
      const newCaptures = [...capturedSoFar, { row: jumpRow, col: jumpCol }];
      const tempBoard = copyBoard(board);
      tempBoard[pos.row][pos.col] = null;
      tempBoard[jumpRow][jumpCol] = null;
      
      let landingPiece = { ...piece };
      const willPromote = (piece.owner === 'player' && landRow === 0) || (piece.owner === 'ai' && landRow === BOARD_SIZE - 1);
      if (willPromote) {
        landingPiece.type = 'king';
      }
      tempBoard[landRow][landCol] = landingPiece;
      
      const further = getJumpMoves(tempBoard, { row: landRow, col: landCol }, landingPiece, newCaptures);
      
      if (further.length > 0) {
        for (const fj of further) {
          moves.push({ 
            from: pos, 
            to: fj.to, 
            captures: newCaptures.concat(fj.captures.filter(c => !newCaptures.some(nc => posEqual(nc, c)))), 
            isJump: true,
            promotesToKing: willPromote || fj.promotesToKing
          });
        }
      } else {
        moves.push({ 
          from: pos, 
          to: { row: landRow, col: landCol }, 
          captures: newCaptures, 
          isJump: true,
          promotesToKing: willPromote
        });
      }
    } else {
      for (let d = 1; d < BOARD_SIZE; d++) {
        const jumpRow = pos.row + dr * d;
        const jumpCol = pos.col + dc * d;
        if (jumpRow < 0 || jumpRow >= BOARD_SIZE || jumpCol < 0 || jumpCol >= BOARD_SIZE) break;
        
        const cell = board[jumpRow][jumpCol];
        if (cell === null) continue;
        if (cell.owner === piece.owner) break;
        if (capturedSoFar.some(c => posEqual(c, { row: jumpRow, col: jumpCol }))) break;
        
        for (let ld = 1; ld < BOARD_SIZE; ld++) {
          const landRow = jumpRow + dr * ld;
          const landCol = jumpCol + dc * ld;
          if (landRow < 0 || landRow >= BOARD_SIZE || landCol < 0 || landCol >= BOARD_SIZE) break;
          if (board[landRow][landCol] !== null) break;
          
          const newCaptures = [...capturedSoFar, { row: jumpRow, col: jumpCol }];
          const tempBoard = copyBoard(board);
          tempBoard[pos.row][pos.col] = null;
          tempBoard[jumpRow][jumpCol] = null;
          tempBoard[landRow][landCol] = piece;
          
          const further = getJumpMoves(tempBoard, { row: landRow, col: landCol }, piece, newCaptures);
          
          if (further.length > 0) {
            for (const fj of further) {
              moves.push({ 
                from: pos, 
                to: fj.to, 
                captures: newCaptures.concat(fj.captures.filter(c => !newCaptures.some(nc => posEqual(nc, c)))), 
                isJump: true 
              });
            }
          } else {
            moves.push({ 
              from: pos, 
              to: { row: landRow, col: landCol }, 
              captures: newCaptures, 
              isJump: true 
            });
          }
        }
        break;
      }
    }
  }
  return moves;
};

export const getValidMoves = (board: Board, player: Player): Move[] => {
  const allJumps: Move[] = [];
  const allSimple: Move[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (piece && piece.owner === player) {
        const jumps = getJumpMoves(board, { row, col }, piece, []);
        allJumps.push(...jumps);
        if (allJumps.length === 0) {
          const simple = getSimpleMoves(board, { row, col }, piece);
          allSimple.push(...simple);
        }
      }
    }
  }
  
  if (allJumps.length > 0) {
    const maxCaptures = Math.max(...allJumps.map(m => m.captures.length));
    return allJumps.filter(m => m.captures.length === maxCaptures);
  }
  return allSimple;
};

export const getMovesForPiece = (board: Board, pos: Position): Move[] => {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];
  
  const allMoves = getValidMoves(board, piece.owner);
  return allMoves.filter(m => m.from.row === pos.row && m.from.col === pos.col);
};

export const hasCaptureMoves = (board: Board, player: Player): boolean => {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (piece && piece.owner === player) {
        const jumps = getJumpMoves(board, { row, col }, piece, []);
        if (jumps.length > 0) return true;
      }
    }
  }
  return false;
};

export const getPiecesWithCaptures = (board: Board, player: Player): Position[] => {
  const pieces: Position[] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (piece && piece.owner === player) {
        const jumps = getJumpMoves(board, { row, col }, piece, []);
        if (jumps.length > 0) {
          pieces.push({ row, col });
        }
      }
    }
  }
  return pieces;
};
