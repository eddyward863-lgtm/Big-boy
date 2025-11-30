import { motion, AnimatePresence } from 'framer-motion';
import type { Token as TokenType, Position, Player } from '../types';
import { BOARD_SIZE } from '../constants';

interface TokenConfig {
  gradient: string;
  highlight: string;
  glow: string;
  shadow: string;
  border: string;
}

const TOKEN_COLORS: Record<Player, TokenConfig> = {
  player: {
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 30%, #dc3545 60%, #c82333 100%)',
    highlight: 'rgba(255, 255, 255, 0.6)',
    glow: 'rgba(220, 53, 69, 0.8)',
    shadow: 'rgba(139, 0, 0, 0.6)',
    border: '#8b0000',
  },
  ai: {
    gradient: 'linear-gradient(135deg, #5dabf7 0%, #4a9be8 30%, #3b82f6 60%, #2563eb 100%)',
    highlight: 'rgba(255, 255, 255, 0.6)',
    glow: 'rgba(59, 130, 246, 0.8)',
    shadow: 'rgba(0, 0, 139, 0.6)',
    border: '#1e40af',
  },
};

interface LudoTokenProps {
  token: TokenType;
  position: Position;
  isMovable: boolean;
  isAiConsidering: boolean;
  onClick: () => void;
  ghostPosition?: Position | null;
  stackCount?: number;
}

export function LudoToken({ 
  token, 
  position, 
  isMovable, 
  isAiConsidering, 
  onClick,
  ghostPosition,
  stackCount = 1,
}: LudoTokenProps) {
  if (token.isFinished) return null;

  const config = TOKEN_COLORS[token.player];
  const tokenSize = 6.5;
  const cellSize = 100 / BOARD_SIZE;

  return (
    <>
      <motion.div
        className="absolute cursor-pointer"
        style={{
          width: `${tokenSize}%`,
          height: `${tokenSize}%`,
          zIndex: isMovable ? 30 : 20,
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ 
          left: `${(position.x / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
          top: `${(position.y / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
          scale: 1,
          opacity: 1,
        }}
        transition={{
          left: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] },
          top: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] },
          scale: { duration: 0.3 },
          opacity: { duration: 0.2 },
        }}
        whileHover={isMovable ? { scale: 1.15 } : {}}
        whileTap={isMovable ? { scale: 0.95 } : {}}
        onClick={onClick}
        data-testid={`token-${token.player}-${token.id}`}
      >
        <motion.div
          className="absolute rounded-full"
          style={{
            width: '100%',
            height: '30%',
            bottom: '-8%',
            left: '5%',
            background: 'rgba(0, 0, 0, 0.3)',
            filter: 'blur(4px)',
          }}
          animate={isMovable ? {
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.2, 0.3],
          } : {
            scale: 1,
            opacity: 0.3,
          }}
          transition={{
            duration: 1,
            repeat: isMovable ? Infinity : 0,
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="relative w-full h-full rounded-full"
          style={{
            background: config.gradient,
            boxShadow: `
              inset 0 -4px 8px ${config.shadow},
              inset 0 4px 8px ${config.highlight},
              0 4px 8px rgba(0, 0, 0, 0.3)
            `,
            border: `2px solid ${config.border}`,
          }}
          animate={isMovable ? {
            scale: [1, 1.08, 1],
            boxShadow: [
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 8px rgba(0, 0, 0, 0.3), 0 0 0 0 ${config.glow}`,
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 8px rgba(0, 0, 0, 0.3), 0 0 20px 8px ${config.glow}`,
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 8px rgba(0, 0, 0, 0.3), 0 0 0 0 ${config.glow}`,
            ],
          } : isAiConsidering ? {
            scale: [1, 1.03, 1],
            boxShadow: [
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 8px rgba(0, 0, 0, 0.3)`,
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 12px ${config.glow}`,
              `inset 0 -4px 8px ${config.shadow}, inset 0 4px 8px ${config.highlight}, 0 4px 8px rgba(0, 0, 0, 0.3)`,
            ],
          } : {}}
          transition={{
            duration: isMovable ? 0.8 : 1.2,
            repeat: (isMovable || isAiConsidering) ? Infinity : 0,
            ease: 'easeInOut',
          }}
        >
          <div 
            className="absolute rounded-full"
            style={{
              width: '40%',
              height: '40%',
              top: '15%',
              left: '20%',
              background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8) 0%, transparent 70%)',
            }}
          />

          <div 
            className="absolute rounded-full"
            style={{
              width: '20%',
              height: '10%',
              top: '60%',
              left: '50%',
              background: 'rgba(0, 0, 0, 0.15)',
              filter: 'blur(2px)',
            }}
          />
        </motion.div>

        {stackCount > 1 && (
          <motion.div
            className="absolute flex items-center justify-center text-white text-xs font-bold rounded-full shadow-md"
            style={{
              width: '40%',
              height: '40%',
              top: '-10%',
              right: '-10%',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              border: '2px solid #fbbf24',
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            data-testid={`token-stack-${token.player}-${token.id}`}
          >
            {stackCount}
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {isMovable && ghostPosition && (
          <motion.div
            className="absolute pointer-events-none"
            style={{
              width: `${tokenSize}%`,
              height: `${tokenSize}%`,
              left: `${(ghostPosition.x / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              top: `${(ghostPosition.y / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              zIndex: 15,
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ 
              opacity: [0.3, 0.5, 0.3], 
              scale: [0.9, 1, 0.9],
            }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{
              opacity: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            data-testid={`ghost-token-${token.player}-${token.id}`}
          >
            <div 
              className="w-full h-full rounded-full"
              style={{
                background: config.gradient,
                opacity: 0.4,
                border: `2px dashed ${config.border}`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface TokenLayerProps {
  tokens: TokenType[];
  movableTokens: number[];
  currentPlayer: Player;
  isAiThinking: boolean;
  getTokenPosition: (token: TokenType) => Position;
  onTokenClick: (tokenId: number) => void;
  getGhostPosition?: (token: TokenType, diceTotal: number) => Position | null;
  diceTotal?: number;
}

export function LudoTokenLayer({ 
  tokens, 
  movableTokens, 
  currentPlayer, 
  isAiThinking, 
  getTokenPosition,
  onTokenClick,
  getGhostPosition,
  diceTotal = 0,
}: TokenLayerProps) {
  const tokenStacks = new Map<string, TokenType[]>();
  
  tokens.forEach((token) => {
    if (token.isFinished) return;
    const pos = getTokenPosition(token);
    const key = `${pos.x}-${pos.y}`;
    if (!tokenStacks.has(key)) {
      tokenStacks.set(key, []);
    }
    tokenStacks.get(key)!.push(token);
  });

  return (
    <>
      {tokens.map((token) => {
        if (token.isFinished) return null;
        
        const pos = getTokenPosition(token);
        const key = `${pos.x}-${pos.y}`;
        const stack = tokenStacks.get(key) || [];
        const stackIndex = stack.findIndex(t => t.id === token.id);
        const isFirstInStack = stackIndex === 0;
        const stackCount = stack.length;
        
        if (!isFirstInStack) return null;
        
        const isMovable = movableTokens.includes(token.id) && currentPlayer === 'player';
        const isAiConsidering = isAiThinking && token.player === 'ai' && !token.isHome;
        
        let ghostPos: Position | null = null;
        if (isMovable && getGhostPosition && diceTotal > 0) {
          ghostPos = getGhostPosition(token, diceTotal);
        }
        
        return (
          <LudoToken
            key={token.id}
            token={token}
            position={pos}
            isMovable={isMovable}
            isAiConsidering={isAiConsidering}
            onClick={() => onTokenClick(token.id)}
            ghostPosition={ghostPos}
            stackCount={stackCount}
          />
        );
      })}
    </>
  );
}

interface CaptureTrailProps {
  startPosition: Position;
  endPosition: Position;
  player: Player;
  isActive: boolean;
}

export function CaptureTrail({ startPosition, endPosition, player, isActive }: CaptureTrailProps) {
  const config = TOKEN_COLORS[player];
  const cellSize = 100 / BOARD_SIZE;
  const tokenSize = 6.5;

  return (
    <AnimatePresence>
      {isActive && (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: `${tokenSize * 0.6}%`,
                height: `${tokenSize * 0.6}%`,
                background: config.gradient,
                opacity: 0.6 - i * 0.07,
              }}
              initial={{
                left: `${(startPosition.x / BOARD_SIZE) * 100 + (cellSize - tokenSize * 0.6) / 2}%`,
                top: `${(startPosition.y / BOARD_SIZE) * 100 + (cellSize - tokenSize * 0.6) / 2}%`,
                scale: 1,
              }}
              animate={{
                left: `${(endPosition.x / BOARD_SIZE) * 100 + (cellSize - tokenSize * 0.6) / 2}%`,
                top: `${(endPosition.y / BOARD_SIZE) * 100 + (cellSize - tokenSize * 0.6) / 2}%`,
                scale: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.6,
                delay: i * 0.03,
                ease: 'easeOut',
              }}
              data-testid={`capture-trail-${i}`}
            />
          ))}
          
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: `${tokenSize}%`,
              height: `${tokenSize}%`,
              background: config.gradient,
              boxShadow: `0 0 20px ${config.glow}`,
            }}
            initial={{
              left: `${(startPosition.x / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              top: `${(startPosition.y / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              scale: 1,
            }}
            animate={{
              left: `${(endPosition.x / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              top: `${(endPosition.y / BOARD_SIZE) * 100 + (cellSize - tokenSize) / 2}%`,
              scale: [1, 1.2, 0.8, 0],
            }}
            transition={{
              duration: 0.8,
              ease: [0.34, 1.56, 0.64, 1],
            }}
            data-testid="capture-token-animation"
          />
        </>
      )}
    </AnimatePresence>
  );
}
