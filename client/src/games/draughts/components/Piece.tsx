import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import type { Piece as PieceType } from '../types';

interface PieceProps {
  piece: PieceType;
  isCapturing?: boolean;
  isPromoting?: boolean;
}

export const Piece = ({ piece, isCapturing = false, isPromoting = false }: PieceProps) => {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ 
        scale: isCapturing ? [1, 0] : 1,
        opacity: isCapturing ? [1, 0] : 1
      }}
      transition={{ duration: isCapturing ? 0.3 : 0.2 }}
      className={`
        w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center relative
        ${piece.owner === 'player' 
          ? 'bg-gradient-to-br from-red-400 via-red-500 to-red-700 border-2 border-red-300 shadow-lg shadow-red-500/30' 
          : 'bg-gradient-to-br from-gray-600 via-gray-700 to-gray-900 border-2 border-gray-400 shadow-lg shadow-gray-500/30'
        }
      `}
      data-testid={`piece-${piece.owner}-${piece.type}`}
    >
      <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
      
      {piece.type === 'king' && (
        <>
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,215,0,0.4) 0%, transparent 70%)',
            }}
            animate={isPromoting ? {
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5]
            } : {}}
            transition={{ duration: 0.8 }}
          />
          <Crown className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 drop-shadow-lg relative z-10" />
        </>
      )}
    </motion.div>
  );
};
