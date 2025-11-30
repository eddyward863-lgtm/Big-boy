import { motion } from 'framer-motion';
import type { Move, Position } from '../types';

interface ValidMoveIndicatorProps {
  isJump: boolean;
}

export const ValidMoveIndicator = ({ isJump }: ValidMoveIndicatorProps) => {
  return (
    <>
      <motion.div 
        className="w-3 h-3 rounded-full bg-green-500/70 shadow-lg shadow-green-500/50"
        animate={{ scale: [0.8, 1, 0.8], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        data-testid="move-indicator"
      />
      {isJump && (
        <motion.div 
          className="absolute inset-0 border-2 border-green-400 rounded-sm"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}
    </>
  );
};

interface CapturePathIndicatorProps {
  position: Position;
}

export const CapturePathIndicator = ({ position: _position }: CapturePathIndicatorProps) => {
  return (
    <motion.div 
      className="absolute inset-0 bg-red-500/40"
      animate={{ opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 0.8, repeat: Infinity }}
      data-testid="capture-path"
    />
  );
};

interface MustCaptureIndicatorProps {
  isSelected: boolean;
}

export const MustCaptureIndicator = ({ isSelected }: MustCaptureIndicatorProps) => {
  if (isSelected) return null;
  
  return (
    <motion.div 
      className="absolute inset-0 ring-2 ring-orange-400 rounded-sm"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1, repeat: Infinity }}
      data-testid="must-capture-indicator"
    />
  );
};

interface LastMoveHighlightProps {
  type: 'from' | 'to';
}

export const LastMoveHighlight = ({ type: _type }: LastMoveHighlightProps) => {
  return (
    <div className="absolute inset-0 ring-2 ring-yellow-400/70" />
  );
};
