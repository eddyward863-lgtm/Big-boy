import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BOARD_SIZE, SAFE_ZONES } from '../constants';
import { getPlayerPath, getAIPath } from '../engine/paths';

interface BoardProps {
  screenShake: boolean;
  children?: React.ReactNode;
}

export function Board({ screenShake, children }: BoardProps) {
  const PLAYER_PATH = getPlayerPath();
  const AI_PATH = getAIPath();

  const renderCells = () => {
    const cells: JSX.Element[] = [];
    
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        let bgColor = 'bg-amber-50 dark:bg-amber-950/30';
        let extraStyles = '';
        let isSafe = false;
        
        if ((x >= 0 && x <= 5 && y >= 9 && y <= 14)) {
          bgColor = 'bg-gradient-to-br from-red-400 to-red-600 dark:from-red-700 dark:to-red-900';
          if (x >= 1 && x <= 4 && y >= 10 && y <= 13) {
            bgColor = 'bg-gradient-to-br from-red-300 to-red-500 dark:from-red-600 dark:to-red-800';
          }
        } else if ((x >= 9 && x <= 14 && y >= 0 && y <= 5)) {
          bgColor = 'bg-gradient-to-br from-blue-400 to-blue-600 dark:from-blue-700 dark:to-blue-900';
          if (x >= 10 && x <= 13 && y >= 1 && y <= 4) {
            bgColor = 'bg-gradient-to-br from-blue-300 to-blue-500 dark:from-blue-600 dark:to-blue-800';
          }
        } else if ((x >= 0 && x <= 5 && y >= 0 && y <= 5)) {
          bgColor = 'bg-gradient-to-br from-green-400 to-green-600 dark:from-green-700 dark:to-green-900';
          if (x >= 1 && x <= 4 && y >= 1 && y <= 4) {
            bgColor = 'bg-gradient-to-br from-green-300 to-green-500 dark:from-green-600 dark:to-green-800';
          }
        } else if ((x >= 9 && x <= 14 && y >= 9 && y <= 14)) {
          bgColor = 'bg-gradient-to-br from-yellow-400 to-yellow-600 dark:from-yellow-700 dark:to-yellow-900';
          if (x >= 10 && x <= 13 && y >= 10 && y <= 13) {
            bgColor = 'bg-gradient-to-br from-yellow-300 to-yellow-500 dark:from-yellow-600 dark:to-yellow-800';
          }
        }
        
        if (x === 7 && y >= 1 && y <= 6) {
          bgColor = 'bg-gradient-to-b from-blue-300 to-blue-500 dark:from-blue-600 dark:to-blue-800';
          extraStyles = 'shadow-inner';
        } else if (x === 7 && y >= 8 && y <= 13) {
          bgColor = 'bg-gradient-to-b from-red-300 to-red-500 dark:from-red-600 dark:to-red-800';
          extraStyles = 'shadow-inner';
        } else if (y === 7 && x >= 1 && x <= 6) {
          bgColor = 'bg-gradient-to-r from-green-300 to-green-500 dark:from-green-600 dark:to-green-800';
          extraStyles = 'shadow-inner';
        } else if (y === 7 && x >= 8 && x <= 13) {
          bgColor = 'bg-gradient-to-r from-yellow-300 to-yellow-500 dark:from-yellow-600 dark:to-yellow-800';
          extraStyles = 'shadow-inner';
        }
        
        if (x >= 6 && x <= 8 && y >= 6 && y <= 8) {
          bgColor = 'bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 dark:from-amber-600 dark:via-amber-700 dark:to-amber-800';
          extraStyles = 'shadow-lg';
        }
        
        const isOnPath = PLAYER_PATH.some((p) => p.x === x && p.y === y) || 
                        AI_PATH.some((p) => p.x === x && p.y === y);
        
        if (isOnPath && !((x >= 6 && x <= 8 && y >= 6 && y <= 8))) {
          const safeIndex = PLAYER_PATH.findIndex((p) => p.x === x && p.y === y);
          if (safeIndex !== -1 && SAFE_ZONES.includes(safeIndex)) {
            isSafe = true;
            extraStyles += ' ring-2 ring-inset ring-white/50 dark:ring-white/30';
          }
        }
        
        cells.push(
          <motion.div
            key={`${x}-${y}`}
            className={`aspect-square border border-black/10 dark:border-white/10 ${bgColor} ${extraStyles} relative transition-colors`}
            animate={isSafe ? {
              boxShadow: ['0 0 0 0 rgba(255,255,255,0)', '0 0 8px 2px rgba(255,255,255,0.3)', '0 0 0 0 rgba(255,255,255,0)']
            } : {}}
            transition={isSafe ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
          >
            {isSafe && (
              <motion.div 
                className="absolute inset-0 flex items-center justify-center"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Sparkles className="w-2 h-2 text-white/50" />
              </motion.div>
            )}
          </motion.div>
        );
      }
    }
    
    return cells;
  };

  return (
    <motion.div 
      className="relative aspect-square w-full rounded-lg overflow-hidden shadow-xl border-4 border-amber-700 dark:border-amber-600 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-950"
      animate={screenShake ? { x: [-5, 5, -5, 5, 0], y: [-2, 2, -2, 2, 0] } : {}}
      transition={{ duration: 0.3 }}
    >
      <div 
        className="grid gap-0 w-full h-full" 
        style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
      >
        {renderCells()}
      </div>
      {children}
    </motion.div>
  );
}
