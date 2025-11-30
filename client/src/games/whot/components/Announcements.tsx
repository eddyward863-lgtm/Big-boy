import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hand, Zap, AlertTriangle, Users, Pause, SkipForward } from 'lucide-react';
import type { Player, SpecialCardAnimation } from '../types';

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
        className="absolute inset-0 bg-black/30"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        className="relative px-10 py-5 rounded-2xl shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #DC2626 100%)',
          boxShadow: '0 0 60px rgba(249, 115, 22, 0.6), 0 0 100px rgba(239, 68, 68, 0.4)',
        }}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ 
          scale: [0, 1.2, 1],
          rotate: [0, 10, -5, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.5, type: 'spring', damping: 12 }}
      >
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.2), transparent)',
          }}
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 1.5, repeat: 2 }}
        />
        
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, -20, 20, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, repeat: 3 }}
          >
            <Hand className="h-10 w-10 text-white" />
          </motion.div>
          <div className="text-center">
            <p className="text-lg font-bold text-white/80">
              {player === 'ai' ? 'AI says:' : 'You say:'}
            </p>
            <motion.p 
              className="text-4xl font-black text-white"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.3, repeat: 4 }}
            >
              LAST CARD!
            </motion.p>
          </div>
        </div>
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
        className="absolute inset-0 bg-black/30"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        className="relative px-10 py-5 rounded-2xl shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 50%, #15803D 100%)',
          boxShadow: '0 0 60px rgba(34, 197, 94, 0.6), 0 0 100px rgba(22, 163, 74, 0.4)',
        }}
        initial={{ scale: 0, y: 50 }}
        animate={{ 
          scale: [0, 1.15, 1],
          y: [50, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.4, type: 'spring', damping: 15 }}
      >
        <motion.div
          className="absolute -inset-2 rounded-3xl pointer-events-none"
          animate={{
            boxShadow: [
              '0 0 30px rgba(34, 197, 94, 0.4)',
              '0 0 60px rgba(34, 197, 94, 0.7)',
              '0 0 30px rgba(34, 197, 94, 0.4)',
            ],
          }}
          transition={{ duration: 1, repeat: 2 }}
        />
        
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.3, 1], rotate: [0, 360] }}
            transition={{ duration: 0.6 }}
          >
            <Zap className="h-10 w-10 text-white" />
          </motion.div>
          <div className="text-center">
            <motion.p 
              className="text-4xl font-black text-white"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.2, repeat: 3 }}
            >
              CHECK UP!
            </motion.p>
            <p className="text-sm text-white/80 mt-1">
              {player === 'player' ? 'One card left!' : 'AI calls Check Up!'}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface HoldOnAnnouncementProps {
  player: Player;
}

export function HoldOnAnnouncement({ player }: HoldOnAnnouncementProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="announcement-hold-on"
    >
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        className="relative px-12 py-6 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)',
          boxShadow: '0 0 80px rgba(59, 130, 246, 0.7)',
        }}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, opacity: 0, rotate: 180 }}
        transition={{ type: 'spring', damping: 12 }}
      >
        <motion.div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Pause className="h-12 w-12 text-white" />
          </motion.div>
          <div>
            <motion.p 
              className="text-5xl font-black text-white"
              style={{ textShadow: '0 4px 15px rgba(0,0,0,0.4)' }}
            >
              HOLD ON!
            </motion.p>
            <p className="text-lg text-blue-200">
              {player === 'player' ? 'Play again!' : 'AI plays again!'}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface PickCardsAnnouncementProps {
  count: number;
  player: Player;
}

export function PickCardsAnnouncement({ count, player }: PickCardsAnnouncementProps) {
  const isPickThree = count >= 3;
  
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid={`announcement-pick-${count}`}
    >
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        className="relative flex flex-col items-center gap-4"
        initial={{ scale: 0, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0, y: -100 }}
        transition={{ type: 'spring', damping: 15 }}
      >
        <motion.div
          className="text-8xl font-black"
          style={{
            color: isPickThree ? '#F97316' : '#EF4444',
            textShadow: `0 0 60px ${isPickThree ? 'rgba(249, 115, 22, 0.8)' : 'rgba(239, 68, 68, 0.8)'}`,
          }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.3, repeat: 3 }}
        >
          +{count}
        </motion.div>
        
        <motion.div className="flex gap-3">
          {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
            <motion.div
              key={i}
              className="w-12 h-16 rounded-lg"
              style={{
                background: 'linear-gradient(135deg, #065F46, #059669)',
                border: '2px solid #34D399',
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              }}
              initial={{ y: -200, opacity: 0, rotate: -30 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ delay: i * 0.1, type: 'spring', damping: 12 }}
            />
          ))}
        </motion.div>
        
        <p className="text-lg text-white/80 font-medium">
          {player === 'player' ? 'You draw' : 'AI draws'} {count} cards!
        </p>
      </motion.div>
    </motion.div>
  );
}

interface SuspensionAnnouncementProps {
  player: Player;
}

export function SuspensionAnnouncement({ player }: SuspensionAnnouncementProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="announcement-suspension"
    >
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        className="relative px-12 py-6 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, #A855F7 0%, #9333EA 50%, #7C3AED 100%)',
          boxShadow: '0 0 80px rgba(168, 85, 247, 0.7)',
        }}
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ type: 'spring', damping: 15 }}
      >
        <motion.div className="flex items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            <SkipForward className="h-12 w-12 text-white" />
          </motion.div>
          <div>
            <motion.p 
              className="text-4xl font-black text-white"
              style={{ textShadow: '0 4px 15px rgba(0,0,0,0.4)' }}
            >
              SUSPENDED!
            </motion.p>
            <p className="text-lg text-purple-200">
              {player === 'player' ? 'Your turn is skipped!' : 'AI\'s turn is skipped!'}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface GeneralMarketAnnouncementProps {
  player: Player;
}

export function GeneralMarketAnnouncement({ player }: GeneralMarketAnnouncementProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="announcement-general-market"
    >
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        className="relative flex flex-col items-center gap-6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        transition={{ type: 'spring', damping: 12 }}
      >
        <motion.div
          className="flex items-center gap-4 px-10 py-5 rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, #10B981 0%, #059669 50%, #047857 100%)',
            boxShadow: '0 0 80px rgba(16, 185, 129, 0.7)',
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: 2 }}
          >
            <Users className="h-12 w-12 text-white" />
          </motion.div>
          <div>
            <motion.p 
              className="text-4xl font-black text-white"
              style={{ textShadow: '0 4px 15px rgba(0,0,0,0.4)' }}
            >
              GENERAL MARKET!
            </motion.p>
            <p className="text-lg text-emerald-200">
              Everyone draws a card!
            </p>
          </div>
        </motion.div>
        
        <motion.div className="flex gap-4">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-10 h-14 rounded-lg"
              style={{
                background: 'linear-gradient(135deg, #065F46, #059669)',
                border: '2px solid #34D399',
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              }}
              initial={{ y: 0, rotate: 0 }}
              animate={{ 
                y: [0, -80, 150],
                x: [(i - 1.5) * 30, (i - 1.5) * 60],
                rotate: [0, 180, 360],
                opacity: [1, 1, 0],
              }}
              transition={{ 
                duration: 1, 
                delay: i * 0.15,
                ease: 'easeOut',
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface ConfettiParticleProps {
  delay: number;
  x: number;
}

export function ConfettiParticle({ delay, x }: ConfettiParticleProps) {
  const colors = ['#EF4444', '#3B82F6', '#22C55E', '#EAB308', '#A855F7', '#F97316', '#EC4899'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = Math.random() * 6 + 4;
  const rotation = Math.random() * 360;
  
  return (
    <motion.div
      className="absolute rounded-sm"
      style={{ 
        backgroundColor: color, 
        left: `${x}%`,
        width: size,
        height: size,
        rotate: `${rotation}deg`,
      }}
      initial={{ y: 0, opacity: 1, scale: 1 }}
      animate={{ 
        y: [0, -100, 300], 
        opacity: [1, 1, 0],
        rotate: [rotation, rotation + 360, rotation + 720],
        scale: [1, 1.2, 0.5],
        x: [0, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 200]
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
      className="flex items-center gap-2 px-3 py-1.5 rounded-full"
      style={{
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(236, 72, 153, 0.2))',
        border: '1px solid rgba(249, 115, 22, 0.4)',
      }}
      data-testid="indicator-ai-thinking"
    >
      <span className="text-sm text-orange-300 font-medium">Thinking</span>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-orange-400"
            animate={{ 
              y: [0, -4, 0],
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
      </div>
    </motion.div>
  );
}

interface PenaltyStackDisplayProps {
  count: number;
}

export function PenaltyStackDisplay({ count }: PenaltyStackDisplayProps) {
  if (count <= 0) return null;
  
  return (
    <motion.div
      className="flex items-center gap-2 px-4 py-2 rounded-full"
      style={{
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(220, 38, 38, 0.4))',
        border: '2px solid #EF4444',
        boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      data-testid="penalty-stack"
    >
      <AlertTriangle className="h-5 w-5 text-red-400" />
      <motion.span 
        className="text-xl font-black text-red-400"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        +{count}
      </motion.span>
      <span className="text-sm text-red-300">pending</span>
    </motion.div>
  );
}
