import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import type { Player, LastMoveInfo, MoveHistoryItem } from '../types';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { History, ChevronDown } from 'lucide-react';

interface ProgressBarProps {
  playerFinished: number;
  aiFinished: number;
}

export function ProgressBar({ playerFinished, aiFinished }: ProgressBarProps) {
  const playerProgress = (playerFinished / 4) * 100;
  const aiProgress = (aiFinished / 4) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-red-600 dark:text-red-400 w-8">You</span>
        <Progress value={playerProgress} className="flex-1 h-2 bg-red-100 dark:bg-red-950" />
        <span className="text-xs font-medium w-8">{playerFinished}/4</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-blue-600 dark:text-blue-400 w-8">AI</span>
        <Progress value={aiProgress} className="flex-1 h-2 bg-blue-100 dark:bg-blue-950" />
        <span className="text-xs font-medium w-8">{aiFinished}/4</span>
      </div>
    </div>
  );
}

interface LastMoveIndicatorProps {
  lastMove: LastMoveInfo | null;
}

export function LastMoveIndicator({ lastMove }: LastMoveIndicatorProps) {
  if (!lastMove) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`text-xs px-2 py-1 rounded-md ${
        lastMove.player === 'player' 
          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
      }`}
    >
      Last: {lastMove.description}
    </motion.div>
  );
}

interface MoveHistoryPanelProps {
  history: MoveHistoryItem[];
  isOpen: boolean;
  onToggle: () => void;
}

export function MoveHistoryPanel({ history, isOpen, onToggle }: MoveHistoryPanelProps) {
  const recentHistory = history.slice(-10).reverse();
  
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-between px-3 py-2 h-auto"
          data-testid="button-toggle-history"
        >
          <span className="flex items-center gap-2 text-xs">
            <History className="h-3 w-3" />
            Move History ({history.length})
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-3 w-3" />
          </motion.div>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="max-h-32 overflow-y-auto mt-2 space-y-1 px-2">
          {recentHistory.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No moves yet</p>
          ) : (
            recentHistory.map((move) => (
              <div 
                key={move.timestamp}
                className={`text-xs p-2 rounded-md ${
                  move.player === 'player' 
                    ? 'bg-red-50 dark:bg-red-950/30 border-l-2 border-red-400' 
                    : 'bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-400'
                }`}
              >
                <span className="font-medium">
                  {move.player === 'player' ? 'You' : 'AI'}
                </span>
                {' '}moved token {move.tokenId % 4 + 1}
                {move.wasCapture && <span className="text-orange-500 font-medium"> (Captured!)</span>}
                {move.reachedHome && <span className="text-green-500 font-medium"> (Home!)</span>}
                <span className="text-muted-foreground ml-1">
                  [{move.diceValues.join('+')}]
                </span>
              </div>
            ))
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface TurnIndicatorProps {
  currentPlayer: Player;
  message: string;
  lastMove: LastMoveInfo | null;
  isAiThinking: boolean;
  children?: React.ReactNode;
}

export function TurnIndicator({ currentPlayer, message, lastMove, children }: TurnIndicatorProps) {
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <p className={`text-sm font-medium ${currentPlayer === 'player' ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
          {currentPlayer === 'player' ? 'Your Turn' : "AI's Turn"}
        </p>
        {children}
      </div>
      <p className="text-xs text-muted-foreground truncate">{message}</p>
      <LastMoveIndicator lastMove={lastMove} />
    </div>
  );
}
