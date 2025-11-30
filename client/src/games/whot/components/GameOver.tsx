import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy, LogOut } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Player } from '../types';
import { ConfettiParticle } from './Announcements';

interface GameOverProps {
  winner: Player;
  stake: number;
  isPractice: boolean;
  showConfetti: boolean;
  onPlayAgain: () => void;
  onExit?: () => void;
}

export function GameOver({ 
  winner, 
  stake, 
  isPractice, 
  showConfetti,
  onPlayAgain,
  onExit 
}: GameOverProps) {
  const confettiParticles = useMemo(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      delay: Math.random() * 0.5,
      x: Math.random() * 100
    }));
  }, []);

  const isPlayerWinner = winner === 'player';

  return (
    <Card className="overflow-visible relative">
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {confettiParticles.map(p => (
            <ConfettiParticle key={p.id} delay={p.delay} x={p.x} />
          ))}
        </div>
      )}
      <CardContent className="py-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center space-y-6"
        >
          <motion.div
            animate={{ 
              rotate: isPlayerWinner ? [0, 10, -10, 0] : 0,
              scale: isPlayerWinner ? [1, 1.1, 1] : 1
            }}
            transition={{ 
              duration: 0.5, 
              repeat: isPlayerWinner ? Infinity : 0, 
              repeatDelay: 1 
            }}
            className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
              isPlayerWinner 
                ? 'bg-gradient-to-br from-yellow-400 to-orange-500' 
                : 'bg-gradient-to-br from-gray-400 to-gray-600'
            }`}
            data-testid={isPlayerWinner ? 'icon-victory' : 'icon-defeat'}
          >
            <Trophy className={`h-12 w-12 ${isPlayerWinner ? 'text-white' : 'text-gray-300'}`} />
          </motion.div>
          
          <div>
            <h2 className="text-2xl font-bold" data-testid="text-game-result">
              {isPlayerWinner ? 'You Won!' : 'AI Wins!'}
            </h2>
            <p className="text-muted-foreground mt-1">
              {isPlayerWinner 
                ? 'Congratulations! You emptied your hand first!' 
                : 'The AI emptied their hand first. Better luck next time!'}
            </p>
          </div>

          {!isPractice && stake > 0 && (
            <div className={`p-4 rounded-lg ${isPlayerWinner ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <p className="text-sm text-muted-foreground">
                {isPlayerWinner ? 'You won' : 'You lost'}
              </p>
              <p 
                className={`text-xl font-bold ${isPlayerWinner ? 'text-green-600' : 'text-red-600'}`}
                data-testid="text-stake-result"
              >
                {isPlayerWinner ? '+' : '-'}{stake.toLocaleString()} tokens
              </p>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <Button 
              onClick={onPlayAgain} 
              size="lg"
              data-testid="button-play-again"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Play Again
            </Button>
            {onExit && (
              <Button onClick={onExit} variant="outline" size="lg" data-testid="button-exit-game">
                <LogOut className="h-5 w-5 mr-2" />
                Exit
              </Button>
            )}
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
