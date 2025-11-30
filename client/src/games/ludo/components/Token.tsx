import { motion } from 'framer-motion';
import type { Token as TokenType, Position } from '../types';
import { BOARD_SIZE } from '../constants';

interface TokenProps {
  token: TokenType;
  position: Position;
  isMovable: boolean;
  isAiConsidering: boolean;
  onClick: () => void;
}

export function Token({ token, position, isMovable, isAiConsidering, onClick }: TokenProps) {
  if (token.isFinished) return null;

  const isPlayerToken = token.player === 'player';

  return (
    <motion.div
      className={`absolute rounded-full cursor-pointer
        ${isPlayerToken 
          ? 'bg-gradient-to-br from-red-400 via-red-500 to-red-700 border-2 border-red-800 dark:from-red-500 dark:via-red-600 dark:to-red-800' 
          : 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 border-2 border-blue-800 dark:from-blue-500 dark:via-blue-600 dark:to-blue-800'}
        ${isMovable ? 'ring-4 ring-white dark:ring-yellow-400 ring-offset-2 ring-offset-transparent z-10' : ''}
      `}
      style={{
        width: '6%',
        height: '6%',
        minWidth: '24px',
        minHeight: '24px',
      }}
      initial={{ scale: 0.8 }}
      animate={{ 
        left: `${(position.x / BOARD_SIZE) * 100 + 0.5}%`,
        top: `${(position.y / BOARD_SIZE) * 100 + 0.5}%`,
        scale: isMovable ? [1, 1.15, 1] : isAiConsidering ? [1, 1.05, 1] : 1,
        boxShadow: isMovable 
          ? ['0 0 0 0 rgba(255,255,255,0.7)', '0 0 20px 10px rgba(255,255,255,0)', '0 0 0 0 rgba(255,255,255,0.7)']
          : isAiConsidering
          ? ['0 4px 6px rgba(0,0,0,0.3)', '0 4px 12px rgba(59,130,246,0.5)', '0 4px 6px rgba(0,0,0,0.3)']
          : '0 4px 6px rgba(0,0,0,0.3)'
      }}
      transition={{
        left: { duration: 0.3, ease: 'easeOut' },
        top: { duration: 0.3, ease: 'easeOut' },
        scale: { duration: isMovable || isAiConsidering ? 1 : 0.3, repeat: isMovable || isAiConsidering ? Infinity : 0, ease: 'easeInOut' },
        boxShadow: { duration: 1, repeat: isMovable || isAiConsidering ? Infinity : 0 }
      }}
      whileHover={isMovable ? { scale: 1.3 } : {}}
      whileTap={isMovable ? { scale: 0.95 } : {}}
      onClick={onClick}
      data-testid={`token-${token.player}-${token.id}`}
    >
      <motion.div 
        className="absolute rounded-full bg-black/20 blur-sm"
        style={{ width: '100%', height: '100%', left: 2, top: 2, zIndex: -1 }}
        animate={{
          left: [2, 3, 2],
          top: [2, 3, 2],
        }}
        transition={{ duration: 0.3 }}
      />
      <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/40 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-1/3 h-1/3 rounded-full bg-white/30" />
      </div>
    </motion.div>
  );
}

interface TokenLayerProps {
  tokens: TokenType[];
  movableTokens: number[];
  currentPlayer: 'player' | 'ai';
  isAiThinking: boolean;
  getTokenPosition: (token: TokenType) => Position;
  onTokenClick: (tokenId: number) => void;
}

export function TokenLayer({ 
  tokens, 
  movableTokens, 
  currentPlayer, 
  isAiThinking, 
  getTokenPosition,
  onTokenClick 
}: TokenLayerProps) {
  return (
    <>
      {tokens.map((token) => {
        if (token.isFinished) return null;
        
        const pos = getTokenPosition(token);
        const isMovable = movableTokens.includes(token.id) && currentPlayer === 'player';
        const isAiConsidering = isAiThinking && token.player === 'ai' && !token.isHome;
        
        return (
          <Token
            key={token.id}
            token={token}
            position={pos}
            isMovable={isMovable}
            isAiConsidering={isAiConsidering}
            onClick={() => onTokenClick(token.id)}
          />
        );
      })}
    </>
  );
}
