import { motion, AnimatePresence } from 'framer-motion';
import { Crown } from 'lucide-react';
import type { Piece as PieceType } from '../types';
import { PIECE_COLORS, ANIMATION_DURATIONS } from '../constants';

interface CheckersPieceProps {
  piece: PieceType;
  isSelected?: boolean;
  isCapturing?: boolean;
  isPromoting?: boolean;
  isGhost?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: { piece: 'w-6 h-6', crown: 'w-3 h-3', shadow: 4 },
  md: { piece: 'w-8 h-8 sm:w-10 sm:h-10', crown: 'w-4 h-4', shadow: 6 },
  lg: { piece: 'w-10 h-10 sm:w-12 sm:h-12', crown: 'w-5 h-5', shadow: 8 }
};

export function CheckersPiece({ 
  piece, 
  isSelected = false,
  isCapturing = false, 
  isPromoting = false,
  isGhost = false,
  size = 'md'
}: CheckersPieceProps) {
  const isPlayer = piece.owner === 'player';
  const colors = isPlayer ? PIECE_COLORS.player : PIECE_COLORS.ai;
  const sizeStyles = sizeConfig[size];

  return (
    <motion.div
      className={`relative ${sizeStyles.piece} flex items-center justify-center`}
      initial={isGhost ? { opacity: 0.4 } : { scale: 0 }}
      animate={{ 
        scale: isCapturing ? [1, 1.2, 0] : 1,
        opacity: isCapturing ? [1, 1, 0] : isGhost ? 0.4 : 1,
        y: isSelected ? -4 : 0
      }}
      transition={{ 
        duration: isCapturing ? ANIMATION_DURATIONS.pieceCapture / 1000 : 0.2,
        ease: 'easeOut'
      }}
      whileHover={!isGhost ? { y: -2, scale: 1.02 } : undefined}
      data-testid={`checkers-piece-${piece.owner}-${piece.type}`}
    >
      <div 
        className={`
          absolute inset-0 rounded-full blur-sm
          ${isSelected ? 'opacity-80' : 'opacity-40'}
        `}
        style={{
          background: isPlayer 
            ? 'rgba(220, 38, 38, 0.6)' 
            : 'rgba(210, 180, 140, 0.6)',
          transform: `translateY(${sizeStyles.shadow}px)`
        }}
      />

      <div 
        className="relative w-full h-full rounded-full overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% 20%, ${colors.highlight} 0%, transparent 50%),
            radial-gradient(ellipse 100% 100% at 50% 50%, ${colors.secondary} 0%, ${colors.primary} 60%, ${colors.shadow} 100%)
          `,
          boxShadow: `
            inset 0 -2px 4px rgba(0, 0, 0, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.2),
            0 2px 8px rgba(0, 0, 0, 0.4)
          `,
          border: `2px solid ${isPlayer ? 'rgba(153, 27, 27, 0.8)' : 'rgba(139, 119, 101, 0.6)'}`
        }}
      >
        <div 
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(ellipse 60% 30% at 30% 25%, rgba(255, 255, 255, 0.5) 0%, transparent 60%)'
          }}
        />

        <div 
          className="absolute bottom-0 left-0 right-0 h-1/3 rounded-b-full"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, ${colors.shadow} 100%)`,
            opacity: 0.4
          }}
        />
      </div>

      <AnimatePresence>
        {piece.type === 'king' && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={isPromoting ? { y: -40, opacity: 0, scale: 0.5 } : { opacity: 1 }}
            animate={{ 
              y: 0, 
              opacity: 1, 
              scale: 1,
            }}
            transition={{ 
              duration: isPromoting ? ANIMATION_DURATIONS.kingPromotion / 1000 : 0.2,
              ease: [0.34, 1.56, 0.64, 1]
            }}
          >
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle, ${PIECE_COLORS.crown.glow} 0%, transparent 70%)`
              }}
              animate={isPromoting ? {
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5]
              } : {}}
              transition={{ duration: 0.8 }}
            />
            
            <motion.div
              animate={{ 
                y: [0, -1, 0],
                rotateZ: isPromoting ? [0, -10, 10, 0] : 0
              }}
              transition={{ 
                y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                rotateZ: { duration: 0.5, ease: 'easeOut' }
              }}
            >
              <Crown 
                className={`${sizeStyles.crown} drop-shadow-lg`}
                style={{ 
                  color: PIECE_COLORS.crown.gold,
                  filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5))'
                }} 
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSelected && !isGhost && (
        <motion.div
          className="absolute -inset-1 rounded-full pointer-events-none"
          style={{
            border: '2px solid rgba(255, 215, 0, 0.8)',
            boxShadow: '0 0 12px rgba(255, 215, 0, 0.6)'
          }}
          animate={{ 
            opacity: [0.6, 1, 0.6],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

export default CheckersPiece;
