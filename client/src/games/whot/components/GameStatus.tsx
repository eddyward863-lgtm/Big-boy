import { AnimatePresence } from 'framer-motion';
import { Bot, User, Volume2, VolumeX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Player, Shape } from '../types';
import { AIThinkingIndicator } from './Announcements';
import { CalledShapeIndicator } from './ShapeSelector';

interface GameStatusProps {
  currentPlayer: Player;
  playerCardCount: number;
  aiCardCount: number;
  message: string;
  isAiThinking: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  calledShape: Shape | null;
  pendingPickUp: number;
}

export function GameStatus({
  currentPlayer,
  playerCardCount,
  aiCardCount,
  message,
  isAiThinking,
  soundEnabled,
  onToggleSound,
  calledShape,
  pendingPickUp,
}: GameStatusProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Badge 
          variant={currentPlayer === 'ai' ? 'default' : 'outline'}
          className="flex items-center gap-1"
          data-testid="badge-ai-cards"
        >
          <Bot className="h-3 w-3" />
          AI: {aiCardCount} cards
        </Badge>
        
        <div className="flex items-center gap-2">
          {calledShape && (
            <CalledShapeIndicator shape={calledShape} />
          )}
          
          {pendingPickUp > 0 && (
            <Badge variant="destructive" data-testid="badge-pending-pickup">
              Pick {pendingPickUp}!
            </Badge>
          )}
          
          <AnimatePresence>
            {isAiThinking && <AIThinkingIndicator isThinking={isAiThinking} />}
          </AnimatePresence>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSound}
            data-testid="button-toggle-sound"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <Badge 
          variant={currentPlayer === 'player' ? 'default' : 'outline'}
          className="flex items-center gap-1"
          data-testid="badge-player-cards"
        >
          <User className="h-3 w-3" />
          You: {playerCardCount} cards
        </Badge>
      </div>
      
      <div className="text-center">
        <p className="text-sm text-muted-foreground" data-testid="text-game-message">
          {message}
        </p>
      </div>
    </div>
  );
}
