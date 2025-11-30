import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, MessageCircle, Home, Circle, Trophy } from 'lucide-react';
import { PlayerAvatar, PlayerRank } from '@/games/shared/components/PlayerAvatar';
import { Button } from '@/components/ui/button';
import type { Token, Player } from '../types';

interface TokenStatusProps {
  tokens: Token[];
  player: Player;
}

function TokenStatus({ tokens, player }: TokenStatusProps) {
  const playerTokens = tokens.filter(t => t.player === player);
  const inBase = playerTokens.filter(t => t.isHome && !t.isFinished).length;
  const onBoard = playerTokens.filter(t => !t.isHome && !t.isFinished).length;
  const finished = playerTokens.filter(t => t.isFinished).length;

  const color = player === 'player' ? 'red' : 'blue';
  const bgClass = player === 'player' 
    ? 'bg-red-100 dark:bg-red-900/30' 
    : 'bg-blue-100 dark:bg-blue-900/30';
  const textClass = player === 'player'
    ? 'text-red-600 dark:text-red-400'
    : 'text-blue-600 dark:text-blue-400';

  return (
    <div className={`flex items-center gap-2 px-2 py-1 rounded-md ${bgClass}`} data-testid={`token-status-${player}`}>
      <div className="flex items-center gap-1" title="In Base">
        <Home className={`w-3 h-3 ${textClass}`} />
        <span className={`text-xs font-medium ${textClass}`}>{inBase}</span>
      </div>
      <div className="w-px h-3 bg-gray-300 dark:bg-gray-600" />
      <div className="flex items-center gap-1" title="On Board">
        <Circle className={`w-3 h-3 ${textClass}`} />
        <span className={`text-xs font-medium ${textClass}`}>{onBoard}</span>
      </div>
      <div className="w-px h-3 bg-gray-300 dark:bg-gray-600" />
      <div className="flex items-center gap-1" title="Finished">
        <Trophy className={`w-3 h-3 ${textClass}`} />
        <span className={`text-xs font-medium ${textClass}`}>{finished}</span>
      </div>
    </div>
  );
}

interface TurnTimerProps {
  isActive: boolean;
  maxTime: number;
  onTimeUp?: () => void;
}

function TurnTimer({ isActive, maxTime, onTimeUp }: TurnTimerProps) {
  const [timeLeft, setTimeLeft] = useState(maxTime);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(maxTime);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          onTimeUp?.();
          return maxTime;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, maxTime, onTimeUp]);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(maxTime);
    }
  }, [isActive, maxTime]);

  const progress = (timeLeft / maxTime) * 100;
  const isLow = timeLeft <= 10;

  return (
    <motion.div 
      className="flex items-center gap-2"
      data-testid="turn-timer"
    >
      <motion.div
        animate={isLow && isActive ? { scale: [1, 1.1, 1] } : {}}
        transition={{ duration: 0.5, repeat: isLow ? Infinity : 0 }}
      >
        <Timer className={`w-4 h-4 ${isLow ? 'text-red-500' : 'text-muted-foreground'}`} />
      </motion.div>
      <div className="relative w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className={`absolute left-0 top-0 h-full rounded-full ${
            isLow ? 'bg-red-500' : 'bg-green-500'
          }`}
          initial={{ width: '100%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <span className={`text-xs font-mono ${isLow ? 'text-red-500 font-bold' : 'text-muted-foreground'}`}>
        {timeLeft}s
      </span>
    </motion.div>
  );
}

const CHAT_MESSAGES = [
  'Good luck!',
  'Nice move!',
  'Oh no!',
  'Well played!',
  'Your turn!',
  'Hurry up!',
  'Almost there!',
  'Got you!',
];

interface ChatBubbleProps {
  message: string | null;
  isVisible: boolean;
  position: 'left' | 'right';
}

function ChatBubble({ message, isVisible, position }: ChatBubbleProps) {
  return (
    <AnimatePresence>
      {isVisible && message && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          className={`absolute ${position === 'left' ? 'left-full ml-2' : 'right-full mr-2'} top-0 z-50`}
          data-testid="chat-bubble"
        >
          <div className="relative bg-white dark:bg-gray-800 rounded-lg px-3 py-2 shadow-lg border border-gray-200 dark:border-gray-700 max-w-[120px]">
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{message}</span>
            <div 
              className={`absolute top-3 ${position === 'left' ? '-left-2' : '-right-2'} w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent ${
                position === 'left' 
                  ? 'border-r-[8px] border-r-white dark:border-r-gray-800' 
                  : 'border-l-[8px] border-l-white dark:border-l-gray-800'
              }`}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ChatSelectorProps {
  onSelect: (message: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

function ChatSelector({ onSelect, isOpen, onToggle }: ChatSelectorProps) {
  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="h-8 w-8"
        data-testid="button-chat-toggle"
      >
        <MessageCircle className="w-4 h-4" />
      </Button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="absolute bottom-full mb-2 right-0 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-2 z-50"
            data-testid="chat-selector"
          >
            <div className="grid grid-cols-2 gap-1 min-w-[180px]">
              {CHAT_MESSAGES.map((msg, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelect(msg);
                    onToggle();
                  }}
                  className="px-2 py-1 text-xs rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-left truncate"
                  data-testid={`chat-option-${i}`}
                >
                  {msg}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface LudoPlayerPanelProps {
  player: Player;
  name: string;
  avatar?: string;
  rank?: PlayerRank;
  tokens: Token[];
  isActive: boolean;
  isThinking?: boolean;
  showTimer?: boolean;
  turnTimeLimit?: number;
  onTimeUp?: () => void;
  showChat?: boolean;
  chatMessage?: string | null;
  onChatMessage?: (message: string) => void;
}

export function LudoPlayerPanel({
  player,
  name,
  avatar,
  rank = 'bronze',
  tokens,
  isActive,
  isThinking = false,
  showTimer = true,
  turnTimeLimit = 30,
  onTimeUp,
  showChat = true,
  chatMessage = null,
  onChatMessage,
}: LudoPlayerPanelProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [displayedChatMessage, setDisplayedChatMessage] = useState<string | null>(chatMessage);

  useEffect(() => {
    if (chatMessage) {
      setDisplayedChatMessage(chatMessage);
      const timeout = setTimeout(() => setDisplayedChatMessage(null), 3000);
      return () => clearTimeout(timeout);
    }
  }, [chatMessage]);

  const handleSendChat = useCallback((msg: string) => {
    setDisplayedChatMessage(msg);
    onChatMessage?.(msg);
    setTimeout(() => setDisplayedChatMessage(null), 3000);
  }, [onChatMessage]);

  const borderColor = player === 'player' 
    ? 'border-red-500' 
    : 'border-blue-500';
  const glowColor = player === 'player'
    ? 'shadow-red-500/50'
    : 'shadow-blue-500/50';

  return (
    <motion.div
      className={`relative flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
        isActive 
          ? `${borderColor} bg-gradient-to-r ${player === 'player' ? 'from-red-50 to-red-100 dark:from-red-950/50 dark:to-red-900/30' : 'from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/30'}`
          : 'border-gray-200 dark:border-gray-700 bg-card'
      }`}
      animate={isActive ? {
        boxShadow: [
          `0 0 0 0 transparent`,
          `0 0 15px 2px ${player === 'player' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`,
          `0 0 0 0 transparent`,
        ],
      } : {}}
      transition={{
        duration: 2,
        repeat: isActive ? Infinity : 0,
        ease: 'easeInOut',
      }}
      data-testid={`player-panel-${player}`}
    >
      <div className="relative">
        <PlayerAvatar
          name={name}
          imageUrl={avatar}
          rank={rank}
          isActive={isActive}
          isOnline={true}
          size="md"
        />
        <ChatBubble 
          message={displayedChatMessage} 
          isVisible={!!displayedChatMessage}
          position={player === 'player' ? 'right' : 'left'}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-sm truncate">{name}</span>
            {isThinking && (
              <motion.div 
                className="flex items-center gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${player === 'player' ? 'bg-red-500' : 'bg-blue-500'}`}
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </div>
          {showChat && player === 'player' && (
            <ChatSelector
              onSelect={handleSendChat}
              isOpen={isChatOpen}
              onToggle={() => setIsChatOpen(!isChatOpen)}
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 mt-1">
          <TokenStatus tokens={tokens} player={player} />
          {showTimer && isActive && !isThinking && (
            <TurnTimer
              isActive={isActive}
              maxTime={turnTimeLimit}
              onTimeUp={onTimeUp}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}

interface LudoPlayersPanelProps {
  tokens: Token[];
  currentPlayer: Player;
  isAiThinking: boolean;
  playerName?: string;
  playerAvatar?: string;
  playerRank?: PlayerRank;
  aiName?: string;
  aiAvatar?: string;
  aiRank?: PlayerRank;
  showTimer?: boolean;
  turnTimeLimit?: number;
  onTimeUp?: () => void;
  onPlayerChat?: (message: string) => void;
  aiChatMessage?: string | null;
}

export function LudoPlayersPanel({
  tokens,
  currentPlayer,
  isAiThinking,
  playerName = 'You',
  playerAvatar,
  playerRank = 'bronze',
  aiName = 'AI',
  aiAvatar,
  aiRank = 'silver',
  showTimer = true,
  turnTimeLimit = 30,
  onTimeUp,
  onPlayerChat,
  aiChatMessage,
}: LudoPlayersPanelProps) {
  return (
    <div className="space-y-2" data-testid="players-panel">
      <LudoPlayerPanel
        player="player"
        name={playerName}
        avatar={playerAvatar}
        rank={playerRank}
        tokens={tokens}
        isActive={currentPlayer === 'player'}
        isThinking={false}
        showTimer={showTimer}
        turnTimeLimit={turnTimeLimit}
        onTimeUp={onTimeUp}
        showChat={true}
        onChatMessage={onPlayerChat}
      />
      
      <LudoPlayerPanel
        player="ai"
        name={aiName}
        avatar={aiAvatar}
        rank={aiRank}
        tokens={tokens}
        isActive={currentPlayer === 'ai'}
        isThinking={isAiThinking}
        showTimer={false}
        showChat={false}
        chatMessage={aiChatMessage}
      />
    </div>
  );
}
