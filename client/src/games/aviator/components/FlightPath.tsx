import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { FlightPathPoint } from '../types';

interface FlightPathProps {
  path: FlightPathPoint[];
  autoCashoutEnabled: boolean;
  autoCashoutValue: number;
  isNearAutoCashout: boolean;
}

export function FlightPath({ 
  path, 
  autoCashoutEnabled, 
  autoCashoutValue, 
  isNearAutoCashout 
}: FlightPathProps) {
  return (
    <svg className="absolute inset-0 w-full h-full">
      <defs>
        <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(34, 197, 94, 0.3)" />
          <stop offset="100%" stopColor="rgba(34, 197, 94, 0.8)" />
        </linearGradient>
        <linearGradient id="targetGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(251, 191, 36, 0.3)" />
          <stop offset="100%" stopColor="rgba(251, 191, 36, 0.8)" />
        </linearGradient>
      </defs>
      
      {autoCashoutEnabled && !isNaN(autoCashoutValue) && (
        <motion.line
          x1="0"
          y1={`${100 - Math.min(100, (autoCashoutValue - 1) * 20)}%`}
          x2="100%"
          y2={`${100 - Math.min(100, (autoCashoutValue - 1) * 20)}%`}
          stroke="url(#targetGradient)"
          strokeWidth="2"
          strokeDasharray="5,5"
          animate={isNearAutoCashout ? { opacity: [0.5, 1, 0.5] } : { opacity: 0.5 }}
          transition={{ duration: 0.3, repeat: isNearAutoCashout ? Infinity : 0 }}
        />
      )}
      
      <motion.path
        d={path.length > 1 
          ? `M ${path.map(p => `${p.x}% ${100 - p.y}%`).join(" L ")}` 
          : "M 0% 100%"
        }
        fill="none"
        stroke="url(#pathGradient)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface StarBackgroundProps {
  speed: number;
}

export function StarBackground({ speed }: StarBackgroundProps) {
  const stars = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.3
    })),
  []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            opacity: star.opacity
          }}
          animate={{
            x: [-50 * speed],
            opacity: [star.opacity, star.opacity * 0.5, star.opacity]
          }}
          transition={{
            duration: 3 / Math.max(speed, 0.5),
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
}

interface CloudBackgroundProps {
  speed: number;
}

export function CloudBackground({ speed }: CloudBackgroundProps) {
  const clouds = useMemo(() => 
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: 20 + Math.random() * 80,
      y: 10 + Math.random() * 80,
      size: 30 + Math.random() * 40,
      opacity: 0.1 + Math.random() * 0.1
    })),
  []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {clouds.map((cloud) => (
        <motion.div
          key={cloud.id}
          className="absolute rounded-full bg-white/10"
          style={{
            left: `${cloud.x}%`,
            top: `${cloud.y}%`,
            width: cloud.size,
            height: cloud.size * 0.6,
            filter: 'blur(10px)'
          }}
          animate={{
            x: [-100 * speed]
          }}
          transition={{
            duration: 5 / Math.max(speed, 0.3),
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
}

interface NearMissWarningOverlayProps {
  show: boolean;
}

export function NearMissWarningOverlay({ show }: NearMissWarningOverlayProps) {
  if (!show) return null;
  
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.3, 0] }}
      transition={{ duration: 0.5, repeat: Infinity }}
      style={{
        background: 'radial-gradient(circle, transparent 30%, rgba(251, 191, 36, 0.3) 100%)'
      }}
    />
  );
}
