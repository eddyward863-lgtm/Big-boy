import { motion } from 'framer-motion';
import type { 
  Board as BoardType, 
  Position, 
  Move, 
  AnimatingPiece as AnimatingPieceType, 
  CapturingPiece,
  LastMoveInfo 
} from '../types';
import { BOARD_SIZE } from '../constants';
import { Piece } from './Piece';
import { ValidMoveIndicator, CapturePathIndicator, MustCaptureIndicator } from './MoveIndicators';

interface BoardProps {
  board: BoardType;
  selectedPiece: Position | null;
  validMoves: Move[];
  lastMove: LastMoveInfo | null;
  animatingPiece: AnimatingPieceType | null;
  capturingPieces: CapturingPiece[];
  promotingPosition: Position | null;
  allCapturePieces: Position[];
  onCellClick: (row: number, col: number) => void;
}

export const Board = ({
  board,
  selectedPiece,
  validMoves,
  lastMove,
  animatingPiece,
  capturingPieces,
  promotingPosition,
  allCapturePieces,
  onCellClick
}: BoardProps) => {
  const renderCell = (row: number, col: number) => {
    const isDark = (row + col) % 2 === 1;
    const piece = board[row][col];
    const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
    const isValidMove = validMoves.some(m => m.to.row === row && m.to.col === col);
    const isCapturePath = validMoves.some(m => m.captures.some(c => c.row === row && c.col === col));
    const isLastMoveFrom = lastMove?.from.row === row && lastMove?.from.col === col;
    const isLastMoveTo = lastMove?.to.row === row && lastMove?.to.col === col;
    const isMustCapturePiece = allCapturePieces.some(p => p.row === row && p.col === col);
    const isAnimating = animatingPiece?.from.row === row && animatingPiece?.from.col === col;
    const isCapturing = capturingPieces.some(p => p.position.row === row && p.position.col === col);
    const isPromoting = promotingPosition?.row === row && promotingPosition?.col === col;
    const moveForCell = validMoves.find(m => m.to.row === row && m.to.col === col);
    
    return (
      <motion.div
        key={`${row}-${col}`}
        className={`
          w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 flex items-center justify-center relative cursor-pointer
          ${isDark 
            ? 'bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 dark:from-amber-800 dark:via-amber-900 dark:to-amber-950' 
            : 'bg-gradient-to-br from-amber-100 via-amber-50 to-amber-100 dark:from-amber-200 dark:via-amber-100 dark:to-amber-200'
          }
          ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
          ${isLastMoveFrom || isLastMoveTo ? 'ring-2 ring-yellow-400/70' : ''}
        `}
        onClick={() => onCellClick(row, col)}
        whileHover={{ scale: isDark ? 1.02 : 1 }}
        whileTap={{ scale: 0.98 }}
        data-testid={`cell-${row}-${col}`}
      >
        {isDark && (
          <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-transparent via-white/5 to-transparent pointer-events-none" />
        )}
        
        {isCapturePath && (
          <CapturePathIndicator position={{ row, col }} />
        )}
        
        {isMustCapturePiece && (
          <MustCaptureIndicator isSelected={isSelected} />
        )}
        
        {piece && !isAnimating && (
          <Piece 
            piece={piece} 
            isCapturing={isCapturing}
            isPromoting={isPromoting}
          />
        )}
        
        {isValidMove && !piece && moveForCell && (
          <ValidMoveIndicator isJump={moveForCell.isJump} />
        )}
      </motion.div>
    );
  };

  return (
    <div className="flex justify-center">
      <div 
        className="border-4 border-amber-900 dark:border-amber-950 rounded-md overflow-hidden shadow-xl bg-amber-900"
        data-testid="draughts-board"
      >
        {Array(BOARD_SIZE).fill(null).map((_, row) => (
          <div key={row} className="flex">
            {Array(BOARD_SIZE).fill(null).map((_, col) => renderCell(row, col))}
          </div>
        ))}
      </div>
    </div>
  );
};
