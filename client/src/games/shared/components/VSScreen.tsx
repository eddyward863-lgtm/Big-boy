import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown } from 'lucide-react';
import { PlayerAvatar, PlayerRank } from './PlayerAvatar';
import { Badge } from '@/components/ui/badge';

export interface VSPlayer {
  name: string;
  avatar?: string;
  isHost?: boolean;
  rank?: PlayerRank;
}

export interface VSScreenProps {
  player1: VSPlayer;
  player2: VSPlayer;
  stake: number;
  onComplete: () => void;
}

type CountdownState = 3 | 2 | 1 | 'GO' | null;

export function VSScreen({ player1, player2, stake, onComplete }: VSScreenProps) {
  const [countdownState, setCountdownState] = useState<CountdownState>(null);
  const [showVS, setShowVS] = useState(false);
  const [showPlayers, setShowPlayers] = useState(false);

  useEffect(() => {
    const timeline = [
      { delay: 200, action: () => setShowPlayers(true) },
      { delay: 800, action: () => setShowVS(true) },
      { delay: 1800, action: () => setCountdownState(3) },
      { delay: 2800, action: () => setCountdownState(2) },
      { delay: 3800, action: () => setCountdownState(1) },
      { delay: 4800, action: () => setCountdownState('GO') },
      { delay: 5500, action: onComplete },
    ];

    const timeouts = timeline.map(({ delay, action }) =>
      setTimeout(action, delay)
    );

    return () => timeouts.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="vs-screen-overlay"
    >
      <div className="absolute inset-0 flex">
        <motion.div
          className="w-1/2 h-full"
          style={{
            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%)',
          }}
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          data-testid="vs-bg-left"
        >
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 30% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 60%)',
            }}
          />
        </motion.div>

        <motion.div
          className="w-1/2 h-full"
          style={{
            background: 'linear-gradient(225deg, #dc2626 0%, #ea580c 50%, #f97316 100%)',
          }}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          data-testid="vs-bg-right"
        >
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 70% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 60%)',
            }}
          />
        </motion.div>
      </div>

      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.3) 0%, transparent 20%, transparent 80%, rgba(0, 0, 0, 0.3) 100%)',
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.03) 2px, rgba(0, 0, 0, 0.03) 4px)',
        }}
      />

      <AnimatePresence>
        {showPlayers && (
          <motion.div
            className="absolute left-0 w-1/2 h-full flex flex-col items-center justify-center"
            initial={{ x: -200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            data-testid="player1-container"
          >
            <div className="relative flex flex-col items-center gap-4">
              {player1.isHost && (
                <motion.div
                  initial={{ scale: 0, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  <Badge
                    className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-amber-500 text-black font-bold px-3 py-1 shadow-lg"
                    data-testid="host-badge-player1"
                  >
                    <Crown className="w-3 h-3 mr-1" />
                    HOST
                  </Badge>
                </motion.div>
              )}
              <PlayerAvatar
                name={player1.name}
                imageUrl={player1.avatar}
                rank={player1.rank || 'bronze'}
                isActive
                isOnline
                size="xl"
              />
              <motion.p
                className="text-xl font-bold text-white drop-shadow-lg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                data-testid="player1-name"
              >
                {player1.name}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPlayers && (
          <motion.div
            className="absolute right-0 w-1/2 h-full flex flex-col items-center justify-center"
            initial={{ x: 200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            data-testid="player2-container"
          >
            <div className="relative flex flex-col items-center gap-4">
              {player2.isHost && (
                <motion.div
                  initial={{ scale: 0, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  <Badge
                    className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-amber-500 text-black font-bold px-3 py-1 shadow-lg"
                    data-testid="host-badge-player2"
                  >
                    <Crown className="w-3 h-3 mr-1" />
                    HOST
                  </Badge>
                </motion.div>
              )}
              <PlayerAvatar
                name={player2.name}
                imageUrl={player2.avatar}
                rank={player2.rank || 'bronze'}
                isActive
                isOnline
                size="xl"
              />
              <motion.p
                className="text-xl font-bold text-white drop-shadow-lg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                data-testid="player2-name"
              >
                {player2.name}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVS && (
          <motion.div
            className="absolute z-20 flex flex-col items-center gap-6"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            data-testid="vs-container"
          >
            <motion.div
              className="relative"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <div
                className="absolute inset-0 blur-xl"
                style={{
                  background: 'radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, transparent 70%)',
                  transform: 'scale(2)',
                }}
              />
              <motion.span
                className="relative text-8xl sm:text-9xl font-black tracking-tight"
                style={{
                  background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 40px rgba(255, 215, 0, 0.5), 0 0 80px rgba(255, 165, 0, 0.3)',
                  filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4))',
                }}
                data-testid="vs-text"
              >
                VS
              </motion.span>
              <motion.div
                className="absolute -inset-4 rounded-full"
                style={{
                  background: 'conic-gradient(from 0deg, transparent, rgba(255, 215, 0, 0.3), transparent, rgba(255, 165, 0, 0.3), transparent)',
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              />
            </motion.div>

            {stake > 0 && (
              <motion.div
                className="flex flex-col items-center gap-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                data-testid="stake-container"
              >
                <span className="text-sm font-medium text-white/80 uppercase tracking-wider">
                  Stake
                </span>
                <div
                  className="px-6 py-2 rounded-full font-bold text-2xl"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.4) 100%)',
                    backdropFilter: 'blur(10px)',
                    border: '2px solid rgba(255, 215, 0, 0.5)',
                    color: '#FFD700',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                  data-testid="stake-amount"
                >
                  {stake.toLocaleString()} Tokens
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {countdownState !== null && (
          <motion.div
            key={countdownState}
            className="absolute z-30 flex items-center justify-center"
            initial={{ scale: 3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.3, type: 'spring', damping: 15 }}
            data-testid={`countdown-${countdownState}`}
          >
            <motion.div
              className="relative"
              animate={
                countdownState === 'GO'
                  ? {
                      scale: [1, 1.2, 1],
                      rotate: [0, -5, 5, 0],
                    }
                  : {}
              }
              transition={{ duration: 0.5, repeat: countdownState === 'GO' ? 2 : 0 }}
            >
              <div
                className="absolute inset-0 blur-2xl"
                style={{
                  background:
                    countdownState === 'GO'
                      ? 'radial-gradient(circle, rgba(34, 197, 94, 0.8) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%)',
                  transform: 'scale(2)',
                }}
              />
              <span
                className="relative text-8xl sm:text-[10rem] font-black"
                style={{
                  background:
                    countdownState === 'GO'
                      ? 'linear-gradient(180deg, #22C55E 0%, #16A34A 50%, #15803D 100%)'
                      : 'linear-gradient(180deg, #FFFFFF 0%, #E5E7EB 50%, #D1D5DB 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))',
                }}
                data-testid="countdown-text"
              >
                {countdownState === 'GO' ? 'GO!' : countdownState}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background: 'linear-gradient(90deg, #3b82f6, #FFD700, #f97316)',
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 5, ease: 'linear' }}
        data-testid="progress-bar"
      />

      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.5));
          }
          50% {
            filter: drop-shadow(0 0 40px rgba(255, 215, 0, 0.8));
          }
        }
      `}</style>
    </motion.div>
  );
}
