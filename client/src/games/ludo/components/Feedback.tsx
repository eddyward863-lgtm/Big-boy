import { motion, AnimatePresence } from 'framer-motion';
import { Brain } from 'lucide-react';
import { CONFETTI_COLORS, EXPLOSION_COLORS, BOARD_SIZE } from '../constants';

interface ConfettiParticleProps {
  delay: number;
  x: number;
}

export function ConfettiParticle({ delay, x }: ConfettiParticleProps) {
  const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-sm"
      style={{ backgroundColor: color, left: `${x}%` }}
      initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{ 
        y: [0, -100, 200], 
        opacity: [1, 1, 0],
        rotate: [0, 180, 360],
        scale: [1, 1.2, 0.5],
        x: [0, (Math.random() - 0.5) * 100, (Math.random() - 0.5) * 150]
      }}
      transition={{ 
        duration: 2, 
        delay,
        ease: 'easeOut'
      }}
    />
  );
}

interface ConfettiOverlayProps {
  show: boolean;
}

export function ConfettiOverlay({ show }: ConfettiOverlayProps) {
  return (
    <AnimatePresence>
      {show && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <ConfettiParticle 
              key={i} 
              delay={i * 0.05} 
              x={5 + (i * 3) % 90}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

interface ExplosionParticlesProps {
  x: number;
  y: number;
}

export function ExplosionParticles({ x, y }: ExplosionParticlesProps) {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i * 30) * (Math.PI / 180),
    distance: 30 + Math.random() * 20,
    color: EXPLOSION_COLORS[i % 4]
  }));

  return (
    <div className="absolute pointer-events-none" style={{ left: `${x}%`, top: `${y}%` }}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2 rounded-full"
          style={{ backgroundColor: p.color }}
          initial={{ scale: 0, x: 0, y: 0 }}
          animate={{ 
            scale: [0, 1.5, 0],
            x: Math.cos(p.angle) * p.distance,
            y: Math.sin(p.angle) * p.distance,
            opacity: [1, 1, 0]
          }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="absolute w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
        style={{ left: -12, top: -12 }}
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: [0, 2, 0], opacity: [1, 0.5, 0] }}
        transition={{ duration: 0.4 }}
      />
    </div>
  );
}

interface AIThinkingIndicatorProps {
  isThinking: boolean;
}

export function AIThinkingIndicator({ isThinking }: AIThinkingIndicatorProps) {
  if (!isThinking) return null;
  
  return (
    <motion.div 
      className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <Brain className="h-4 w-4 text-blue-400" />
      </motion.div>
      <span className="text-xs font-medium text-blue-400">AI thinking</span>
      <div className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1 h-1 bg-blue-400 rounded-full"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ 
              duration: 0.8, 
              repeat: Infinity, 
              delay: i * 0.2,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

interface CaptureAnimationProps {
  position: { x: number; y: number } | null;
}

export function CaptureAnimation({ position }: CaptureAnimationProps) {
  return (
    <AnimatePresence>
      {position && (
        <motion.div
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 3, opacity: 0 }}
          exit={{ opacity: 0 }}
          className="absolute w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
          style={{
            left: `${(position.x / BOARD_SIZE) * 100}%`,
            top: `${(position.y / BOARD_SIZE) * 100}%`,
          }}
        />
      )}
    </AnimatePresence>
  );
}

interface ExplosionOverlayProps {
  position: { x: number; y: number } | null;
}

export function ExplosionOverlay({ position }: ExplosionOverlayProps) {
  return (
    <AnimatePresence>
      {position && (
        <ExplosionParticles x={position.x} y={position.y} />
      )}
    </AnimatePresence>
  );
}
