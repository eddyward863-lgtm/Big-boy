import { motion } from 'framer-motion';
import type { Player } from '../types';

interface LastCardAnnouncementProps {
  player: Player;
}

export function LastCardAnnouncement({ player }: LastCardAnnouncementProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="announcement-last-card"
    >
      <motion.div
        className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-8 py-4 rounded-2xl shadow-2xl"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ 
          scale: [0, 1.2, 1],
          rotate: [0, 5, -5, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <p className="text-2xl font-bold text-center">
          {player === 'ai' ? 'AI says:' : ''}
        </p>
        <motion.p 
          className="text-4xl font-black text-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.3, repeat: 3 }}
        >
          LAST CARD!
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

interface CheckUpAnnouncementProps {
  player: Player;
}

export function CheckUpAnnouncement({ player }: CheckUpAnnouncementProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="announcement-check-up"
    >
      <motion.div
        className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl"
        initial={{ scale: 0, y: 50 }}
        animate={{ 
          scale: [0, 1.15, 1],
          y: [50, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.4, type: 'spring' }}
      >
        <motion.p 
          className="text-3xl font-black text-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2, repeat: 2 }}
        >
          CHECK UP!
        </motion.p>
        <p className="text-sm text-center mt-1">
          {player === 'player' ? 'One card left!' : 'AI calls Check Up!'}
        </p>
      </motion.div>
    </motion.div>
  );
}

interface ConfettiParticleProps {
  delay: number;
  x: number;
}

export function ConfettiParticle({ delay, x }: ConfettiParticleProps) {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#FF9F43', '#EE5A24'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-sm"
      style={{ backgroundColor: color, left: `${x}%` }}
      initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{ 
        y: [0, -80, 250], 
        opacity: [1, 1, 0],
        rotate: [0, 180, 360],
        scale: [1, 1.3, 0.4],
        x: [0, (Math.random() - 0.5) * 120, (Math.random() - 0.5) * 180]
      }}
      transition={{ 
        duration: 2.5, 
        delay,
        ease: 'easeOut'
      }}
    />
  );
}

interface AIThinkingIndicatorProps {
  isThinking: boolean;
}

export function AIThinkingIndicator({ isThinking }: AIThinkingIndicatorProps) {
  if (!isThinking) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-500/20"
      data-testid="indicator-ai-thinking"
    >
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-amber-500"
          animate={{ 
            y: [0, -3, 0],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ 
            duration: 0.6, 
            repeat: Infinity, 
            delay: i * 0.15,
            ease: 'easeInOut'
          }}
        />
      ))}
    </motion.div>
  );
}
