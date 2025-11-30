import { motion, AnimatePresence } from 'framer-motion';
import type { 
  Board as BoardType, 
  Position, 
  Move, 
  AnimatingPiece as AnimatingPieceType, 
  CapturingPiece,
  LastMoveInfo 
} from '../types';
import { BOARD_SIZE, BOARD_COLORS, COLUMN_LABELS, ROW_LABELS, ANIMATION_DURATIONS } from '../constants';
import { CheckersPiece } from './CheckersPiece';

interface CheckersBoardProps {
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

function WoodGrainPattern({ isDark }: { isDark: boolean }) {
  const colors = isDark ? BOARD_COLORS.darkWood : BOARD_COLORS.lightWood;
  
  return (
    <div 
      className="absolute inset-0"
      style={{
        background: `
          linear-gradient(90deg, 
            ${colors.primary} 0%, 
            ${colors.secondary} 20%, 
            ${colors.primary} 40%, 
            ${colors.accent} 60%, 
            ${colors.primary} 80%, 
            ${colors.secondary} 100%
          )
        `,
      }}
    >
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              ${isDark ? '85deg' : '95deg'},
              transparent 0px,
              transparent 2px,
              rgba(0, 0, 0, 0.1) 2px,
              rgba(0, 0, 0, 0.1) 3px,
              transparent 3px,
              transparent 8px
            )
          `
        }}
      />
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 100% 30% at 50% 50%, 
              rgba(255, 255, 255, 0.3) 0%, 
              transparent 50%
            )
          `
        }}
      />
    </div>
  );
}

function ValidMoveIndicator({ isJump }: { isJump: boolean }) {
  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
    >
      <motion.div 
        className="w-4 h-4 rounded-full"
        style={{
          background: isJump 
            ? 'radial-gradient(circle, rgba(34, 197, 94, 0.9) 0%, rgba(34, 197, 94, 0.4) 60%, transparent 70%)'
            : 'radial-gradient(circle, rgba(34, 197, 94, 0.8) 0%, rgba(34, 197, 94, 0.3) 60%, transparent 70%)',
          boxShadow: isJump 
            ? '0 0 12px rgba(34, 197, 94, 0.8), inset 0 0 4px rgba(255, 255, 255, 0.4)'
            : '0 0 8px rgba(34, 197, 94, 0.6)'
        }}
        animate={{ 
          scale: [0.8, 1.1, 0.8], 
          opacity: [0.6, 1, 0.6] 
        }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        data-testid="valid-move-indicator"
      />
    </motion.div>
  );
}

function MustCaptureIndicator() {
  return (
    <motion.div 
      className="absolute inset-0 rounded-full pointer-events-none z-5"
      style={{
        boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.7), 0 0 15px rgba(239, 68, 68, 0.5)'
      }}
      animate={{ 
        boxShadow: [
          '0 0 0 3px rgba(239, 68, 68, 0.5), 0 0 10px rgba(239, 68, 68, 0.3)',
          '0 0 0 4px rgba(239, 68, 68, 0.8), 0 0 20px rgba(239, 68, 68, 0.6)',
          '0 0 0 3px rgba(239, 68, 68, 0.5), 0 0 10px rgba(239, 68, 68, 0.3)'
        ]
      }}
      transition={{ duration: 1, repeat: Infinity }}
      data-testid="must-capture-indicator"
    />
  );
}

function CapturePathIndicator() {
  return (
    <motion.div 
      className="absolute inset-0 pointer-events-none z-5"
      style={{
        background: 'rgba(239, 68, 68, 0.3)',
        boxShadow: 'inset 0 0 10px rgba(239, 68, 68, 0.4)'
      }}
      animate={{ opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 0.8, repeat: Infinity }}
      data-testid="capture-path"
    />
  );
}

function GhostPiece({ piece }: { piece: AnimatingPieceType }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-10">
      <CheckersPiece 
        piece={piece.piece} 
        isGhost={true}
      />
    </div>
  );
}

function AnimatingPieceComponent({ animatingPiece }: { animatingPiece: AnimatingPieceType }) {
  const cellSize = 48;
  const deltaX = (animatingPiece.to.col - animatingPiece.from.col) * cellSize;
  const deltaY = (animatingPiece.to.row - animatingPiece.from.row) * cellSize;

  return (
    <motion.div
      className="absolute z-30 flex items-center justify-center"
      style={{
        width: cellSize,
        height: cellSize,
        left: animatingPiece.from.col * cellSize,
        top: animatingPiece.from.row * cellSize
      }}
      initial={{ x: 0, y: 0 }}
      animate={{ x: deltaX, y: deltaY }}
      transition={{ 
        duration: ANIMATION_DURATIONS.pieceSlide / 1000, 
        ease: [0.25, 0.1, 0.25, 1]
      }}
    >
      <CheckersPiece piece={animatingPiece.piece} isSelected={true} />
    </motion.div>
  );
}

export function CheckersBoard({
  board,
  selectedPiece,
  validMoves,
  lastMove,
  animatingPiece,
  capturingPieces,
  promotingPosition,
  allCapturePieces,
  onCellClick
}: CheckersBoardProps) {
  const renderCell = (row: number, col: number) => {
    const isDark = (row + col) % 2 === 1;
    const piece = board[row][col];
    const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
    const validMove = validMoves.find(m => m.to.row === row && m.to.col === col);
    const isValidMove = !!validMove;
    const isCapturePath = validMoves.some(m => m.captures.some(c => c.row === row && c.col === col));
    const isLastMoveFrom = lastMove?.from.row === row && lastMove?.from.col === col;
    const isLastMoveTo = lastMove?.to.row === row && lastMove?.to.col === col;
    const isMustCapturePiece = allCapturePieces.some(p => p.row === row && p.col === col);
    const isAnimating = animatingPiece?.from.row === row && animatingPiece?.from.col === col;
    const isCapturing = capturingPieces.some(p => p.position.row === row && p.position.col === col);
    const isPromoting = promotingPosition?.row === row && promotingPosition?.col === col;
    
    return (
      <motion.div
        key={`${row}-${col}`}
        className="relative cursor-pointer aspect-square"
        onClick={() => onCellClick(row, col)}
        whileHover={isDark ? { brightness: 1.1 } : undefined}
        whileTap={{ scale: 0.98 }}
        data-testid={`cell-${row}-${col}`}
      >
        <WoodGrainPattern isDark={isDark} />

        {isDark && (
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.3)'
            }}
          />
        )}

        {(isLastMoveFrom || isLastMoveTo) && (
          <div 
            className="absolute inset-0 pointer-events-none z-5"
            style={{
              boxShadow: 'inset 0 0 0 2px rgba(255, 215, 0, 0.6)'
            }}
          />
        )}

        <AnimatePresence>
          {isCapturePath && <CapturePathIndicator />}
        </AnimatePresence>

        <AnimatePresence>
          {isValidMove && !piece && (
            <ValidMoveIndicator isJump={validMove?.isJump || false} />
          )}
        </AnimatePresence>

        {isValidMove && !piece && validMove && (
          <GhostPiece piece={{ from: selectedPiece!, to: validMove.to, piece: board[selectedPiece!.row][selectedPiece!.col]! }} />
        )}

        {piece && !isAnimating && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            {isMustCapturePiece && !isSelected && <MustCaptureIndicator />}
            <CheckersPiece 
              piece={piece} 
              isSelected={isSelected}
              isCapturing={isCapturing}
              isPromoting={isPromoting}
            />
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className="relative p-1 sm:p-2 rounded-lg"
        style={{
          background: `linear-gradient(135deg, 
            ${BOARD_COLORS.frame.outer} 0%, 
            ${BOARD_COLORS.frame.inner} 50%, 
            ${BOARD_COLORS.frame.outer} 100%
          )`,
          boxShadow: `
            0 4px 20px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.3),
            inset 0 -1px 0 rgba(0, 0, 0, 0.3)
          `
        }}
        data-testid="checkers-board-frame"
      >
        <div className="flex">
          <div className="w-4 sm:w-5 flex flex-col justify-around pr-1">
            {ROW_LABELS.map((label, i) => (
              <span 
                key={i} 
                className="text-[8px] sm:text-[10px] font-semibold text-center"
                style={{ color: BOARD_COLORS.frame.highlight }}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex flex-col">
            <div 
              className="relative grid grid-cols-8 rounded overflow-hidden"
              style={{
                perspective: '1000px',
                boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div 
                className="col-span-8 grid grid-cols-8"
                style={{
                  transform: 'rotateX(2deg)',
                  transformOrigin: 'center bottom'
                }}
              >
                {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => {
                  const row = Math.floor(i / BOARD_SIZE);
                  const col = i % BOARD_SIZE;
                  return renderCell(row, col);
                })}
              </div>

              <AnimatePresence>
                {animatingPiece && (
                  <AnimatingPieceComponent animatingPiece={animatingPiece} />
                )}
              </AnimatePresence>
            </div>

            <div className="flex justify-around pt-1">
              {COLUMN_LABELS.map((label, i) => (
                <span 
                  key={i} 
                  className="text-[8px] sm:text-[10px] font-semibold w-[12%] text-center"
                  style={{ color: BOARD_COLORS.frame.highlight }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckersBoard;
