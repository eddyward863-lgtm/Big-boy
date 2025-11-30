import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CONFETTI_COLORS } from '../constants';

interface ConfettiParticleProps {
  delay: number;
  x: number;
}

export const ConfettiParticle = ({ delay, x }: ConfettiParticleProps) => {
  const color = useMemo(() => CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)], []);
  const xOffset = useMemo(() => (Math.random() - 0.5) * 150, []);
  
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
        x: [0, xOffset * 0.6, xOffset]
      }}
      transition={{ 
        duration: 2, 
        delay,
        ease: 'easeOut'
      }}
    />
  );
};

interface ConfettiProps {
  show: boolean;
  particleCount?: number;
}

export const Confetti = ({ show, particleCount = 50 }: ConfettiProps) => {
  if (!show) return null;
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: particleCount }).map((_, i) => (
        <ConfettiParticle 
          key={i} 
          delay={i * 0.05} 
          x={Math.random() * 100} 
        />
      ))}
    </div>
  );
};
