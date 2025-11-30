import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, RotateCcw, Trophy, LogOut, PartyPopper, Gamepad2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Player } from '../types';

interface SoundToggleProps {
  isMuted: boolean;
  onToggle: () => void;
}

export function SoundToggle({ isMuted, onToggle }: SoundToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      className="h-8 w-8"
      data-testid="button-toggle-sound"
    >
      {isMuted ? (
        <VolumeX className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </Button>
  );
}

interface RollButtonProps {
  onRoll: () => void;
  disabled: boolean;
}

export function RollButton({ onRoll, disabled }: RollButtonProps) {
  return (
    <Button
      onClick={onRoll}
      disabled={disabled}
      className="shadow-lg min-w-[60px] min-h-[44px]"
      size="lg"
      data-testid="button-roll-dice"
    >
      Roll
    </Button>
  );
}

interface GameOverPanelProps {
  winner: Player;
  isPractice: boolean;
  stake: number;
  onPlayAgain: () => void;
  onExit?: () => void;
  playerScore?: number;
  aiScore?: number;
  totalTurns?: number;
  captures?: number;
}

export function GameOverPanel({ 
  winner, 
  isPractice, 
  stake, 
  onPlayAgain, 
  onExit,
  playerScore = 0,
  aiScore = 0,
  totalTurns = 0,
  captures = 0,
}: GameOverPanelProps) {
  const isWinner = winner === 'player';
  const winnings = Math.round(stake * 2 * 0.95);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", duration: 0.5 }}
      className={`text-center space-y-4 p-6 rounded-lg border-2 ${
        isWinner 
          ? 'bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/50 dark:to-emerald-800/50 border-green-300 dark:border-green-700' 
          : 'bg-gradient-to-br from-red-100 to-rose-200 dark:from-red-900/50 dark:to-rose-800/50 border-red-300 dark:border-red-700'
      }`}
    >
      <div className="flex items-center justify-center gap-3">
        <AnimatePresence>
          {isWinner && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, -15, 15, 0] }}
              transition={{ delay: 0.2, duration: 0.5, repeat: 2 }}
            >
              <PartyPopper className="h-8 w-8 text-yellow-500" />
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.div
          animate={isWinner ? { 
            rotate: [0, -10, 10, -10, 10, 0], 
            scale: [1, 1.2, 1] 
          } : {}}
          transition={{ duration: 0.6, repeat: isWinner ? 2 : 0 }}
        >
          <Trophy className={`h-12 w-12 ${isWinner ? 'text-yellow-500' : 'text-muted-foreground'}`} />
        </motion.div>
        
        <AnimatePresence>
          {isWinner && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, 15, -15, 0] }}
              transition={{ delay: 0.2, duration: 0.5, repeat: 2 }}
            >
              <PartyPopper className="h-8 w-8 text-yellow-500 scale-x-[-1]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.h2 
        className={`text-3xl font-bold ${isWinner ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {isWinner ? 'You Won!' : 'AI Won!'}
      </motion.h2>

      {!isPractice && (
        <motion.div 
          className="py-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {isWinner ? (
            <div className="flex flex-col items-center gap-1">
              <span className="text-sm text-muted-foreground">You earned</span>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                +{winnings.toLocaleString()} tokens
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <span className="text-sm text-muted-foreground">You lost</span>
              <span className="text-xl font-bold text-red-600 dark:text-red-400">
                -{stake.toLocaleString()} tokens
              </span>
            </div>
          )}
        </motion.div>
      )}

      {isPractice && (
        <motion.p 
          className="text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Practice mode - no tokens at stake
        </motion.p>
      )}

      {(playerScore > 0 || aiScore > 0 || totalTurns > 0) && (
        <motion.div 
          className="grid grid-cols-3 gap-4 py-3 px-4 bg-background/50 rounded-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Your Tokens</p>
            <p className="text-lg font-semibold">{playerScore}/4</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">AI Tokens</p>
            <p className="text-lg font-semibold">{aiScore}/4</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Captures</p>
            <p className="text-lg font-semibold">{captures}</p>
          </div>
        </motion.div>
      )}

      <motion.div 
        className="flex items-center justify-center gap-3 pt-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Button 
          onClick={onPlayAgain} 
          size="lg" 
          className="shadow-md min-h-[48px] gap-2" 
          data-testid="button-play-again"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </Button>
        
        {onExit && (
          <Button 
            onClick={onExit} 
            variant="outline"
            size="lg" 
            className="shadow-md min-h-[48px] gap-2" 
            data-testid="button-exit-game"
          >
            <LogOut className="h-4 w-4" />
            Exit
          </Button>
        )}
      </motion.div>
    </motion.div>
  );
}
