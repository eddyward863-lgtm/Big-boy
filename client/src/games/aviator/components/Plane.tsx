import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plane as PlaneIcon } from 'lucide-react';
import type { FlightPathPoint, ExhaustParticle } from '../types';

interface PlaneProps {
  flightPath: FlightPathPoint[];
  isFlying: boolean;
}

interface ExhaustParticleProps {
  delay: number;
  x: number;
  y: number;
}

export function ExhaustParticleComponent({ delay, x, y }: ExhaustParticleProps) {
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full"
      style={{ 
        background: 'radial-gradient(circle, #fbbf24 0%, #f97316 50%, transparent 100%)',
        left: x,
        top: y,
        filter: 'blur(1px)'
      }}
      initial={{ scale: 1, opacity: 0.8 }}
      animate={{ 
        scale: [1, 2, 0],
        opacity: [0.8, 0.4, 0],
        x: [-20 - Math.random() * 30],
        y: [10 + Math.random() * 20]
      }}
      transition={{ 
        duration: 0.5,
        delay,
        ease: "easeOut"
      }}
    />
  );
}

export function Plane({ flightPath, isFlying }: PlaneProps) {
  const lastPoint = flightPath[flightPath.length - 1] || { x: 0, y: 0 };
  
  if (!isFlying) return null;
  
  return (
    <motion.div
      className="absolute"
      style={{
        left: `${Math.min(85, lastPoint.x)}%`,
        bottom: `${Math.min(85, lastPoint.y)}%`,
      }}
      animate={{
        y: [-2, 2, -2],
      }}
      transition={{
        duration: 0.5,
        repeat: Infinity,
      }}
    >
      <div className="relative">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <PlaneIcon className="h-10 w-10 text-white drop-shadow-lg -rotate-45" />
        </motion.div>
        <motion.div
          className="absolute -bottom-2 -left-4 w-12 h-6"
          animate={{ opacity: [1, 0.5, 1], scaleX: [1, 1.5, 1] }}
          transition={{ duration: 0.15, repeat: Infinity }}
        >
          <div className="w-full h-full bg-gradient-to-l from-orange-500 via-yellow-400 to-transparent rounded-full blur-sm" />
        </motion.div>
        <motion.div
          className="absolute -bottom-1 -left-2 w-6 h-3"
          animate={{ opacity: [0.8, 0.4, 0.8] }}
          transition={{ duration: 0.1, repeat: Infinity }}
        >
          <div className="w-full h-full bg-gradient-to-l from-red-500 via-orange-400 to-transparent rounded-full blur-[2px]" />
        </motion.div>
      </div>
    </motion.div>
  );
}

interface ExhaustParticlesProps {
  particles: ExhaustParticle[];
}

export function ExhaustParticles({ particles }: ExhaustParticlesProps) {
  return (
    <>
      {particles.map((particle) => (
        <ExhaustParticleComponent 
          key={particle.id} 
          delay={0} 
          x={particle.x} 
          y={particle.y}
        />
      ))}
    </>
  );
}

interface ExplosionParticleProps {
  angle: number;
  color: string;
}

function ExplosionParticle({ angle, color }: ExplosionParticleProps) {
  const distance = 50 + Math.random() * 50;
  return (
    <motion.div
      className="absolute w-3 h-3 rounded-full"
      style={{ 
        backgroundColor: color,
        left: '50%',
        top: '50%',
        marginLeft: -6,
        marginTop: -6
      }}
      initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
      animate={{ 
        scale: [0, 1.5, 0.5],
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        opacity: [1, 1, 0]
      }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    />
  );
}

export function ExplosionEffect() {
  const particles = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#fbbf24', '#ffffff'];
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      angle: (i / 20) * Math.PI * 2,
      color: colors[i % colors.length]
    }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
      {particles.map((p) => (
        <ExplosionParticle key={p.id} angle={p.angle} color={p.color} />
      ))}
      <motion.div
        className="absolute w-24 h-24 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(251,191,36,0.6) 30%, rgba(239,68,68,0.3) 60%, transparent 100%)'
        }}
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: [0, 3, 4], opacity: [1, 0.5, 0] }}
        transition={{ duration: 0.5 }}
      />
    </div>
  );
}
