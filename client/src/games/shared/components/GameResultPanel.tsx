import { Button } from '@/components/ui/button';
import { RotateCcw, LogOut, Trophy, PartyPopper, Frown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface GameStats {
  label: string;
  value: string | number;
}

export interface GameResultPanelProps {
  won: boolean;
  isPractice: boolean;
  stake: number;
  winMultiplier?: number;
  onPlayAgain: () => void;
  onExit?: () => void;
  stats?: GameStats[];
  title?: string;
  winMessage?: string;
  loseMessage?: string;
}

export function GameResultPanel({
  won,
  isPractice,
  stake,
  winMultiplier = 1.9,
  onPlayAgain,
  onExit,
  stats = [],
  title,
  winMessage = 'You Won!',
  loseMessage = 'You Lost!',
}: GameResultPanelProps) {
  const winnings = Math.round(stake * winMultiplier);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", duration: 0.5 }}
      className={`text-center space-y-4 p-6 rounded-lg border-2 ${
        won
          ? 'bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/50 dark:to-emerald-800/50 border-green-300 dark:border-green-700'
          : 'bg-gradient-to-br from-red-100 to-rose-200 dark:from-red-900/50 dark:to-rose-800/50 border-red-300 dark:border-red-700'
      }`}
    >
      {title && (
        <motion.p
          className="text-sm text-muted-foreground font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {title}
        </motion.p>
      )}

      <div className="flex items-center justify-center gap-3">
        <AnimatePresence>
          {won && (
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
          animate={won ? {
            rotate: [0, -10, 10, -10, 10, 0],
            scale: [1, 1.2, 1]
          } : {}}
          transition={{ duration: 0.6, repeat: won ? 2 : 0 }}
        >
          {won ? (
            <Trophy className="h-12 w-12 text-yellow-500" />
          ) : (
            <Frown className="h-12 w-12 text-muted-foreground" />
          )}
        </motion.div>

        <AnimatePresence>
          {won && (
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
        className={`text-3xl font-bold ${won ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {won ? winMessage : loseMessage}
      </motion.h2>

      {!isPractice && (
        <motion.div
          className="py-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {won ? (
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

      {stats.length > 0 && (
        <motion.div
          className={`grid gap-4 py-3 px-4 bg-background/50 rounded-lg ${
            stats.length <= 2 ? 'grid-cols-2' : stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
          }`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-semibold">{stat.value}</p>
            </div>
          ))}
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
