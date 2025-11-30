import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, RotateCcw, LogOut } from 'lucide-react';
import type { Player, PieceCounts } from '../types';

interface GameOverPanelProps {
  winner: Player;
  counts: PieceCounts;
  stake: number;
  isPractice: boolean;
  onPlayAgain: () => void;
  onExit?: () => void;
}

export const GameOverPanel = ({ 
  winner, 
  counts, 
  stake, 
  isPractice, 
  onPlayAgain, 
  onExit 
}: GameOverPanelProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <Card className={`border-2 ${winner === 'player' ? 'border-green-500' : 'border-red-500'}`}>
        <CardContent className="p-6 text-center space-y-4">
          <div className={`inline-flex p-4 rounded-full ${winner === 'player' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            <Trophy 
              className={`h-10 w-10 ${winner === 'player' ? 'text-green-500' : 'text-red-500'}`} 
            />
          </div>
          
          <h2 className="text-2xl font-bold" data-testid="game-result-title">
            {winner === 'player' ? 'Victory!' : 'Defeat'}
          </h2>
          
          <p className="text-muted-foreground" data-testid="game-result-message">
            {winner === 'player' 
              ? `You won with ${counts.player} pieces remaining!` 
              : 'The AI was victorious this time.'}
          </p>
          
          {!isPractice && (
            <p 
              className={`font-semibold ${winner === 'player' ? 'text-green-600' : 'text-red-600'}`}
              data-testid="game-result-tokens"
            >
              {winner === 'player' 
                ? `+${Math.round(stake * 0.95 * 2).toLocaleString()} tokens` 
                : `-${stake.toLocaleString()} tokens`}
            </p>
          )}
          
          <div className="flex gap-3 justify-center items-center flex-wrap">
            <Button onClick={onPlayAgain} data-testid="button-play-again">
              <RotateCcw className="h-4 w-4 mr-2" />
              Play Again
            </Button>
            {onExit && (
              <Button onClick={onExit} variant="outline" data-testid="button-exit-game">
                <LogOut className="h-4 w-4 mr-2" />
                Exit
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
