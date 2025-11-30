import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  RotateCcw, 
  Trophy, 
  Play,
  History,
  Sparkles,
  Crown,
  Star,
  Zap,
  Target,
  ChevronDown,
  Volume2,
  VolumeX,
  TrendingUp,
  Award,
  Flame,
  LogOut
} from "lucide-react";
import { hapticFeedback, hapticSuccess, hapticError } from "@/lib/haptics";

interface SpinWheelGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

type GamePhase = "ready" | "countdown" | "spinning" | "slowdown" | "result";
type SoundType = 'spinStart' | 'tick' | 'tickSlow' | 'nearMiss' | 'heartbeat' | 'suspense' | 
                  'smallWin' | 'mediumWin' | 'bigWin' | 'jackpot' | 'countdownBeep' | 'countdownGo';

interface WheelSegment {
  multiplier: number;
  label: string;
  color: string;
  textColor: string;
  probability: number;
}

interface SpinHistoryItem {
  id: number;
  multiplier: number;
  timestamp: number;
  winAmount: number;
}

interface GameStats {
  totalSpins: number;
  totalWinnings: number;
  bestMultiplier: number;
  bestWin: number;
}

const WHEEL_SEGMENTS: WheelSegment[] = [
  { multiplier: 1, label: "1x", color: "#4B5563", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 2, label: "2x", color: "#3B82F6", textColor: "#FFFFFF", probability: 0.30 },
  { multiplier: 1, label: "1x", color: "#6B7280", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 5, label: "5x", color: "#10B981", textColor: "#FFFFFF", probability: 0.15 },
  { multiplier: 1, label: "1x", color: "#4B5563", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 2, label: "2x", color: "#6366F1", textColor: "#FFFFFF", probability: 0.30 },
  { multiplier: 1, label: "1x", color: "#6B7280", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 10, label: "10x", color: "#F59E0B", textColor: "#000000", probability: 0.05 },
  { multiplier: 1, label: "1x", color: "#4B5563", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 2, label: "2x", color: "#3B82F6", textColor: "#FFFFFF", probability: 0.30 },
  { multiplier: 1, label: "1x", color: "#6B7280", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 50, label: "50x", color: "#EF4444", textColor: "#FFFFFF", probability: 0.008 },
  { multiplier: 1, label: "1x", color: "#4B5563", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 2, label: "2x", color: "#6366F1", textColor: "#FFFFFF", probability: 0.30 },
  { multiplier: 1, label: "1x", color: "#6B7280", textColor: "#FFFFFF", probability: 0.35 },
  { multiplier: 100, label: "Jackpot", color: "#8B5CF6", textColor: "#FFFFFF", probability: 0.002 },
];

const WEIGHTED_OUTCOMES: { segmentIndex: number; weight: number }[] = [
  { segmentIndex: 0, weight: 18 },
  { segmentIndex: 1, weight: 10 },
  { segmentIndex: 2, weight: 18 },
  { segmentIndex: 3, weight: 5 },
  { segmentIndex: 4, weight: 18 },
  { segmentIndex: 5, weight: 10 },
  { segmentIndex: 6, weight: 18 },
  { segmentIndex: 7, weight: 1.5 },
  { segmentIndex: 8, weight: 18 },
  { segmentIndex: 9, weight: 10 },
  { segmentIndex: 10, weight: 18 },
  { segmentIndex: 11, weight: 0.35 },
  { segmentIndex: 12, weight: 18 },
  { segmentIndex: 13, weight: 10 },
  { segmentIndex: 14, weight: 18 },
  { segmentIndex: 15, weight: 0.15 },
];

const TOTAL_WEIGHT = WEIGHTED_OUTCOMES.reduce((sum, o) => sum + o.weight, 0);

const generateSecureOutcome = (): number => {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  const randomValue = (array[0] / 0x100000000) * TOTAL_WEIGHT;
  
  let cumulativeWeight = 0;
  for (const outcome of WEIGHTED_OUTCOMES) {
    cumulativeWeight += outcome.weight;
    if (randomValue <= cumulativeWeight) {
      return outcome.segmentIndex;
    }
  }
  
  return 0;
};

const useGameAudio = () => {
  const audioContext = useRef<AudioContext | null>(null);
  const isMuted = useRef(false);
  const activeOscillators = useRef<OscillatorNode[]>([]);
  const tickInterval = useRef<NodeJS.Timeout | null>(null);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    if (audioContext.current.state === 'suspended') {
      audioContext.current.resume();
    }
    return audioContext.current;
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    isMuted.current = muted;
  }, []);

  const stopAllSounds = useCallback(() => {
    activeOscillators.current.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    activeOscillators.current = [];
    if (tickInterval.current) {
      clearInterval(tickInterval.current);
      tickInterval.current = null;
    }
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (isMuted.current) return;
    
    try {
      const ctx = initAudio();
      if (!ctx || ctx.state === 'closed') return;
      
      const now = ctx.currentTime;

      switch (type) {
        case 'spinStart': {
          const bufferSize = ctx.sampleRate * 0.8;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const freq = 200 + progress * 800;
            data[i] = Math.sin(progress * freq * Math.PI * 2) * (1 - progress) * 0.4;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.5, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
          noise.connect(gain).connect(ctx.destination);
          noise.start(now);
          break;
        }

        case 'tick': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1200, now);
          osc.frequency.exponentialRampToValueAtTime(800, now + 0.03);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.03);
          break;
        }

        case 'tickSlow': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }

        case 'nearMiss': {
          [0, 0.15, 0.3].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150 + i * 50, now + delay);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.2);
          });
          break;
        }

        case 'heartbeat': {
          [0, 0.15].forEach((delay) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(60, now + delay);
            gain.gain.setValueAtTime(0.4, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.15);
          });
          break;
        }

        case 'suspense': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(100, now);
          osc.frequency.linearRampToValueAtTime(200, now + 2);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.linearRampToValueAtTime(0.3, now + 1.5);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 2);
          activeOscillators.current.push(osc);
          break;
        }

        case 'smallWin': {
          [523.25, 659.25, 783.99].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.1);
            gain.gain.setValueAtTime(0.2, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.2);
          });
          break;
        }

        case 'mediumWin': {
          const melody = [523.25, 659.25, 783.99, 1046.50];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.25, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.25);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.25);
          });
          break;
        }

        case 'bigWin': {
          const fanfare = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50, 1318.51];
          fanfare.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + i * 0.15);
            gain.gain.setValueAtTime(0.15, now + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.25);
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, now + i * 0.15);
            osc.connect(filter).connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 0.25);
          });
          break;
        }

        case 'jackpot': {
          const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
          notes.forEach((freq, i) => {
            [0, 0.05].forEach((offset, j) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = j === 0 ? 'sawtooth' : 'square';
              osc.frequency.setValueAtTime(freq * (j === 0 ? 1 : 2), now + i * 0.12 + offset);
              gain.gain.setValueAtTime(j === 0 ? 0.2 : 0.1, now + i * 0.12 + offset);
              gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + offset + 0.3);
              const filter = ctx.createBiquadFilter();
              filter.type = 'lowpass';
              filter.frequency.setValueAtTime(3000, now + i * 0.12 + offset);
              osc.connect(filter).connect(gain).connect(ctx.destination);
              osc.start(now + i * 0.12 + offset);
              osc.stop(now + i * 0.12 + offset + 0.3);
            });
          });
          for (let i = 0; i < 10; i++) {
            const bufferSize = ctx.sampleRate * 0.05;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let j = 0; j < bufferSize; j++) {
              data[j] = (Math.random() * 2 - 1) * Math.sin(j / bufferSize * Math.PI) * 0.1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.2, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.05);
            noise.connect(gain).connect(ctx.destination);
            noise.start(now + i * 0.1);
          }
          break;
        }

        case 'countdownBeep': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        }

        case 'countdownGo': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
          gain.gain.setValueAtTime(0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2000, now);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
          break;
        }
      }
    } catch (e) {
      console.error('Audio error:', e);
    }
  }, [initAudio]);

  const startTickingSound = useCallback((onTick: () => void, getSpeed: () => number) => {
    if (tickInterval.current) {
      clearInterval(tickInterval.current);
    }
    
    const tick = () => {
      const speed = getSpeed();
      if (speed < 0.1) {
        if (tickInterval.current) {
          clearInterval(tickInterval.current);
          tickInterval.current = null;
        }
        return;
      }
      
      if (!isMuted.current) {
        if (speed > 0.5) {
          playSound('tick');
        } else {
          playSound('tickSlow');
        }
      }
      onTick();
      
      const interval = Math.max(50, 300 / speed);
      if (tickInterval.current) {
        clearInterval(tickInterval.current);
      }
      tickInterval.current = setTimeout(tick, interval);
    };
    
    tick();
  }, [playSound]);

  useEffect(() => {
    return () => {
      stopAllSounds();
    };
  }, [stopAllSounds]);

  return { playSound, initAudio, setMuted, stopAllSounds, startTickingSound, isMuted: () => isMuted.current };
};

const getMultiplierColor = (multiplier: number): string => {
  if (multiplier === 1) return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
  if (multiplier === 2) return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
  if (multiplier === 5) return "bg-green-500/20 text-green-600 dark:text-green-400";
  if (multiplier === 10) return "bg-amber-500/20 text-amber-600 dark:text-amber-400";
  if (multiplier === 50) return "bg-red-500/20 text-red-600 dark:text-red-400";
  return "bg-purple-500/20 text-purple-600 dark:text-purple-400";
};

const formatMultiplier = (value: number): string => {
  if (value === 100) return "Jackpot!";
  return value + "x";
};

const ConfettiParticle = ({ delay, x, color }: { delay: number; x: number; color: string }) => (
  <motion.div
    className="absolute w-3 h-3 rounded-sm"
    style={{ backgroundColor: color, left: `${x}%`, top: '50%' }}
    initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
    animate={{ 
      y: [0, -150, 300], 
      x: [0, (Math.random() - 0.5) * 200],
      opacity: [1, 1, 0],
      rotate: [0, 360, 720],
      scale: [1, 1.5, 0.5],
    }}
    transition={{ 
      duration: 3, 
      delay,
      ease: "easeOut"
    }}
  />
);

const JackpotConfetti = () => {
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#FF69B4', '#8B5CF6'];
  const particles = useMemo(() => 
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)]
    })), 
  []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {particles.map(p => (
        <ConfettiParticle key={p.id} x={p.x} delay={p.delay} color={p.color} />
      ))}
    </div>
  );
};

const LEDLight = ({ index, total, isActive, color }: { index: number; total: number; isActive: boolean; color: string }) => {
  const angle = (index / total) * 360 - 90;
  const radius = 155;
  const x = 150 + radius * Math.cos(angle * Math.PI / 180);
  const y = 150 + radius * Math.sin(angle * Math.PI / 180);
  
  return (
    <motion.circle
      cx={x}
      cy={y}
      r="4"
      fill={isActive ? color : "#333"}
      animate={isActive ? {
        opacity: [0.4, 1, 0.4],
        filter: [`drop-shadow(0 0 2px ${color})`, `drop-shadow(0 0 8px ${color})`, `drop-shadow(0 0 2px ${color})`]
      } : {}}
      transition={{ duration: 0.3, repeat: Infinity }}
      style={{ filter: isActive ? `drop-shadow(0 0 5px ${color})` : 'none' }}
    />
  );
};

const SpinWheel = ({ 
  rotation, 
  isSpinning,
  isSlowdown,
  ledPhase,
  showGlow,
  nearBigPrize
}: { 
  rotation: number; 
  isSpinning: boolean;
  isSlowdown: boolean;
  ledPhase: number;
  showGlow: boolean;
  nearBigPrize: boolean;
}) => {
  const segmentCount = WHEEL_SEGMENTS.length;
  const segmentAngle = 360 / segmentCount;
  const radius = 140;
  const centerX = 150;
  const centerY = 150;
  const ledCount = 24;

  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians)
    };
  };

  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, r, endAngle);
    const end = polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return [
      "M", x, y,
      "L", start.x, start.y,
      "A", r, r, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const getLedColor = (index: number) => {
    if (nearBigPrize) return "#EF4444";
    const colors = ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#8B5CF6"];
    return colors[index % colors.length];
  };

  return (
    <div className="relative w-[300px] h-[300px]" data-testid="spin-wheel">
      <motion.div
        className="absolute inset-0"
        style={{ 
          transformOrigin: 'center center',
          perspective: 1000
        }}
        animate={{ 
          rotate: rotation,
          rotateX: isSpinning && !isSlowdown ? [0, 3, 0, -3, 0] : 0,
          rotateY: isSpinning && !isSlowdown ? [0, 2, 0, -2, 0] : 0,
          scale: isSlowdown ? [1, 1.02, 1] : 1
        }}
        transition={isSpinning ? {
          rotate: {
            duration: isSlowdown ? 3 : 5,
            ease: isSlowdown ? [0.1, 0.9, 0.2, 1] : [0.2, 0.8, 0.3, 1],
          },
          rotateX: { duration: 0.5, repeat: Infinity },
          rotateY: { duration: 0.7, repeat: Infinity },
          scale: { duration: 0.5, repeat: Infinity }
        } : { duration: 0 }}
      >
        <svg width="300" height="300" viewBox="0 0 300 300">
          <defs>
            <filter id="wheelShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.3"/>
            </filter>
            <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.1)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
            </radialGradient>
            <filter id="segmentGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            {nearBigPrize && (
              <filter id="pulseGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="8" result="blur"/>
                <feFlood floodColor="#EF4444" floodOpacity="0.5"/>
                <feComposite in2="blur" operator="in"/>
                <feMerge>
                  <feMergeNode/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            )}
          </defs>
          
          <circle cx={centerX} cy={centerY} r={radius + 15} fill="#0F172A" filter="url(#wheelShadow)" />
          <circle 
            cx={centerX} 
            cy={centerY} 
            r={radius + 12} 
            fill="#1E293B"
            stroke={nearBigPrize ? "#EF4444" : "#334155"}
            strokeWidth="3"
          />
          
          {[...Array(ledCount)].map((_, i) => (
            <LEDLight 
              key={i} 
              index={i} 
              total={ledCount} 
              isActive={isSpinning ? (i + ledPhase) % 3 === 0 : i % 2 === 0}
              color={getLedColor(i)}
            />
          ))}
          
          <circle cx={centerX} cy={centerY} r={radius + 5} fill="#374151" />
          
          {WHEEL_SEGMENTS.map((segment, index) => {
            const startAngle = index * segmentAngle;
            const endAngle = (index + 1) * segmentAngle;
            const middleAngle = startAngle + segmentAngle / 2;
            const labelRadius = radius * 0.65;
            const labelPos = polarToCartesian(centerX, centerY, labelRadius, middleAngle);
            const isHighValue = segment.multiplier >= 10;
            
            return (
              <g key={index} filter={showGlow && isHighValue ? "url(#segmentGlow)" : undefined}>
                <path
                  d={describeArc(centerX, centerY, radius, startAngle, endAngle)}
                  fill={segment.color}
                  stroke="#1F2937"
                  strokeWidth="2"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill={segment.textColor}
                  fontSize={segment.multiplier >= 50 ? "10" : "13"}
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${middleAngle}, ${labelPos.x}, ${labelPos.y})`}
                  style={{ textShadow: isHighValue ? '0 0 5px rgba(0,0,0,0.5)' : 'none' }}
                >
                  {segment.label}
                </text>
              </g>
            );
          })}
          
          <circle cx={centerX} cy={centerY} r={radius} fill="url(#wheelGlow)" />
          
          <circle cx={centerX} cy={centerY} r="32" fill="#1F2937" stroke="#4B5563" strokeWidth="3">
            {isSpinning && (
              <animate 
                attributeName="fill" 
                values="#1F2937;#2D3748;#1F2937" 
                dur="0.5s" 
                repeatCount="indefinite"
              />
            )}
          </circle>
          <circle cx={centerX} cy={centerY} r="22" fill="#374151" />
          <text x={centerX} y={centerY + 1} fill="white" fontSize="9" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
            SPIN
          </text>
        </svg>
      </motion.div>
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10" data-testid="wheel-pointer">
        <motion.div
          className="relative"
          animate={isSlowdown ? { 
            x: [-2, 2, -2, 2, 0],
            rotate: [-5, 5, -5, 5, 0]
          } : isSpinning ? {} : { 
            scale: [1, 1.1, 1]
          }}
          transition={isSlowdown ? { 
            duration: 0.1, 
            repeat: 5
          } : { 
            duration: 1, 
            repeat: Infinity 
          }}
        >
          <div className="relative">
            <ChevronDown 
              className="h-12 w-12 text-yellow-500 drop-shadow-lg" 
              strokeWidth={3}
              style={{ filter: 'drop-shadow(0 0 8px rgba(234, 179, 8, 0.6))' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <ChevronDown className="h-12 w-12 text-yellow-300" strokeWidth={3} />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const CountdownOverlay = ({ count }: { count: number }) => (
  <motion.div
    className="absolute inset-0 flex items-center justify-center bg-black/60 z-30 rounded-lg"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <motion.div
      key={count}
      className="text-8xl font-black"
      initial={{ scale: 2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.5, opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{ 
        color: count === 0 ? '#22C55E' : '#FBBF24',
        textShadow: `0 0 40px ${count === 0 ? '#22C55E' : '#FBBF24'}`
      }}
    >
      {count === 0 ? 'GO!' : count}
    </motion.div>
  </motion.div>
);

const WinAnnouncementOverlay = ({ multiplier, amount, isPractice }: { multiplier: number; amount: number; isPractice: boolean }) => {
  const isJackpot = multiplier === 100;
  const isBig = multiplier >= 50;
  const isMedium = multiplier >= 10;

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 10 }}
      >
        <motion.div
          className={`text-6xl sm:text-7xl font-black ${
            isJackpot ? 'text-purple-500' : isBig ? 'text-red-500' : isMedium ? 'text-amber-500' : 'text-green-500'
          }`}
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: isJackpot ? [-5, 5, -5, 5, 0] : 0
          }}
          transition={{ duration: 0.5, repeat: isJackpot ? 3 : 0 }}
          style={{ 
            textShadow: `0 0 30px currentColor`,
            WebkitTextStroke: '2px rgba(255,255,255,0.3)'
          }}
        >
          {formatMultiplier(multiplier)}
        </motion.div>
        {!isPractice && (
          <motion.div
            className="text-2xl sm:text-3xl font-bold text-white mt-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}
          >
            +{amount.toLocaleString()} tokens
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

const StatsPanel = ({ stats }: { stats: GameStats }) => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-muted/30 rounded-md">
    <div className="text-center">
      <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
        <Target className="h-3 w-3" />
        Spins
      </div>
      <div className="text-lg font-bold">{stats.totalSpins}</div>
    </div>
    <div className="text-center">
      <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
        <TrendingUp className="h-3 w-3" />
        Best Multi
      </div>
      <div className="text-lg font-bold">{stats.bestMultiplier}x</div>
    </div>
    <div className="text-center">
      <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
        <Award className="h-3 w-3" />
        Best Win
      </div>
      <div className="text-lg font-bold">{stats.bestWin.toLocaleString()}</div>
    </div>
    <div className="text-center">
      <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
        <Flame className="h-3 w-3" />
        Total Won
      </div>
      <div className="text-lg font-bold">{stats.totalWinnings.toLocaleString()}</div>
    </div>
  </div>
);

export default function SpinWheelGame({ stake, onGameEnd, isPractice, onPlayAgain, onExit }: SpinWheelGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("ready");
  const [rotation, setRotation] = useState(0);
  const [winningSegmentIndex, setWinningSegmentIndex] = useState<number | null>(null);
  const [spinHistory, setSpinHistory] = useState<SpinHistoryItem[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentWinnings, setCurrentWinnings] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdownValue, setCountdownValue] = useState(3);
  const [ledPhase, setLedPhase] = useState(0);
  const [nearBigPrize, setNearBigPrize] = useState(false);
  const [showWinAnnouncement, setShowWinAnnouncement] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [stats, setStats] = useState<GameStats>({
    totalSpins: 0,
    totalWinnings: 0,
    bestMultiplier: 0,
    bestWin: 0
  });
  
  const spinTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const ledIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const tickCountRef = useRef(0);
  const spinSpeedRef = useRef(1);
  
  const { playSound, initAudio, setMuted, stopAllSounds } = useGameAudio();

  useEffect(() => {
    setMuted(!soundEnabled);
  }, [soundEnabled, setMuted]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (countdownRef.current) clearTimeout(countdownRef.current);
      if (ledIntervalRef.current) clearInterval(ledIntervalRef.current);
      stopAllSounds();
    };
  }, [stopAllSounds]);

  useEffect(() => {
    if (gamePhase === "spinning" || gamePhase === "slowdown") {
      ledIntervalRef.current = setInterval(() => {
        setLedPhase(p => (p + 1) % 24);
      }, gamePhase === "slowdown" ? 150 : 80);
    } else {
      if (ledIntervalRef.current) {
        clearInterval(ledIntervalRef.current);
        ledIntervalRef.current = null;
      }
    }
    return () => {
      if (ledIntervalRef.current) {
        clearInterval(ledIntervalRef.current);
      }
    };
  }, [gamePhase]);

  const startCountdown = useCallback(() => {
    initAudio();
    setGamePhase("countdown");
    setCountdownValue(3);
    
    const countdown = (value: number) => {
      if (value > 0) {
        playSound('countdownBeep');
        hapticFeedback('medium');
        setCountdownValue(value);
        countdownRef.current = setTimeout(() => countdown(value - 1), 800);
      } else {
        setCountdownValue(0);
        playSound('countdownGo');
        hapticFeedback('heavy');
        countdownRef.current = setTimeout(() => {
          startSpin();
        }, 500);
      }
    };
    
    countdown(3);
  }, [initAudio, playSound]);

  const startSpin = useCallback(() => {
    setGamePhase("spinning");
    setShowCelebration(false);
    setNearBigPrize(false);
    setShowWinAnnouncement(false);
    tickCountRef.current = 0;
    spinSpeedRef.current = 1;
    
    playSound('spinStart');
    hapticFeedback('heavy');
    
    const winningIndex = generateSecureOutcome();
    setWinningSegmentIndex(winningIndex);
    
    const segmentAngle = 360 / WHEEL_SEGMENTS.length;
    const segmentCenterOffset = segmentAngle / 2;
    const targetAngle = 360 - (winningIndex * segmentAngle) - segmentCenterOffset;
    const fullRotations = 5 + Math.floor(Math.random() * 3);
    const finalRotation = rotation + (fullRotations * 360) + targetAngle + (Math.random() * (segmentAngle * 0.6) - segmentAngle * 0.3);
    
    setRotation(finalRotation);
    
    const tickInterval = setInterval(() => {
      tickCountRef.current++;
      const elapsed = tickCountRef.current * 100;
      const totalDuration = 5000;
      const progress = Math.min(elapsed / totalDuration, 1);
      
      spinSpeedRef.current = Math.max(0, 1 - Math.pow(progress, 2));
      
      if (spinSpeedRef.current > 0.1) {
        playSound(spinSpeedRef.current > 0.5 ? 'tick' : 'tickSlow');
        hapticFeedback(spinSpeedRef.current > 0.5 ? 'light' : 'medium');
      }
      
      if (progress > 0.7 && progress < 0.95) {
        const segment = WHEEL_SEGMENTS[winningIndex];
        const neighborIndices = [
          (winningIndex - 1 + WHEEL_SEGMENTS.length) % WHEEL_SEGMENTS.length,
          (winningIndex + 1) % WHEEL_SEGMENTS.length
        ];
        const nearHighValue = segment.multiplier >= 50 || 
          neighborIndices.some(i => WHEEL_SEGMENTS[i].multiplier >= 50);
        
        if (nearHighValue && !nearBigPrize) {
          setNearBigPrize(true);
          playSound('suspense');
          playSound('heartbeat');
        }
      }
      
      if (progress >= 0.85 && gamePhase !== "slowdown") {
        setGamePhase("slowdown");
      }
      
      if (progress >= 1) {
        clearInterval(tickInterval);
      }
    }, 100);
    
    spinTimeoutRef.current = setTimeout(() => {
      clearInterval(tickInterval);
      
      const segment = WHEEL_SEGMENTS[winningIndex];
      const winnings = Math.round(stake * segment.multiplier);
      setCurrentWinnings(winnings);
      
      setStats(prev => ({
        totalSpins: prev.totalSpins + 1,
        totalWinnings: prev.totalWinnings + (segment.multiplier > 1 ? winnings : 0),
        bestMultiplier: Math.max(prev.bestMultiplier, segment.multiplier),
        bestWin: Math.max(prev.bestWin, segment.multiplier > 1 ? winnings : 0)
      }));
      
      setSpinHistory(prev => {
        const newHistory = [
          { 
            id: Date.now(), 
            multiplier: segment.multiplier, 
            timestamp: Date.now(),
            winAmount: winnings
          },
          ...prev
        ].slice(0, 20);
        return newHistory;
      });
      
      hapticFeedback('heavy');
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 500);
      
      if (segment.multiplier === 100) {
        playSound('jackpot');
        hapticSuccess();
        setTimeout(() => hapticSuccess(), 200);
        setTimeout(() => hapticSuccess(), 400);
        setShowCelebration(true);
      } else if (segment.multiplier >= 50) {
        playSound('bigWin');
        hapticSuccess();
        setShowCelebration(true);
      } else if (segment.multiplier >= 5) {
        playSound('mediumWin');
        hapticSuccess();
        setShowCelebration(true);
      } else if (segment.multiplier > 1) {
        playSound('smallWin');
        hapticFeedback('medium');
      }
      
      setNearBigPrize(false);
      
      if (segment.multiplier > 1) {
        setShowWinAnnouncement(true);
        setTimeout(() => setShowWinAnnouncement(false), 2500);
      }
      
      setGamePhase("result");
      
      const won = segment.multiplier > 1;
      onGameEnd(won, won ? winnings : 0);
    }, 5200);
  }, [rotation, stake, onGameEnd, playSound, gamePhase, nearBigPrize]);

  const spinWheel = useCallback(() => {
    if (gamePhase === "spinning" || gamePhase === "countdown" || gamePhase === "slowdown") return;
    startCountdown();
  }, [gamePhase, startCountdown]);

  const resetGame = useCallback(() => {
    setGamePhase("ready");
    setWinningSegmentIndex(null);
    setShowCelebration(false);
    setCurrentWinnings(0);
    setNearBigPrize(false);
    setShowWinAnnouncement(false);
  }, []);

  const getWinningSegment = () => {
    if (winningSegmentIndex === null) return null;
    return WHEEL_SEGMENTS[winningSegmentIndex];
  };

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => !prev);
    if (!soundEnabled) {
      initAudio();
    }
  }, [soundEnabled, initAudio]);

  if (gamePhase === "ready") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Target className="h-6 w-6 text-primary" />
                Spin The Wheel
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleSound}
                data-testid="button-toggle-sound"
              >
                {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center space-y-4"
            >
              <SpinWheel 
                rotation={rotation} 
                isSpinning={false} 
                isSlowdown={false}
                ledPhase={ledPhase}
                showGlow={true}
                nearBigPrize={false}
              />
              
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold">Test Your Luck!</h3>
                <p className="text-sm text-muted-foreground">
                  Spin the wheel and win up to 100x your stake!
                </p>
              </div>
            </motion.div>

            {stats.totalSpins > 0 && <StatsPanel stats={stats} />}

            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-md space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Multipliers
                </h4>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-gray-500/20 text-gray-600 dark:text-gray-400">1x</Badge>
                  <Badge className="bg-blue-500/20 text-blue-600 dark:text-blue-400">2x</Badge>
                  <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">5x</Badge>
                  <Badge className="bg-amber-500/20 text-amber-600 dark:text-amber-400">10x</Badge>
                  <Badge className="bg-red-500/20 text-red-600 dark:text-red-400">50x</Badge>
                  <Badge className="bg-purple-500/20 text-purple-600 dark:text-purple-400">Jackpot (100x)</Badge>
                </div>
              </div>

              {spinHistory.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <History className="h-4 w-4 text-muted-foreground" />
                    Recent Spins
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {spinHistory.slice(0, 8).map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Badge
                          className={getMultiplierColor(item.multiplier)}
                          data-testid={`badge-history-${item.id}`}
                        >
                          {formatMultiplier(item.multiplier)}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {!isPractice && (
                <div className="flex items-center justify-between gap-4 p-3 bg-primary/10 rounded-md">
                  <span className="text-sm font-medium">Stake Amount</span>
                  <Badge variant="secondary" data-testid="badge-stake">
                    {stake.toLocaleString()} tokens
                  </Badge>
                </div>
              )}
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                onClick={spinWheel} 
                className="w-full relative overflow-visible" 
                size="lg"
                data-testid="button-spin"
                style={{
                  background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary)/0.8) 100%)',
                  boxShadow: '0 0 20px hsl(var(--primary)/0.4), 0 0 40px hsl(var(--primary)/0.2)'
                }}
              >
                <motion.div
                  className="absolute inset-0 rounded-md"
                  animate={{
                    boxShadow: [
                      '0 0 20px hsl(var(--primary)/0.4)',
                      '0 0 30px hsl(var(--primary)/0.6)',
                      '0 0 20px hsl(var(--primary)/0.4)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <Play className="h-6 w-6 mr-2" />
                <span className="text-lg font-bold">SPIN THE WHEEL</span>
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "countdown" || gamePhase === "spinning" || gamePhase === "slowdown") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card className={screenShake ? 'animate-pulse' : ''}>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Target className="h-6 w-6 text-primary" />
                Spin The Wheel
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={toggleSound}
                  data-testid="button-toggle-sound-spinning"
                >
                  {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                </Button>
                <Badge className={nearBigPrize ? "bg-red-500/20 text-red-600 dark:text-red-400 animate-pulse" : "bg-amber-500/20 text-amber-600 dark:text-amber-400"} data-testid="badge-spinning">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mr-1"
                  >
                    <Zap className="h-3 w-3" />
                  </motion.div>
                  {gamePhase === "countdown" ? "Get Ready..." : gamePhase === "slowdown" ? "Almost there..." : "Spinning..."}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <motion.div 
              className="flex flex-col items-center space-y-4 relative"
              animate={screenShake ? { x: [-5, 5, -5, 5, 0] } : {}}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="relative"
                animate={nearBigPrize ? { scale: [1, 1.02, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <SpinWheel 
                  rotation={rotation} 
                  isSpinning={gamePhase === "spinning" || gamePhase === "slowdown"} 
                  isSlowdown={gamePhase === "slowdown"}
                  ledPhase={ledPhase}
                  showGlow={true}
                  nearBigPrize={nearBigPrize}
                />
                
                {nearBigPrize && (
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    animate={{ 
                      boxShadow: [
                        '0 0 20px rgba(239, 68, 68, 0.3)',
                        '0 0 40px rgba(239, 68, 68, 0.6)',
                        '0 0 20px rgba(239, 68, 68, 0.3)'
                      ]
                    }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  />
                )}
              </motion.div>
              
              <AnimatePresence>
                {gamePhase === "countdown" && (
                  <CountdownOverlay count={countdownValue} />
                )}
              </AnimatePresence>
              
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className={`text-lg font-semibold ${nearBigPrize ? 'text-red-500' : 'text-muted-foreground'}`}
              >
                {nearBigPrize ? "So close to a BIG WIN!" : "Good luck!"}
              </motion.p>
            </motion.div>

            {!isPractice && (
              <div className="flex items-center justify-between gap-4 p-3 bg-primary/10 rounded-md">
                <span className="text-sm font-medium">Stake Amount</span>
                <Badge variant="secondary" data-testid="badge-stake-spinning">
                  {stake.toLocaleString()} tokens
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const winningSegment = getWinningSegment();
  const won = winningSegment && winningSegment.multiplier > 1;
  const isBigWin = winningSegment && winningSegment.multiplier >= 10;
  const isJackpot = winningSegment && winningSegment.multiplier === 100;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <Card className="overflow-visible relative">
        <AnimatePresence>
          {showCelebration && isJackpot && <JackpotConfetti />}
        </AnimatePresence>
        
        <AnimatePresence>
          {showWinAnnouncement && winningSegment && (
            <WinAnnouncementOverlay 
              multiplier={winningSegment.multiplier} 
              amount={currentWinnings}
              isPractice={isPractice}
            />
          )}
        </AnimatePresence>
        
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-xl flex items-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              Spin Complete!
            </CardTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleSound}
              data-testid="button-toggle-sound-result"
            >
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <AnimatePresence>
            {showCelebration && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none overflow-hidden z-10"
              >
                {[...Array(30)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    initial={{ 
                      x: "50%", 
                      y: "50%",
                      scale: 0 
                    }}
                    animate={{ 
                      x: `${Math.random() * 100}%`,
                      y: `${Math.random() * 100}%`,
                      scale: [0, 1.5, 0],
                      rotate: [0, 180, 360]
                    }}
                    transition={{ 
                      duration: 2.5,
                      delay: i * 0.05,
                      repeat: 3
                    }}
                  >
                    <Star className={`h-6 w-6 ${isJackpot ? 'text-purple-500' : 'text-yellow-500'}`} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col items-center space-y-4">
            <SpinWheel 
              rotation={rotation} 
              isSpinning={false} 
              isSlowdown={false}
              ledPhase={0}
              showGlow={false}
              nearBigPrize={false}
            />
          </div>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            {isJackpot ? (
              <div className="space-y-3">
                <motion.div
                  animate={{ 
                    rotate: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 0.5, repeat: 3 }}
                >
                  <Crown className="h-20 w-20 mx-auto text-purple-500" style={{ filter: 'drop-shadow(0 0 20px rgba(139, 92, 246, 0.8))' }} />
                </motion.div>
                <motion.h3 
                  className="text-3xl font-black text-purple-600 dark:text-purple-400" 
                  data-testid="text-result"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  JACKPOT!!!
                </motion.h3>
                <p className="text-xl font-bold text-foreground">
                  {isPractice 
                    ? "You hit the jackpot!"
                    : `You won ${currentWinnings.toLocaleString()} tokens!`
                  }
                </p>
              </div>
            ) : isBigWin ? (
              <div className="space-y-2">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <Crown className="h-16 w-16 mx-auto text-yellow-500" style={{ filter: 'drop-shadow(0 0 15px rgba(234, 179, 8, 0.6))' }} />
                </motion.div>
                <h3 className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="text-result">
                  Big Win! {winningSegment?.label}
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `Amazing! You landed on ${winningSegment?.label}!`
                    : `You won ${currentWinnings.toLocaleString()} tokens!`
                  }
                </p>
              </div>
            ) : won ? (
              <div className="space-y-2">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.3 }}
                >
                  <Trophy className="h-16 w-16 mx-auto text-green-500" />
                </motion.div>
                <h3 className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-result">
                  You Win! {winningSegment?.label}
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `Nice! You landed on ${winningSegment?.label}!`
                    : `You won ${currentWinnings.toLocaleString()} tokens!`
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="h-16 w-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                  <span className="text-3xl font-bold text-muted-foreground">1x</span>
                </div>
                <h3 className="text-2xl font-bold text-muted-foreground" data-testid="text-result">
                  Break Even
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? "You landed on 1x. Your stake is returned!"
                    : `You get back ${stake.toLocaleString()} tokens`
                  }
                </p>
              </div>
            )}
          </motion.div>

          <div className="flex items-center justify-center gap-2 p-4 bg-muted/30 rounded-md flex-wrap">
            <span className="text-sm font-medium">Result:</span>
            <Badge className={getMultiplierColor(winningSegment?.multiplier || 1)} data-testid="badge-result">
              {formatMultiplier(winningSegment?.multiplier || 1)}
            </Badge>
            {!isPractice && (
              <>
                <span className="text-muted-foreground mx-2">|</span>
                <span className="text-sm font-medium">Winnings:</span>
                <Badge variant="secondary" data-testid="badge-winnings">
                  {currentWinnings.toLocaleString()} tokens
                </Badge>
              </>
            )}
          </div>

          <StatsPanel stats={stats} />

          {spinHistory.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <History className="h-4 w-4 text-muted-foreground" />
                Recent Spins
              </div>
              <div className="flex flex-wrap gap-2">
                {spinHistory.slice(0, 8).map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={index === 0 ? { scale: 0, opacity: 0 } : {}}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index === 0 ? 0.3 : 0 }}
                  >
                    <Badge
                      className={getMultiplierColor(item.multiplier)}
                      data-testid={`badge-history-result-${item.id}`}
                    >
                      {formatMultiplier(item.multiplier)}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                onClick={() => {
                  resetGame();
                  if (onPlayAgain) onPlayAgain();
                }} 
                size="lg"
                data-testid="button-spin-again"
                style={{
                  background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary)/0.8) 100%)',
                  boxShadow: '0 0 15px hsl(var(--primary)/0.3)'
                }}
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                <span className="font-bold">Spin Again</span>
              </Button>
            </motion.div>
            {onExit && (
              <Button onClick={onExit} variant="outline" size="lg" data-testid="button-exit-game">
                <LogOut className="h-5 w-5 mr-2" />
                Exit
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
