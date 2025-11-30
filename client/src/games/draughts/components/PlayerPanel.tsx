import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { User, Bot, ChevronDown, History, Sparkles, Brain } from 'lucide-react';
import type { Player, MoveHistoryItem, AIDifficulty } from '../types';

interface PlayerPanelProps {
  currentPlayer: Player;
  mustCapture: boolean;
  isAIThinking: boolean;
  difficulty: AIDifficulty;
  message: string;
}

export const PlayerPanel = ({ 
  currentPlayer, 
  mustCapture, 
  isAIThinking,
  difficulty,
  message
}: PlayerPanelProps) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Badge 
          variant={currentPlayer === 'player' ? 'default' : 'outline'}
          data-testid="current-player-badge"
        >
          {currentPlayer === 'player' 
            ? <><User className="h-3 w-3 mr-1" />Your Turn</> 
            : <><Bot className="h-3 w-3 mr-1" />AI Turn</>
          }
        </Badge>
        
        {mustCapture && currentPlayer === 'player' && (
          <Badge variant="destructive" className="animate-pulse" data-testid="must-capture-badge">
            <Sparkles className="h-3 w-3 mr-1" />
            Must Capture!
          </Badge>
        )}
        
        <AnimatePresence>
          {isAIThinking && (
            <AIThinkingIndicator difficulty={difficulty} />
          )}
        </AnimatePresence>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div 
          key={message} 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, y: 10 }} 
          className={`text-center text-sm ${mustCapture && currentPlayer === 'player' ? 'text-orange-500 font-medium' : 'text-muted-foreground'}`}
          data-testid="game-message"
        >
          {message}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

interface AIThinkingIndicatorProps {
  difficulty: AIDifficulty;
}

const AIThinkingIndicator = ({ difficulty }: AIThinkingIndicatorProps) => {
  return (
    <motion.div 
      className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      data-testid="ai-thinking-indicator"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <Brain className="h-4 w-4 text-blue-400" />
      </motion.div>
      <span className="text-xs font-medium text-blue-400">
        AI thinking ({difficulty})
      </span>
      <div className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1 h-1 bg-blue-400 rounded-full"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ 
              duration: 0.8, 
              repeat: Infinity,
              delay: i * 0.2
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

interface MoveHistoryPanelProps {
  history: MoveHistoryItem[];
  isOpen: boolean;
  onToggle: () => void;
}

export const MoveHistoryPanel = ({ history, isOpen, onToggle }: MoveHistoryPanelProps) => {
  if (history.length === 0) return null;
  
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger className="flex items-center justify-between w-full p-2 rounded-lg bg-muted/50" data-testid="toggle-history">
        <div className="flex items-center gap-2 text-sm">
          <History className="h-4 w-4" />
          <span>Move History ({history.length} moves)</span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 p-2 bg-muted/30 rounded-lg max-h-32 overflow-y-auto">
          <div className="space-y-1">
            {history.slice().reverse().map((move, idx) => {
              const moveNum = history.length - idx;
              const fromStr = `${String.fromCharCode(97 + move.from.col)}${10 - move.from.row}`;
              const toStr = `${String.fromCharCode(97 + move.to.col)}${10 - move.to.row}`;
              return (
                <div 
                  key={moveNum} 
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                  data-testid={`move-history-${moveNum}`}
                >
                  <span className="font-mono w-6">{moveNum}.</span>
                  <span className={move.player === 'player' ? 'text-red-400' : 'text-gray-400'}>
                    {move.player === 'player' ? 'You' : 'AI'}
                  </span>
                  <span className="font-mono">{fromStr} → {toStr}</span>
                  {move.captures > 0 && (
                    <Badge variant="destructive" className="text-[10px] px-1 py-0">
                      ×{move.captures}
                    </Badge>
                  )}
                  {move.wasKinging && (
                    <Badge variant="secondary" className="text-[10px] px-1 py-0">
                      King
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
