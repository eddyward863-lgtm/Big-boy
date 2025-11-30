import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Trophy, Frown, RotateCcw, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Particles } from './Particles';

export interface PlayerStats {
  name: string;
  score: number;
  time?: string;
  moves?: number;
}

export interface WinScreenProps {
  won: boolean;
  player1Stats: PlayerStats;
  player2Stats: PlayerStats;
  stake: number;
  winnings: number;
  onPlayAgain: () => void;
  onExit: () => void;
}

function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = 0;
    const endValue = value;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(startValue + (endValue - startValue) * easeOut);

      setDisplayValue(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{displayValue.toLocaleString()}</span>;
}

export function WinScreen({
  won,
  player1Stats,
  player2Stats,
  stake,
  winnings,
  onPlayAgain,
  onExit,
}: WinScreenProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const controls = useAnimation();

  useEffect(() => {
    const timeline = [
      { delay: 100, action: () => setShowContent(true) },
      { delay: 300, action: () => won && setShowConfetti(true) },
      {
        delay: 500,
        action: () => {
          if (won) {
            controls.start({
              x: [0, -5, 5, -5, 5, 0],
              transition: { duration: 0.5 },
            });
          }
        },
      },
      { delay: 1000, action: () => setShowStats(true) },
      { delay: 1500, action: () => setShowButtons(true) },
    ];

    const timeouts = timeline.map(({ delay, action }) => setTimeout(action, delay));

    return () => timeouts.forEach(clearTimeout);
  }, [won, controls]);

  const scoreDiff = player1Stats.score - player2Stats.score;

  return (
    <motion.div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={controls}
      exit={{ opacity: 0 }}
      data-testid="win-screen-overlay"
    >
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          background: won
            ? 'linear-gradient(135deg, #064e3b 0%, #065f46 30%, #047857 70%, #059669 100%)'
            : 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 30%, #991b1b 70%, #b91c1c 100%)',
        }}
        data-testid={`bg-${won ? 'win' : 'lose'}`}
      />

      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.03) 2px, rgba(0, 0, 0, 0.03) 4px)',
        }}
      />

      {won && <Particles type="confetti" active={showConfetti} intensity={80} />}
      {!won && <Particles type="sparkles" active={showContent} intensity={20} />}

      <AnimatePresence>
        {showContent && (
          <motion.div
            className="relative z-10 flex flex-col items-center gap-6 px-6 py-8 mx-4 max-w-md w-full rounded-2xl"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            }}
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            data-testid="win-screen-content"
          >
            <motion.div
              className="relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 15, delay: 0.2 }}
            >
              <div
                className="absolute inset-0 blur-2xl"
                style={{
                  background: won
                    ? 'radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(239, 68, 68, 0.4) 0%, transparent 70%)',
                  transform: 'scale(2)',
                }}
              />
              <motion.div
                className="relative p-6 rounded-full"
                style={{
                  background: won
                    ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)'
                    : 'linear-gradient(135deg, #6B7280 0%, #4B5563 50%, #374151 100%)',
                  boxShadow: won
                    ? '0 0 40px rgba(255, 215, 0, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.3)'
                    : '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 2px 0 rgba(255, 255, 255, 0.1)',
                }}
                animate={
                  won
                    ? {
                        scale: [1, 1.1, 1],
                        rotate: [0, -5, 5, 0],
                      }
                    : {}
                }
                transition={{ duration: 1, repeat: won ? Infinity : 0, repeatDelay: 2 }}
                data-testid={`icon-${won ? 'trophy' : 'sad'}`}
              >
                {won ? (
                  <Trophy className="w-16 h-16 text-white drop-shadow-lg" />
                ) : (
                  <Frown className="w-16 h-16 text-white drop-shadow-lg" />
                )}
              </motion.div>
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl font-black text-center"
              style={{
                background: won
                  ? 'linear-gradient(180deg, #FFFFFF 0%, #FEF3C7 50%, #FDE68A 100%)'
                  : 'linear-gradient(180deg, #FFFFFF 0%, #FCA5A5 50%, #F87171 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: won
                  ? 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.5))'
                  : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))',
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', delay: 0.4, damping: 15 }}
              data-testid="result-text"
            >
              {won ? 'YOU WIN!' : 'YOU LOSE'}
            </motion.h1>

            <motion.div
              className="w-full px-4 py-3 rounded-xl"
              style={{
                background: won
                  ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.3) 0%, rgba(22, 163, 74, 0.3) 100%)'
                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(185, 28, 28, 0.2) 100%)',
                border: won
                  ? '1px solid rgba(34, 197, 94, 0.3)'
                  : '1px solid rgba(239, 68, 68, 0.2)',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              data-testid="winnings-container"
            >
              <p className="text-sm text-white/70 text-center mb-1">
                {won ? 'You earned' : 'You lost'}
              </p>
              <p
                className="text-3xl font-bold text-center"
                style={{
                  color: won ? '#4ADE80' : '#F87171',
                  textShadow: won
                    ? '0 0 20px rgba(74, 222, 128, 0.5)'
                    : '0 0 10px rgba(248, 113, 113, 0.3)',
                }}
                data-testid="winnings-amount"
              >
                {won ? '+' : '-'}
                <AnimatedCounter value={won ? winnings : stake} />
                <span className="text-xl ml-1">Tokens</span>
              </p>
            </motion.div>

            <AnimatePresence>
              {showStats && (
                <motion.div
                  className="w-full rounded-xl overflow-hidden"
                  style={{
                    background: 'rgba(0, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                  data-testid="stats-table"
                >
                  <div className="grid grid-cols-3 gap-px bg-white/10">
                    <div className="bg-white/5 p-3 text-center">
                      <p className="text-xs text-white/50 uppercase tracking-wider">Player</p>
                    </div>
                    <div className="bg-white/5 p-3 text-center">
                      <p className="text-xs text-white/50 uppercase tracking-wider">Score</p>
                    </div>
                    <div className="bg-white/5 p-3 text-center">
                      <p className="text-xs text-white/50 uppercase tracking-wider">
                        {player1Stats.time ? 'Time' : 'Moves'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-px bg-white/10">
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm font-medium text-white truncate">{player1Stats.name}</p>
                    </div>
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm font-bold text-white">{player1Stats.score}</p>
                    </div>
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm text-white/80">
                        {player1Stats.time || player1Stats.moves || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-px bg-white/10">
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm font-medium text-white truncate">{player2Stats.name}</p>
                    </div>
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm font-bold text-white">{player2Stats.score}</p>
                    </div>
                    <div className="bg-black/20 p-3 text-center">
                      <p className="text-sm text-white/80">
                        {player2Stats.time || player2Stats.moves || '-'}
                      </p>
                    </div>
                  </div>

                  <div
                    className="p-3 text-center"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.05) 100%)',
                    }}
                  >
                    <p className="text-xs text-white/50 uppercase tracking-wider mb-1">Difference</p>
                    <p
                      className="text-lg font-bold"
                      style={{
                        color: scoreDiff > 0 ? '#4ADE80' : scoreDiff < 0 ? '#F87171' : '#FFFFFF',
                      }}
                      data-testid="score-difference"
                    >
                      {scoreDiff > 0 ? '+' : ''}
                      {scoreDiff}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showButtons && (
                <motion.div
                  className="flex flex-col sm:flex-row items-center gap-3 w-full pt-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  data-testid="action-buttons"
                >
                  <motion.div
                    className="w-full sm:flex-1"
                    animate={{
                      scale: [1, 1.02, 1],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Button
                      onClick={onPlayAgain}
                      className="w-full font-bold text-lg py-6"
                      style={{
                        background: 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #C2410C 100%)',
                        boxShadow: '0 4px 20px rgba(249, 115, 22, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                        border: 'none',
                      }}
                      data-testid="button-play-again"
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      PLAY AGAIN
                    </Button>
                  </motion.div>

                  <Button
                    onClick={onExit}
                    variant="outline"
                    className="w-full sm:w-auto font-medium py-6 px-6"
                    style={{
                      background: 'transparent',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      color: 'white',
                    }}
                    data-testid="button-exit"
                  >
                    <LogOut className="w-5 h-5 mr-2" />
                    EXIT
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
      `}</style>
    </motion.div>
  );
}
