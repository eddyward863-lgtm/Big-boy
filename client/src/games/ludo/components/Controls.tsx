import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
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
}

export function GameOverPanel({ winner, isPractice, stake, onPlayAgain }: GameOverPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-center space-y-4 p-6 rounded-lg ${winner === 'player' ? 'bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/50 dark:to-emerald-800/50' : 'bg-gradient-to-br from-red-100 to-rose-200 dark:from-red-900/50 dark:to-rose-800/50'}`}
    >
      <div className="flex items-center justify-center gap-2">
        <motion.div
          animate={winner === 'player' ? { rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5, repeat: winner === 'player' ? 3 : 0 }}
        >
          <Trophy className={`h-10 w-10 ${winner === 'player' ? 'text-yellow-500' : 'text-muted-foreground'}`} />
        </motion.div>
        <p className="text-2xl font-bold">
          {winner === 'player' ? 'You Won!' : 'AI Won!'}
        </p>
      </div>
      {!isPractice && (
        <p className="text-sm text-muted-foreground">
          {winner === 'player' 
            ? `You earned ${Math.round(stake * 2 * 0.95).toLocaleString()} tokens!` 
            : `You lost ${stake.toLocaleString()} tokens.`}
        </p>
      )}
      <Button 
        onClick={onPlayAgain} 
        variant="outline" 
        size="lg" 
        className="shadow-md min-h-[44px]" 
        data-testid="button-play-again"
      >
        <RotateCcw className="h-4 w-4 mr-2" />
        Play Again
      </Button>
    </motion.div>
  );
}
