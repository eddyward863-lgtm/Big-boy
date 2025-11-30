import { useEffect, useRef, useCallback } from 'react';

export type ParticleType = 'confetti' | 'sparkles' | 'coins' | 'fire' | 'snow';

export interface ParticlesProps {
  type: ParticleType;
  active: boolean;
  intensity?: number;
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  alpha: number;
  alphaDecay: number;
  life: number;
  maxLife: number;
  width?: number;
  height?: number;
  phase?: number;
}

const CONFETTI_COLORS = [
  '#FFD700', '#9333EA', '#22C55E', '#EF4444', '#3B82F6',
  '#F97316', '#EC4899', '#14B8A6', '#8B5CF6', '#FBBF24',
];

const SPARKLE_COLORS = [
  '#FFD700', '#FFF8DC', '#FFFACD', '#F5DEB3', '#FFE4B5',
];

const FIRE_COLORS = [
  '#FF4500', '#FF6347', '#FF8C00', '#FFD700', '#FFA500',
];

function createConfettiParticle(canvasWidth: number): Particle {
  return {
    x: Math.random() * canvasWidth,
    y: -20,
    vx: (Math.random() - 0.5) * 4,
    vy: Math.random() * 3 + 2,
    size: Math.random() * 8 + 4,
    width: Math.random() * 10 + 5,
    height: Math.random() * 6 + 3,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    alpha: 1,
    alphaDecay: 0,
    life: 0,
    maxLife: 300,
  };
}

function createSparkleParticle(canvasWidth: number, canvasHeight: number): Particle {
  return {
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    size: Math.random() * 4 + 2,
    rotation: 0,
    rotationSpeed: 0,
    color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
    alpha: 1,
    alphaDecay: 0.02,
    life: 0,
    maxLife: 60,
    phase: Math.random() * Math.PI * 2,
  };
}

function createCoinParticle(canvasWidth: number): Particle {
  return {
    x: Math.random() * canvasWidth,
    y: -30,
    vx: (Math.random() - 0.5) * 2,
    vy: Math.random() * 2 + 1,
    size: Math.random() * 15 + 10,
    rotation: 0,
    rotationSpeed: (Math.random() - 0.5) * 8,
    color: '#FFD700',
    alpha: 1,
    alphaDecay: 0,
    life: 0,
    maxLife: 400,
    phase: Math.random() * Math.PI * 2,
  };
}

function createFireParticle(canvasWidth: number, canvasHeight: number): Particle {
  return {
    x: canvasWidth / 2 + (Math.random() - 0.5) * 100,
    y: canvasHeight,
    vx: (Math.random() - 0.5) * 2,
    vy: -(Math.random() * 4 + 2),
    size: Math.random() * 20 + 10,
    rotation: 0,
    rotationSpeed: 0,
    color: FIRE_COLORS[Math.floor(Math.random() * FIRE_COLORS.length)],
    alpha: 1,
    alphaDecay: 0.015,
    life: 0,
    maxLife: 80,
  };
}

function createSnowParticle(canvasWidth: number): Particle {
  return {
    x: Math.random() * canvasWidth,
    y: -10,
    vx: (Math.random() - 0.5) * 0.5,
    vy: Math.random() * 1.5 + 0.5,
    size: Math.random() * 4 + 2,
    rotation: 0,
    rotationSpeed: 0,
    color: '#FFFFFF',
    alpha: Math.random() * 0.5 + 0.5,
    alphaDecay: 0,
    life: 0,
    maxLife: 500,
    phase: Math.random() * Math.PI * 2,
  };
}

function drawConfetti(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate((p.rotation * Math.PI) / 180);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;
  ctx.fillRect(-p.width! / 2, -p.height! / 2, p.width!, p.height!);
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.alpha;

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
  gradient.addColorStop(0, p.color);
  gradient.addColorStop(0.5, p.color + '80');
  gradient.addColorStop(1, 'transparent');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, p.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = p.color;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + p.phase!;
    const innerR = p.size * 0.3;
    const outerR = p.size * 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);

  const scaleX = Math.cos(p.rotation * 0.1 + p.phase!);
  ctx.scale(Math.abs(scaleX) * 0.6 + 0.4, 1);

  ctx.globalAlpha = p.alpha;

  const gradient = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
  gradient.addColorStop(0, '#FFD700');
  gradient.addColorStop(0.3, '#FFF8DC');
  gradient.addColorStop(0.5, '#FFD700');
  gradient.addColorStop(0.7, '#B8860B');
  gradient.addColorStop(1, '#FFD700');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#B8860B';
  ctx.font = `bold ${p.size * 0.4}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, 0);

  ctx.restore();
}

function drawFire(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.alpha;

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
  gradient.addColorStop(0, '#FFFF00');
  gradient.addColorStop(0.3, p.color);
  gradient.addColorStop(1, 'transparent');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, p.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSnow(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.alpha;

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
  gradient.addColorStop(0, '#FFFFFF');
  gradient.addColorStop(0.5, '#E0E0E0');
  gradient.addColorStop(1, 'transparent');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, p.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function Particles({
  type,
  active,
  intensity = 50,
  onComplete,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const completedRef = useRef(false);

  const createParticle = useCallback(
    (canvasWidth: number, canvasHeight: number): Particle => {
      switch (type) {
        case 'confetti':
          return createConfettiParticle(canvasWidth);
        case 'sparkles':
          return createSparkleParticle(canvasWidth, canvasHeight);
        case 'coins':
          return createCoinParticle(canvasWidth);
        case 'fire':
          return createFireParticle(canvasWidth, canvasHeight);
        case 'snow':
          return createSnowParticle(canvasWidth);
        default:
          return createConfettiParticle(canvasWidth);
      }
    },
    [type]
  );

  const drawParticle = useCallback(
    (ctx: CanvasRenderingContext2D, p: Particle) => {
      switch (type) {
        case 'confetti':
          drawConfetti(ctx, p);
          break;
        case 'sparkles':
          drawSparkle(ctx, p);
          break;
        case 'coins':
          drawCoin(ctx, p);
          break;
        case 'fire':
          drawFire(ctx, p);
          break;
        case 'snow':
          drawSnow(ctx, p);
          break;
      }
    },
    [type]
  );

  const updateParticle = useCallback(
    (p: Particle, canvasHeight: number): boolean => {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;

      if (type === 'confetti' || type === 'coins') {
        p.vy += 0.1;
        p.vx *= 0.99;
      }

      if (type === 'snow') {
        p.x += Math.sin(p.life * 0.02 + p.phase!) * 0.5;
      }

      if (type === 'sparkles' || type === 'fire') {
        p.alpha = Math.max(0, p.alpha - p.alphaDecay);
      }

      if (type === 'sparkles') {
        p.size *= 0.98;
        p.phase! += 0.1;
      }

      const isAlive =
        p.life < p.maxLife &&
        p.alpha > 0 &&
        p.y < canvasHeight + 50 &&
        p.x > -50 &&
        p.x < (canvasRef.current?.width || 1000) + 50;

      return isAlive;
    },
    [type]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!active) {
      completedRef.current = false;
      particlesRef.current = [];
      cancelAnimationFrame(animationRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const canvasWidth = rect.width;
    const canvasHeight = rect.height;

    const spawnRate = type === 'fire' ? 2 : type === 'sparkles' ? 3 : 5;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      spawnTimerRef.current++;
      if (spawnTimerRef.current >= spawnRate && particlesRef.current.length < intensity) {
        particlesRef.current.push(createParticle(canvasWidth, canvasHeight));
        spawnTimerRef.current = 0;
      }

      particlesRef.current = particlesRef.current.filter((p) => {
        const alive = updateParticle(p, canvasHeight);
        if (alive) {
          drawParticle(ctx, p);
        }
        return alive;
      });

      if (particlesRef.current.length === 0 && !completedRef.current && onComplete) {
        completedRef.current = true;
        onComplete();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [active, type, intensity, createParticle, drawParticle, updateParticle, onComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 100 }}
      data-testid={`particles-${type}`}
    />
  );
}
