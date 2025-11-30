import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Plane, 
  Rocket, 
  Trophy, 
  Bot, 
  User, 
  RotateCcw, 
  Play,
  TrendingUp,
  Zap,
  AlertTriangle,
  Crown,
  Flame,
  Target,
  History,
  DollarSign,
  Timer,
  X,
  Check,
  Volume2,
  VolumeX,
  ChevronDown,
  Shield,
  Users,
  BarChart3,
  Sparkles
} from "lucide-react";
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from "@/lib/haptics";

interface AviatorGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
}

type GamePhase = "betting" | "countdown" | "flying" | "crashed" | "cashed_out";
type AviatorSoundType = 'takeoff' | 'flying' | 'crash' | 'cashout' | 'autoCashout' | 'countdown' | 'nearMiss' | 'bigWin' | 'countdownGo';

interface CrashHistoryItem {
  id: number;
  crashPoint: number;
  timestamp: number;
  seed: string;
}

interface FakePlayer {
  id: number;
  name: string;
  betAmount: number;
  cashedOutAt: number | null;
  avatar: string;
}

interface GameStats {
  totalRounds: number;
  averageCrash: number;
  highestCrash: number;
  lowestCrash: number;
  totalWins: number;
  totalLosses: number;
}

const generateSecureCrashPoint = (): { crashPoint: number; seed: string } => {
  const array = new Uint32Array(4);
  crypto.getRandomValues(array);
  const seed = Array.from(array).map(n => n.toString(16).padStart(8, '0')).join('');
  const randomValue = array[0] / 0x100000000;
  
  const houseEdge = 0.03;
  const crashPoint = (1 - houseEdge) / (1 - randomValue);
  
  return {
    crashPoint: Math.max(1.0, Math.min(crashPoint, 1000)),
    seed
  };
};

const formatMultiplier = (value: number): string => {
  return value.toFixed(2) + "x";
};

const getCrashPointColor = (crashPoint: number): string => {
  if (crashPoint < 1.5) return "bg-red-500/20 text-red-600 dark:text-red-400";
  if (crashPoint < 2.0) return "bg-orange-500/20 text-orange-600 dark:text-orange-400";
  if (crashPoint < 3.0) return "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400";
  if (crashPoint < 5.0) return "bg-green-500/20 text-green-600 dark:text-green-400";
  if (crashPoint < 10.0) return "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400";
  return "bg-purple-500/20 text-purple-600 dark:text-purple-400";
};

const getMultiplierColor = (multiplier: number): string => {
  if (multiplier < 1.5) return "text-foreground";
  if (multiplier < 2.0) return "text-yellow-500";
  if (multiplier < 3.0) return "text-orange-500";
  if (multiplier < 5.0) return "text-green-500";
  if (multiplier < 10.0) return "text-emerald-500";
  return "text-purple-500";
};

const calculatePotentialWinnings = (stake: number, multiplier: number): number => {
  return Math.round(stake * multiplier);
};

const FAKE_PLAYER_NAMES = [
  "CryptoKing", "LuckyBet", "DiamondHands", "MoonWalker", "RiskTaker",
  "GoldenEagle", "HighRoller", "SmartPlayer", "QuickCash", "BetMaster",
  "WinStreak", "FastMoney", "ProGamer", "ChillPlayer", "HotShot",
  "BigWinner", "SafeBet", "TopDog", "CashFlow", "RocketMan"
];

const generateFakePlayers = (count: number, crashPoint: number): FakePlayer[] => {
  const players: FakePlayer[] = [];
  const avatars = ["🎯", "🚀", "💎", "🎲", "🏆", "⭐", "🔥", "💰", "🎮", "👑"];
  
  for (let i = 0; i < count; i++) {
    const name = FAKE_PLAYER_NAMES[Math.floor(Math.random() * FAKE_PLAYER_NAMES.length)];
    const betAmount = Math.floor(Math.random() * 5000 + 100);
    
    const willCashOut = Math.random() > 0.3;
    let cashedOutAt: number | null = null;
    
    if (willCashOut) {
      const maxCashout = Math.min(crashPoint * 0.9, crashPoint - 0.1);
      cashedOutAt = 1.0 + Math.random() * (maxCashout - 1.0);
      cashedOutAt = Math.round(cashedOutAt * 100) / 100;
    }
    
    players.push({
      id: i,
      name: `${name}${Math.floor(Math.random() * 100)}`,
      betAmount,
      cashedOutAt,
      avatar: avatars[Math.floor(Math.random() * avatars.length)]
    });
  }
  
  return players.sort((a, b) => {
    if (a.cashedOutAt === null) return 1;
    if (b.cashedOutAt === null) return -1;
    return a.cashedOutAt - b.cashedOutAt;
  });
};

const useGameAudio = () => {
  const audioContext = useRef<AudioContext | null>(null);
  const flyingOsc = useRef<OscillatorNode | null>(null);
  const flyingGain = useRef<GainNode | null>(null);
  const isMuted = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContext.current;
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    isMuted.current = muted;
    if (muted && flyingGain.current) {
      flyingGain.current.gain.setValueAtTime(0, audioContext.current?.currentTime || 0);
    }
  }, []);

  const stopFlyingSound = useCallback(() => {
    if (flyingOsc.current) {
      try {
        flyingOsc.current.stop();
        flyingOsc.current.disconnect();
      } catch (e) {}
      flyingOsc.current = null;
    }
    if (flyingGain.current) {
      flyingGain.current.disconnect();
      flyingGain.current = null;
    }
  }, []);

  const updateFlyingPitch = useCallback((multiplier: number) => {
    if (flyingOsc.current && audioContext.current) {
      const basePitch = 100;
      const pitchMultiplier = Math.min(multiplier, 10);
      const newPitch = basePitch + (pitchMultiplier - 1) * 30;
      flyingOsc.current.frequency.setValueAtTime(newPitch, audioContext.current.currentTime);
    }
  }, []);

  const playSound = useCallback((type: AviatorSoundType) => {
    if (isMuted.current) return;
    
    try {
      const ctx = initAudio();
      if (!ctx || ctx.state === 'closed') return;
      
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      switch (type) {
        case 'takeoff': {
          const bufferSize = ctx.sampleRate * 0.8;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.3);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.4;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(200, now);
          filter.frequency.exponentialRampToValueAtTime(2000, now + 0.4);
          filter.frequency.exponentialRampToValueAtTime(500, now + 0.8);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.exponentialRampToValueAtTime(0.5, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.8);
          
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(80, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.5);
          oscGain.gain.setValueAtTime(0.1, now);
          oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          osc.connect(oscGain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.5);
          break;
        }
        
        case 'flying': {
          stopFlyingSound();
          
          flyingOsc.current = ctx.createOscillator();
          flyingGain.current = ctx.createGain();
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const noiseData = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseData.length; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * 0.1;
          }
          const noiseSource = ctx.createBufferSource();
          noiseSource.buffer = noiseBuffer;
          noiseSource.loop = true;
          
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.05, now);
          noiseSource.connect(noiseGain).connect(ctx.destination);
          noiseSource.start(now);
          
          flyingOsc.current.type = 'sine';
          flyingOsc.current.frequency.setValueAtTime(100, now);
          flyingGain.current.gain.setValueAtTime(0.08, now);
          
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.setValueAtTime(5, now);
          lfoGain.gain.setValueAtTime(5, now);
          lfo.connect(lfoGain).connect(flyingOsc.current.frequency);
          lfo.start(now);
          
          flyingOsc.current.connect(flyingGain.current).connect(ctx.destination);
          flyingOsc.current.start(now);
          break;
        }
        
        case 'crash': {
          stopFlyingSound();
          
          const bufferSize = ctx.sampleRate * 0.6;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.exp(-progress * 4);
            data[i] = (Math.random() * 2 - 1) * envelope;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(3000, now);
          filter.frequency.exponentialRampToValueAtTime(100, now + 0.6);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.7, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.6);
          
          [100, 150, 80].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const oscGain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.3, now + 0.4);
            oscGain.gain.setValueAtTime(0.3, now);
            oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            osc.connect(oscGain).connect(ctx.destination);
            osc.start(now + i * 0.05);
            osc.stop(now + 0.4 + i * 0.05);
          });
          break;
        }
        
        case 'cashout': {
          stopFlyingSound();
          
          const notes = [523.25, 659.25, 783.99, 1046.50];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.25, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.2);
          });
          
          const coinNoise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const coinData = coinNoise.getChannelData(0);
          for (let i = 0; i < coinData.length; i++) {
            coinData[i] = (Math.random() * 2 - 1) * 0.2 * Math.exp(-i / coinData.length * 5);
          }
          const coinSource = ctx.createBufferSource();
          coinSource.buffer = coinNoise;
          const coinFilter = ctx.createBiquadFilter();
          coinFilter.type = 'highpass';
          coinFilter.frequency.setValueAtTime(4000, now);
          const coinGain = ctx.createGain();
          coinGain.gain.setValueAtTime(0.3, now);
          coinSource.connect(coinFilter).connect(coinGain).connect(ctx.destination);
          coinSource.start(now + 0.1);
          break;
        }
        
        case 'autoCashout': {
          stopFlyingSound();
          
          [0, 0.1, 0.2].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime([800, 1000, 1200][i], now + delay);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.15);
          });
          break;
        }
        
        case 'countdown': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        }
        
        case 'countdownGo': {
          [0, 0.05, 0.1].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime([800, 1000, 1200][i], now + delay);
            gain.gain.setValueAtTime(0.25, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.2);
          });
          break;
        }
        
        case 'nearMiss': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(550, now + 0.1);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
        
        case 'bigWin': {
          const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50, 1318.51];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.3, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.2);
          });
          break;
        }
      }
    } catch (e) {}
  }, [initAudio, stopFlyingSound]);

  return { playSound, initAudio, setMuted, stopFlyingSound, updateFlyingPitch };
};

const ExhaustParticle = ({ delay, x, y }: { delay: number; x: number; y: number }) => {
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
};

const ExplosionParticle = ({ angle, color }: { angle: number; color: string }) => {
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
};

const ExplosionEffect = () => {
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
};

const StarBackground = ({ speed }: { speed: number }) => {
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
};

const CloudBackground = ({ speed }: { speed: number }) => {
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
};

const CountdownDisplay = ({ count }: { count: number }) => {
  const colors = ['text-red-500', 'text-yellow-500', 'text-green-500', 'text-green-400'];
  const labels = ['3', '2', '1', 'GO!'];
  
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-black/50 z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        key={count}
        className={`text-8xl font-black ${colors[count]} drop-shadow-[0_0_30px_currentColor]`}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 2, opacity: 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        {labels[count]}
      </motion.div>
    </motion.div>
  );
};

const FakePlayersList = ({ 
  players, 
  currentMultiplier, 
  gamePhase 
}: { 
  players: FakePlayer[]; 
  currentMultiplier: number;
  gamePhase: GamePhase;
}) => {
  const visiblePlayers = useMemo(() => {
    if (gamePhase === 'betting' || gamePhase === 'countdown') {
      return players.map(p => ({ ...p, showCashout: false }));
    }
    
    return players.map(p => ({
      ...p,
      showCashout: p.cashedOutAt !== null && p.cashedOutAt <= currentMultiplier
    }));
  }, [players, currentMultiplier, gamePhase]);

  return (
    <div className="max-h-32 overflow-y-auto space-y-1 text-xs">
      {visiblePlayers.slice(0, 8).map((player) => (
        <motion.div
          key={player.id}
          className={`flex items-center justify-between gap-2 px-2 py-1 rounded ${
            player.showCashout 
              ? 'bg-green-500/20' 
              : gamePhase === 'crashed' && player.cashedOutAt === null
                ? 'bg-red-500/20'
                : 'bg-muted/50'
          }`}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: player.id * 0.05 }}
        >
          <div className="flex items-center gap-1.5">
            <span>{player.avatar}</span>
            <span className="text-muted-foreground truncate max-w-20">{player.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{player.betAmount}</span>
            {player.showCashout && player.cashedOutAt && (
              <Badge size="sm" className="bg-green-500/20 text-green-600 text-[10px] px-1">
                {formatMultiplier(player.cashedOutAt)}
              </Badge>
            )}
            {gamePhase === 'crashed' && player.cashedOutAt === null && (
              <Badge size="sm" className="bg-red-500/20 text-red-600 text-[10px] px-1">
                <X className="h-2 w-2" />
              </Badge>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const StatsPanel = ({ 
  stats, 
  isOpen, 
  onToggle 
}: { 
  stats: GameStats; 
  isOpen: boolean; 
  onToggle: () => void;
}) => {
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-between px-3 py-2 h-auto"
          data-testid="button-toggle-stats"
        >
          <span className="flex items-center gap-2 text-xs">
            <BarChart3 className="h-3 w-3" />
            Statistics
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-3 w-3" />
          </motion.div>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-2 gap-2 p-2 text-xs">
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Rounds</p>
            <p className="font-semibold">{stats.totalRounds}</p>
          </div>
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Avg Crash</p>
            <p className="font-semibold">{stats.averageCrash.toFixed(2)}x</p>
          </div>
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Highest</p>
            <p className="font-semibold text-green-500">{stats.highestCrash.toFixed(2)}x</p>
          </div>
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Lowest</p>
            <p className="font-semibold text-red-500">{stats.lowestCrash.toFixed(2)}x</p>
          </div>
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Wins</p>
            <p className="font-semibold text-green-500">{stats.totalWins}</p>
          </div>
          <div className="p-2 bg-muted/30 rounded-md">
            <p className="text-muted-foreground">Losses</p>
            <p className="font-semibold text-red-500">{stats.totalLosses}</p>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const ProvablyFairReveal = ({ seed, crashPoint }: { seed: string; crashPoint: number }) => {
  const [revealed, setRevealed] = useState(false);
  
  return (
    <div className="p-3 bg-muted/30 rounded-md space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm">
          <Shield className="h-4 w-4 text-green-500" />
          <span className="font-medium">Provably Fair</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setRevealed(!revealed)}
          data-testid="button-reveal-seed"
        >
          {revealed ? "Hide" : "Reveal"}
        </Button>
      </div>
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <div className="text-xs">
              <p className="text-muted-foreground">Server Seed Hash</p>
              <p className="font-mono text-[10px] break-all bg-muted p-1 rounded">{seed}</p>
            </div>
            <div className="text-xs">
              <p className="text-muted-foreground">Crash Point</p>
              <p className="font-semibold">{crashPoint.toFixed(6)}x</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function AviatorGame({ stake, onGameEnd, isPractice }: AviatorGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("betting");
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState<number | null>(null);
  const [crashSeed, setCrashSeed] = useState<string>("");
  const [cashedOutAt, setCashedOutAt] = useState<number | null>(null);
  const [autoCashoutEnabled, setAutoCashoutEnabled] = useState(false);
  const [autoCashoutTarget, setAutoCashoutTarget] = useState("2.00");
  const [crashHistory, setCrashHistory] = useState<CrashHistoryItem[]>([]);
  const [flightPath, setFlightPath] = useState<{ x: number; y: number }[]>([]);
  const [showExplosion, setShowExplosion] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [countdownValue, setCountdownValue] = useState(3);
  const [bettingTimer, setBettingTimer] = useState(5);
  const [fakePlayers, setFakePlayers] = useState<FakePlayer[]>([]);
  const [nearMissWarning, setNearMissWarning] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [gameStats, setGameStats] = useState<GameStats>({
    totalRounds: 0,
    averageCrash: 2.0,
    highestCrash: 1.0,
    lowestCrash: 100,
    totalWins: 0,
    totalLosses: 0
  });
  const [exhaustParticles, setExhaustParticles] = useState<{ id: number; x: number; y: number }[]>([]);
  
  const animationFrameRef = useRef<number | null>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const crashPointRef = useRef<number | null>(null);
  const hapticIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastNearMissCheckRef = useRef<number>(0);
  const particleIdRef = useRef(0);
  
  const { playSound, setMuted: setAudioMuted, stopFlyingSound, updateFlyingPitch } = useGameAudio();

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current);
      }
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
      }
      stopFlyingSound();
    };
  }, [stopFlyingSound]);

  useEffect(() => {
    setAudioMuted(isMuted);
  }, [isMuted, setAudioMuted]);

  const totalPool = useMemo(() => {
    return stake + fakePlayers.reduce((sum, p) => sum + p.betAmount, 0);
  }, [stake, fakePlayers]);

  const startCountdown = useCallback(() => {
    const { crashPoint: newCrashPoint, seed } = generateSecureCrashPoint();
    setCrashPoint(newCrashPoint);
    setCrashSeed(seed);
    crashPointRef.current = newCrashPoint;
    
    const playerCount = 5 + Math.floor(Math.random() * 10);
    setFakePlayers(generateFakePlayers(playerCount, newCrashPoint));
    
    setGamePhase("countdown");
    setCountdownValue(3);
    
    let count = 3;
    const countdownInterval = setInterval(() => {
      if (count > 0) {
        playSound('countdown');
        hapticNotification();
        setCountdownValue(count - 1);
        count--;
      } else {
        clearInterval(countdownInterval);
        playSound('countdownGo');
        hapticFeedback('heavy');
        startFlying();
      }
    }, 1000);
  }, [playSound]);

  const startFlying = useCallback(() => {
    setCurrentMultiplier(1.0);
    setCashedOutAt(null);
    setShowExplosion(false);
    setNearMissWarning(false);
    setScreenShake(false);
    setFlightPath([{ x: 0, y: 0 }]);
    setGamePhase("flying");
    startTimeRef.current = Date.now();
    
    playSound('takeoff');
    
    setTimeout(() => {
      playSound('flying');
    }, 500);
    
    hapticIntervalRef.current = setInterval(() => {
      hapticFeedback('light');
    }, 200);
    
    const updateMultiplier = () => {
      if (!startTimeRef.current || !crashPointRef.current) return;
      
      const elapsed = Date.now() - startTimeRef.current;
      const growthRate = 0.00006;
      const newMultiplier = Math.exp(growthRate * elapsed);
      
      updateFlyingPitch(newMultiplier);
      
      if (newMultiplier >= crashPointRef.current) {
        if (hapticIntervalRef.current) {
          clearInterval(hapticIntervalRef.current);
        }
        
        setCurrentMultiplier(crashPointRef.current);
        setGamePhase("crashed");
        setShowExplosion(true);
        setScreenShake(true);
        
        playSound('crash');
        hapticFeedback('heavy');
        hapticError();
        
        setTimeout(() => setScreenShake(false), 500);
        
        setCrashHistory(prev => {
          const newHistory = [
            { 
              id: Date.now(), 
              crashPoint: crashPointRef.current!, 
              timestamp: Date.now(),
              seed: crashSeed
            },
            ...prev
          ].slice(0, 15);
          return newHistory;
        });
        
        setGameStats(prev => ({
          totalRounds: prev.totalRounds + 1,
          averageCrash: ((prev.averageCrash * prev.totalRounds) + crashPointRef.current!) / (prev.totalRounds + 1),
          highestCrash: Math.max(prev.highestCrash, crashPointRef.current!),
          lowestCrash: Math.min(prev.lowestCrash, crashPointRef.current!),
          totalWins: prev.totalWins,
          totalLosses: prev.totalLosses + 1
        }));
        
        onGameEnd(false, 0);
        return;
      }
      
      setCurrentMultiplier(newMultiplier);
      
      setFlightPath(prev => {
        const x = Math.min(100, (elapsed / 100) * 2);
        const y = Math.min(100, (newMultiplier - 1) * 20);
        return [...prev, { x, y }].slice(-100);
      });
      
      if (elapsed - lastNearMissCheckRef.current > 100) {
        lastNearMissCheckRef.current = elapsed;
        
        if (autoCashoutEnabled) {
          const targetMultiplier = parseFloat(autoCashoutTarget);
          if (!isNaN(targetMultiplier)) {
            const distanceToTarget = targetMultiplier - newMultiplier;
            const isNearTarget = distanceToTarget > 0 && distanceToTarget < 0.3;
            
            if (isNearTarget && !nearMissWarning) {
              setNearMissWarning(true);
              playSound('nearMiss');
              hapticNotification();
            } else if (!isNearTarget && nearMissWarning) {
              setNearMissWarning(false);
            }
            
            if (newMultiplier >= targetMultiplier) {
              handleCashOut(newMultiplier, true);
              return;
            }
          }
        }
      }
      
      if (Math.random() < 0.3) {
        const lastPoint = flightPath[flightPath.length - 1] || { x: 0, y: 0 };
        setExhaustParticles(prev => [
          ...prev.slice(-5),
          { id: particleIdRef.current++, x: lastPoint.x, y: 100 - lastPoint.y }
        ]);
      }
      
      animationFrameRef.current = requestAnimationFrame(updateMultiplier);
    };
    
    animationFrameRef.current = requestAnimationFrame(updateMultiplier);
  }, [autoCashoutEnabled, autoCashoutTarget, onGameEnd, playSound, updateFlyingPitch, crashSeed, nearMissWarning]);

  const handleCashOut = useCallback((multiplierAtCashout?: number, isAuto = false) => {
    if (gamePhase !== "flying") return;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (hapticIntervalRef.current) {
      clearInterval(hapticIntervalRef.current);
    }
    
    const finalMultiplier = multiplierAtCashout || currentMultiplier;
    setCashedOutAt(finalMultiplier);
    setGamePhase("cashed_out");
    setNearMissWarning(false);
    
    if (finalMultiplier >= 5) {
      playSound('bigWin');
    } else if (isAuto) {
      playSound('autoCashout');
    } else {
      playSound('cashout');
    }
    
    hapticSuccess();
    
    setGameStats(prev => ({
      totalRounds: prev.totalRounds + 1,
      averageCrash: ((prev.averageCrash * prev.totalRounds) + (crashPointRef.current || 1)) / (prev.totalRounds + 1),
      highestCrash: Math.max(prev.highestCrash, crashPointRef.current || 1),
      lowestCrash: Math.min(prev.lowestCrash, crashPointRef.current || 1),
      totalWins: prev.totalWins + 1,
      totalLosses: prev.totalLosses
    }));
    
    const winnings = calculatePotentialWinnings(stake, finalMultiplier);
    onGameEnd(true, winnings);
  }, [gamePhase, currentMultiplier, stake, onGameEnd, playSound]);

  const resetGame = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (gameLoopRef.current) {
      clearTimeout(gameLoopRef.current);
    }
    if (hapticIntervalRef.current) {
      clearInterval(hapticIntervalRef.current);
    }
    stopFlyingSound();
    
    setGamePhase("betting");
    setCurrentMultiplier(1.0);
    setCrashPoint(null);
    crashPointRef.current = null;
    setCashedOutAt(null);
    setShowExplosion(false);
    setFlightPath([]);
    setNearMissWarning(false);
    setScreenShake(false);
    setExhaustParticles([]);
    setBettingTimer(5);
    startTimeRef.current = null;
  }, [stopFlyingSound]);

  const potentialWinnings = calculatePotentialWinnings(stake, currentMultiplier);
  const autoCashoutValue = parseFloat(autoCashoutTarget);
  const isNearAutoCashout = autoCashoutEnabled && !isNaN(autoCashoutValue) && 
    currentMultiplier >= autoCashoutValue * 0.85 && currentMultiplier < autoCashoutValue;

  if (gamePhase === "betting") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                data-testid="button-toggle-sound"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <div className="relative mx-auto w-24 h-24 mb-4">
                <motion.div
                  animate={{ 
                    y: [-5, 5, -5],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                  className="w-full h-full rounded-full bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg"
                >
                  <Plane className="h-12 w-12 text-white -rotate-45" />
                </motion.div>
                <motion.div
                  animate={{ 
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity 
                  }}
                  className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-green-400 flex items-center justify-center"
                >
                  <TrendingUp className="h-4 w-4 text-green-800" />
                </motion.div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold">Take Off Before It Crashes</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Watch the multiplier rise and cash out before the plane flies away!
                </p>
              </div>
            </motion.div>

            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-md space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  How to Play
                </h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">1.</span>
                    <span>Place your bet and watch the multiplier rise</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">2.</span>
                    <span>Cash out anytime to secure your winnings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">3.</span>
                    <span>If the plane crashes before you cash out, you lose!</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">4.</span>
                    <span>Higher multipliers = bigger wins, but higher risk!</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 p-4 bg-muted/30 rounded-md">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="auto-cashout" className="text-sm">Auto Cash Out</Label>
                  </div>
                  <Switch
                    id="auto-cashout"
                    checked={autoCashoutEnabled}
                    onCheckedChange={setAutoCashoutEnabled}
                    data-testid="switch-auto-cashout"
                  />
                </div>
                
                <AnimatePresence>
                  {autoCashoutEnabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2"
                    >
                      <Label htmlFor="target-multiplier" className="text-xs text-muted-foreground">
                        Target Multiplier
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="target-multiplier"
                          type="number"
                          step="0.1"
                          min="1.1"
                          max="100"
                          value={autoCashoutTarget}
                          onChange={(e) => setAutoCashoutTarget(e.target.value)}
                          className="w-24"
                          data-testid="input-auto-cashout-target"
                        />
                        <span className="text-sm text-muted-foreground">x</span>
                        <Badge variant="outline" className="ml-auto">
                          +{calculatePotentialWinnings(stake, parseFloat(autoCashoutTarget) || 1).toLocaleString()}
                        </Badge>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <StatsPanel 
                stats={gameStats} 
                isOpen={statsOpen} 
                onToggle={() => setStatsOpen(!statsOpen)} 
              />

              {crashHistory.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <History className="h-4 w-4 text-muted-foreground" />
                    Recent Crashes
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {crashHistory.slice(0, 8).map((item) => (
                      <Badge
                        key={item.id}
                        className={getCrashPointColor(item.crashPoint)}
                        data-testid={`badge-history-${item.id}`}
                      >
                        {formatMultiplier(item.crashPoint)}
                      </Badge>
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

            <Button 
              onClick={startCountdown} 
              className="w-full" 
              size="lg"
              data-testid="button-start-aviator"
            >
              <Play className="h-5 w-5 mr-2" />
              Place Bet & Take Off
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "countdown") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card className="overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <Badge className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                <Timer className="h-3 w-3 mr-1" />
                Starting...
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              className="relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden"
            >
              <StarBackground speed={0.2} />
              <CountdownDisplay count={countdownValue} />
            </div>

            <div className="p-4 bg-muted/30 rounded-md">
              <div className="flex items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Players</span>
                </div>
                <Badge variant="outline">{fakePlayers.length + 1}</Badge>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Total Pool</span>
                </div>
                <Badge variant="secondary">{totalPool.toLocaleString()}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "flying") {
    return (
      <motion.div 
        className="w-full max-w-2xl mx-auto space-y-4"
        animate={screenShake ? { x: [-5, 5, -5, 5, 0] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Card className="overflow-visible">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMuted(!isMuted)}
                  data-testid="button-toggle-sound-flying"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Badge className="bg-green-500/20 text-green-600 dark:text-green-400" data-testid="badge-flying">
                  <Plane className="h-3 w-3 mr-1 -rotate-45" />
                  Flying...
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              className={`relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden ${
                nearMissWarning ? 'ring-2 ring-yellow-500 ring-offset-2' : ''
              }`}
              data-testid="flight-area"
            >
              <StarBackground speed={currentMultiplier} />
              <CloudBackground speed={currentMultiplier * 0.5} />
              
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
                  d={flightPath.length > 1 
                    ? `M ${flightPath.map(p => `${p.x}% ${100 - p.y}%`).join(" L ")}` 
                    : "M 0% 100%"
                  }
                  fill="none"
                  stroke="url(#pathGradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              {exhaustParticles.map((particle) => (
                <ExhaustParticle 
                  key={particle.id} 
                  delay={0} 
                  x={particle.x} 
                  y={particle.y}
                />
              ))}

              <motion.div
                className="absolute"
                style={{
                  left: `${Math.min(85, flightPath[flightPath.length - 1]?.x || 0)}%`,
                  bottom: `${Math.min(85, flightPath[flightPath.length - 1]?.y || 0)}%`,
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
                    <Plane className="h-10 w-10 text-white drop-shadow-lg -rotate-45" />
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

              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  className="text-center"
                  animate={{ 
                    scale: [1, 1.02, 1],
                    textShadow: currentMultiplier >= 5 
                      ? ['0 0 20px rgba(168, 85, 247, 0.5)', '0 0 40px rgba(168, 85, 247, 0.8)', '0 0 20px rgba(168, 85, 247, 0.5)']
                      : ['0 0 10px rgba(255,255,255,0.3)', '0 0 20px rgba(255,255,255,0.5)', '0 0 10px rgba(255,255,255,0.3)']
                  }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <motion.p
                    className={`text-6xl sm:text-7xl font-black drop-shadow-lg ${getMultiplierColor(currentMultiplier)}`}
                    style={{
                      textShadow: currentMultiplier >= 5 
                        ? '0 0 30px rgba(168, 85, 247, 0.8)' 
                        : currentMultiplier >= 3 
                          ? '0 0 20px rgba(16, 185, 129, 0.6)'
                          : '0 0 10px rgba(255,255,255,0.3)'
                    }}
                    data-testid="text-multiplier"
                  >
                    {formatMultiplier(currentMultiplier)}
                  </motion.p>
                  {autoCashoutEnabled && (
                    <motion.p 
                      className={`text-sm mt-2 ${isNearAutoCashout ? 'text-yellow-400' : 'text-white/70'}`}
                      animate={isNearAutoCashout ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ duration: 0.3, repeat: isNearAutoCashout ? Infinity : 0 }}
                    >
                      {isNearAutoCashout && <AlertTriangle className="inline h-3 w-3 mr-1" />}
                      Auto: {autoCashoutTarget}x
                    </motion.p>
                  )}
                </motion.div>
              </div>
              
              {nearMissWarning && (
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.3, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  style={{
                    background: 'radial-gradient(circle, transparent 30%, rgba(251, 191, 36, 0.3) 100%)'
                  }}
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted/30 rounded-md text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Potential Win</span>
                </div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-potential-win">
                  {potentialWinnings.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium">Players</span>
                </div>
                <FakePlayersList 
                  players={fakePlayers} 
                  currentMultiplier={currentMultiplier}
                  gamePhase={gamePhase}
                />
              </div>
            </div>

            <motion.div
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                onClick={() => handleCashOut()} 
                className="w-full bg-green-600 hover:bg-green-700 h-16 text-xl font-bold" 
                size="lg"
                data-testid="button-cash-out"
              >
                <Zap className="h-6 w-6 mr-2" />
                CASH OUT @ {formatMultiplier(currentMultiplier)}
              </Button>
            </motion.div>
            
            <p className="text-center text-sm text-muted-foreground">
              Win: <span className="font-semibold text-green-500">{potentialWinnings.toLocaleString()} tokens</span>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="w-full max-w-2xl mx-auto space-y-4"
      animate={screenShake ? { x: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-xl flex items-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              Flight Complete!
            </CardTitle>
            {gamePhase === "crashed" && (
              <Badge className="bg-red-500/20 text-red-600 dark:text-red-400" data-testid="badge-crashed">
                Crashed @ {crashPoint ? formatMultiplier(crashPoint) : "---"}
              </Badge>
            )}
            {gamePhase === "cashed_out" && (
              <Badge className="bg-green-500/20 text-green-600 dark:text-green-400" data-testid="badge-cashed-out">
                <Check className="h-3 w-3 mr-1" />
                Cashed Out
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div 
            className="relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden"
          >
            <StarBackground speed={0} />
            
            <svg className="absolute inset-0 w-full h-full">
              <defs>
                <linearGradient id="pathGradientFinal" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={gamePhase === "crashed" ? "rgba(239, 68, 68, 0.3)" : "rgba(34, 197, 94, 0.3)"} />
                  <stop offset="100%" stopColor={gamePhase === "crashed" ? "rgba(239, 68, 68, 0.8)" : "rgba(34, 197, 94, 0.8)"} />
                </linearGradient>
              </defs>
              <path
                d={flightPath.length > 1 
                  ? `M ${flightPath.map(p => `${p.x}% ${100 - p.y}%`).join(" L ")}` 
                  : "M 0% 100%"
                }
                fill="none"
                stroke="url(#pathGradientFinal)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            
            {showExplosion && gamePhase === "crashed" && <ExplosionEffect />}

            <div className="absolute inset-0 flex items-center justify-center">
              <motion.p
                className={`text-6xl font-black ${gamePhase === "crashed" ? "text-red-500" : "text-green-500"}`}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                {gamePhase === "crashed" 
                  ? formatMultiplier(crashPoint || 1)
                  : formatMultiplier(cashedOutAt || 1)
                }
              </motion.p>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            {gamePhase === "cashed_out" ? (
              <div className="space-y-2">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  {(cashedOutAt || 1) >= 5 ? (
                    <Sparkles className="h-16 w-16 mx-auto text-purple-500" />
                  ) : (
                    <Crown className="h-16 w-16 mx-auto text-yellow-500" />
                  )}
                </motion.div>
                <h3 className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-result">
                  {(cashedOutAt || 1) >= 5 ? "MEGA WIN!" : "You Cashed Out!"}
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `Great timing! You cashed out at ${formatMultiplier(cashedOutAt || 1)}`
                    : `You won ${calculatePotentialWinnings(stake, cashedOutAt || 1).toLocaleString()} tokens!`
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.3 }}
                >
                  <X className="h-16 w-16 mx-auto text-red-500" />
                </motion.div>
                <h3 className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-result">
                  Crashed!
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `The plane crashed at ${formatMultiplier(crashPoint || 1)}. Better luck next time!`
                    : `You lost ${stake.toLocaleString()} tokens. The plane crashed at ${formatMultiplier(crashPoint || 1)}`
                  }
                </p>
              </div>
            )}
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            <Card className={`p-4 ${gamePhase === "cashed_out" ? 'ring-2 ring-green-500' : ''}`}>
              <div className="flex items-center gap-2 mb-3">
                <User className="h-5 w-5 text-blue-500" />
                <span className="font-medium">Your Result</span>
                {gamePhase === "cashed_out" && (
                  <Badge className="ml-auto bg-green-500/20 text-green-600">
                    <Check className="h-3 w-3 mr-1" />
                    Win
                  </Badge>
                )}
              </div>
              {gamePhase === "cashed_out" && cashedOutAt ? (
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-cashout-multiplier">
                    {formatMultiplier(cashedOutAt)}
                  </p>
                  <p className="text-sm text-green-600">
                    +{calculatePotentialWinnings(stake, cashedOutAt).toLocaleString()} tokens
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-red-500" data-testid="text-lost">
                    {formatMultiplier(crashPoint || 1)}
                  </p>
                  <p className="text-sm text-red-500">
                    -{stake.toLocaleString()} tokens
                  </p>
                </div>
              )}
            </Card>
            
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Other Players</span>
              </div>
              <FakePlayersList 
                players={fakePlayers} 
                currentMultiplier={crashPoint || 1}
                gamePhase={gamePhase}
              />
            </Card>
          </div>

          {crashPoint && crashSeed && (
            <ProvablyFairReveal seed={crashSeed} crashPoint={crashPoint} />
          )}

          {crashHistory.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <History className="h-4 w-4 text-muted-foreground" />
                Recent Crashes
              </div>
              <div className="flex flex-wrap gap-2">
                {crashHistory.slice(0, 10).map((item) => (
                  <Badge
                    key={item.id}
                    className={getCrashPointColor(item.crashPoint)}
                    data-testid={`badge-history-${item.id}`}
                  >
                    {formatMultiplier(item.crashPoint)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <StatsPanel 
            stats={gameStats} 
            isOpen={statsOpen} 
            onToggle={() => setStatsOpen(!statsOpen)} 
          />

          <div className="flex gap-3">
            <Button 
              onClick={resetGame} 
              variant="outline"
              className="flex-1"
              size="lg"
              data-testid="button-play-again"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Play Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
