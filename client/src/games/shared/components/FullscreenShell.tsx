import { ReactNode, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export interface FullscreenShellProps {
  orientation?: 'portrait' | 'landscape';
  children: ReactNode;
  showParticles?: boolean;
  particleSlot?: ReactNode;
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

function generateParticles(count: number): FloatingParticle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    opacity: Math.random() * 0.5 + 0.2,
    duration: Math.random() * 10 + 15,
    delay: Math.random() * 5,
  }));
}

function DefaultParticles() {
  const particles = useRef(generateParticles(30)).current;

  return (
    <div 
      className="absolute inset-0 overflow-hidden pointer-events-none"
      data-testid="particles-layer"
    >
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
            background: `radial-gradient(circle, rgba(255, 215, 0, ${particle.opacity}) 0%, rgba(147, 51, 234, ${particle.opacity * 0.5}) 100%)`,
            boxShadow: `0 0 ${particle.size * 2}px rgba(255, 215, 0, ${particle.opacity * 0.5})`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.random() * 20 - 10, 0],
            opacity: [particle.opacity, particle.opacity * 1.5, particle.opacity],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export function FullscreenShell({
  orientation = 'portrait',
  children,
  showParticles = false,
  particleSlot,
}: FullscreenShellProps) {
  useEffect(() => {
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVh();
    window.addEventListener('resize', setVh);
    window.addEventListener('orientationchange', setVh);

    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      );
    }

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';

    return () => {
      window.removeEventListener('resize', setVh);
      window.removeEventListener('orientationchange', setVh);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
      if (viewport) {
        viewport.setAttribute(
          'content',
          'width=device-width, initial-scale=1.0'
        );
      }
    };
  }, []);

  const isLandscape = orientation === 'landscape';

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{
        width: '100vw',
        height: 'calc(var(--vh, 1vh) * 100)',
        minHeight: '100dvh',
        touchAction: 'manipulation',
      }}
      data-testid="fullscreen-shell"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg, 
              rgba(88, 28, 135, 1) 0%, 
              rgba(126, 34, 206, 1) 25%, 
              rgba(147, 51, 234, 1) 50%, 
              rgba(180, 83, 9, 0.8) 75%,
              rgba(217, 119, 6, 0.9) 100%
            )
          `,
        }}
        data-testid="gradient-background"
      />

      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255, 215, 0, 0.4) 0%, transparent 40%),
            radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.6) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 60%)
          `,
        }}
        data-testid="glow-overlay"
      />

      {showParticles && (particleSlot || <DefaultParticles />)}

      <div
        className={`relative z-10 h-full w-full flex ${
          isLandscape ? 'flex-row' : 'flex-col'
        }`}
        style={{
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
        }}
        data-testid="safe-content-area"
      >
        {children}
      </div>

      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(255, 255, 255, 0.03) 2px,
              rgba(255, 255, 255, 0.03) 4px
            )
          `,
        }}
        data-testid="texture-overlay"
      />
    </div>
  );
}
