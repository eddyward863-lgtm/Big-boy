import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  RotateCcw, 
  Trophy, 
  Bot, 
  User, 
  Play,
  Circle,
  Crown,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Brain,
  ChevronDown,
  History,
  Settings2,
  LogOut
} from "lucide-react";
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from "@/lib/haptics";

interface AyoOloponGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
  onPlayAgain?: () => void;
  onExit?: () => void;
}

type Player = "player" | "ai";
type GamePhase = "settings" | "playing" | "animating" | "finished";
type AIDifficulty = "easy" | "medium" | "hard";
type SoundType = 'seedDrop' | 'seedPickup' | 'capture' | 'grandSlam' | 'emptyPit' | 'victory' | 'defeat' | 'turnStart' | 'extraTurn';

interface GameState {
  pits: number[];
  playerStore: number;
  aiStore: number;
  currentPlayer: Player;
}

interface MoveHistoryItem {
  player: Player;
  pitIndex: number;
  seedsCaptured: number;
  gotExtraTurn: boolean;
  timestamp: number;
}

interface AnimatingSeed {
  id: number;
  fromPit: number;
  toPit: number;
  delay: number;
}

const PITS_PER_SIDE = 6;
const INITIAL_SEEDS = 4;
const TOTAL_PITS = PITS_PER_SIDE * 2;
const TOTAL_SEEDS = TOTAL_PITS * INITIAL_SEEDS;

const createInitialState = (): GameState => ({
  pits: Array(TOTAL_PITS).fill(INITIAL_SEEDS),
  playerStore: 0,
  aiStore: 0,
  currentPlayer: "player",
});

const useGameAudio = () => {
  const audioContext = useRef<AudioContext | null>(null);
  const isMuted = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContext.current;
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    isMuted.current = muted;
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (isMuted.current) return;
    
    try {
      const ctx = initAudio();
      if (!ctx || ctx.state === 'closed') return;
      
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      switch (type) {
        case 'seedDrop': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(600 + Math.random() * 200, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
          
          const bufferSize = ctx.sampleRate * 0.05;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.1;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.2, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
          noise.connect(noiseGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.05);
          break;
        }
        
        case 'seedPickup': {
          const bufferSize = ctx.sampleRate * 0.15;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            data[i] = (Math.random() * 2 - 1) * Math.sin(progress * Math.PI) * 0.2;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(800, now);
          filter.Q.setValueAtTime(2, now);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.15);
          break;
        }
        
        case 'capture': {
          [0, 0.08, 0.16].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime([500, 600, 700][i], now + delay);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.12);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.12);
          });
          
          const bufferSize = ctx.sampleRate * 0.2;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.15;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.25, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          noise.connect(noiseGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.2);
          break;
        }
        
        case 'grandSlam': {
          const notes = [392, 494, 587, 784, 988, 1175];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.2, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.3);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.3);
          });
          
          const bufferSize = ctx.sampleRate * 0.4;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            data[i] = (Math.random() * 2 - 1) * Math.sin(progress * Math.PI * 2) * 0.1;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.15, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
          noise.connect(noiseGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.4);
          break;
        }
        
        case 'emptyPit': {
          const bufferSize = ctx.sampleRate * 0.2;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            data[i] = (Math.random() * 2 - 1) * (1 - progress) * 0.3;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, now);
          filter.frequency.exponentialRampToValueAtTime(100, now + 0.2);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.2);
          break;
        }
        
        case 'victory': {
          const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.2, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.2);
          });
          break;
        }
        
        case 'defeat': {
          const notes = [400, 350, 300, 250];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + i * 0.2);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + i * 0.2 + 0.25);
            gain.gain.setValueAtTime(0.12, now + i * 0.2);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.2 + 0.25);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.2);
            osc.stop(now + i * 0.2 + 0.25);
          });
          break;
        }
        
        case 'turnStart': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(1000, now + 0.06);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
          break;
        }
        
        case 'extraTurn': {
          [0, 0.1].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime([880, 1100][i], now + delay);
            gain.gain.setValueAtTime(0.12, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.1);
          });
          break;
        }
      }
    } catch (e) {
    }
  }, [initAudio]);

  return { playSound, initAudio, setMuted, isMuted: isMuted.current };
};

const ConfettiParticle = ({ delay, x }: { delay: number; x: number }) => {
  const colors = ['#FFD700', '#FF6B35', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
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
        duration: 2.5, 
        delay,
        ease: "easeOut"
      }}
    />
  );
};

const AIThinkingIndicator = ({ isThinking, difficulty }: { isThinking: boolean; difficulty: AIDifficulty }) => {
  if (!isThinking) return null;
  
  return (
    <motion.div 
      className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <Brain className="h-4 w-4 text-emerald-400" />
      </motion.div>
      <span className="text-xs font-medium text-emerald-400">
        AI thinking ({difficulty})
      </span>
      <div className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1 h-1 bg-emerald-400 rounded-full"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ 
              duration: 0.8, 
              repeat: Infinity, 
              delay: i * 0.2,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

const CaptureAnimation = ({ fromPit, toStore, seedCount, onComplete }: {
  fromPit: number;
  toStore: "player" | "ai";
  seedCount: number;
  onComplete: () => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 600);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const seeds = Array.from({ length: Math.min(seedCount, 8) }, (_, i) => i);
  
  return (
    <div className="absolute inset-0 pointer-events-none z-50">
      {seeds.map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg"
          initial={{ 
            left: `${30 + (fromPit % PITS_PER_SIDE) * 10}%`, 
            top: fromPit < PITS_PER_SIDE ? '60%' : '40%',
            scale: 0.8
          }}
          animate={{ 
            left: toStore === "player" ? '85%' : '15%',
            top: '50%',
            scale: [0.8, 1.2, 0.6],
            opacity: [1, 1, 0]
          }}
          transition={{ 
            duration: 0.5,
            delay: i * 0.05,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
};

const MoveHistoryPanel = ({ history, isOpen, onToggle }: { 
  history: MoveHistoryItem[]; 
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const recentHistory = history.slice(-8).reverse();
  
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-between px-3 py-2 h-auto"
          data-testid="button-toggle-history"
        >
          <span className="flex items-center gap-2 text-xs">
            <History className="h-3 w-3" />
            Move History ({history.length})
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
        <div className="max-h-32 overflow-y-auto mt-2 space-y-1 px-2">
          {recentHistory.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No moves yet</p>
          ) : (
            recentHistory.map((move, index) => (
              <div 
                key={index}
                className={`flex items-center justify-between text-xs p-1.5 rounded ${
                  move.player === "player" 
                    ? "bg-amber-500/10" 
                    : "bg-emerald-500/10"
                }`}
              >
                <span className="flex items-center gap-1">
                  {move.player === "player" ? (
                    <User className="h-3 w-3 text-amber-500" />
                  ) : (
                    <Bot className="h-3 w-3 text-emerald-500" />
                  )}
                  Pit {move.pitIndex + 1}
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  {move.seedsCaptured > 0 && (
                    <Badge variant="secondary" className="text-[10px] px-1 py-0">
                      +{move.seedsCaptured}
                    </Badge>
                  )}
                  {move.gotExtraTurn && (
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      Extra
                    </Badge>
                  )}
                </span>
              </div>
            ))
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const Seed = ({ delay, isAnimating }: { delay: number; isAnimating: boolean }) => {
  return (
    <motion.div
      initial={isAnimating ? { scale: 0, y: -15, opacity: 0 } : { scale: 1 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ 
        delay: delay * 0.06,
        type: "spring",
        stiffness: 500,
        damping: 25
      }}
      className="relative w-2.5 h-2.5"
    >
      <div 
        className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-md"
        style={{
          boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.3)'
        }}
      />
      <div className="absolute inset-0.5 rounded-full bg-gradient-to-br from-amber-200/50 to-transparent" />
    </motion.div>
  );
};

const Pit = ({
  seeds,
  index,
  isPlayable,
  isHighlighted,
  isLastMove,
  onClick,
  isPlayerSide,
  isAnimating,
  isHovered,
  onHover,
  previewPath,
}: {
  seeds: number;
  index: number;
  isPlayable: boolean;
  isHighlighted: boolean;
  isLastMove: boolean;
  onClick?: () => void;
  isPlayerSide: boolean;
  isAnimating?: boolean;
  isHovered?: boolean;
  onHover?: (hovered: boolean) => void;
  previewPath?: number[];
}) => {
  const showPreview = isHovered && previewPath && previewPath.length > 0;
  
  return (
    <motion.button
      className={`
        relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 
        flex items-center justify-center
        transition-all duration-200
        ${isPlayable 
          ? 'cursor-pointer border-amber-500/70' 
          : 'cursor-default border-amber-900/40'
        }
        ${isHighlighted ? 'ring-4 ring-yellow-400/60 border-yellow-400' : ''}
        ${isLastMove ? 'ring-2 ring-blue-400/50' : ''}
        ${isPlayerSide 
          ? 'bg-gradient-to-br from-amber-800/50 via-amber-900/40 to-amber-950/50' 
          : 'bg-gradient-to-br from-emerald-800/40 via-emerald-900/30 to-emerald-950/40'
        }
      `}
      onClick={isPlayable ? onClick : undefined}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      whileHover={isPlayable ? { scale: 1.08, boxShadow: "0 0 20px rgba(217,119,6,0.4)" } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      data-testid={`pit-${index}`}
      disabled={!isPlayable}
      style={{
        boxShadow: isPlayerSide 
          ? 'inset 0 4px 8px rgba(0,0,0,0.4), inset 0 -2px 4px rgba(255,255,255,0.1)'
          : 'inset 0 4px 8px rgba(0,0,0,0.3), inset 0 -2px 4px rgba(255,255,255,0.1)'
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={seeds}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="flex flex-col items-center"
        >
          <div className="flex flex-wrap justify-center gap-0.5 max-w-[42px]">
            {seeds <= 8 ? (
              [...Array(seeds)].map((_, i) => (
                <Seed key={i} delay={i} isAnimating={isAnimating || false} />
              ))
            ) : (
              <span className={`text-lg font-bold drop-shadow-md ${
                isPlayerSide 
                  ? 'text-amber-300' 
                  : 'text-emerald-300'
              }`}>
                {seeds}
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
      
      {isPlayable && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-amber-400/60"
          animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.2, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      
      {showPreview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-medium text-amber-400 whitespace-nowrap"
        >
          {seeds} seeds
        </motion.div>
      )}
      
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground/60 font-medium">
        {index + 1}
      </div>
    </motion.button>
  );
};

const Store = ({
  seeds,
  player,
  isActive,
  isReceiving,
}: {
  seeds: number;
  player: Player;
  isActive: boolean;
  isReceiving?: boolean;
}) => {
  const isPlayerStore = player === "player";
  
  return (
    <motion.div
      className={`
        relative w-18 h-30 sm:w-20 sm:h-36 rounded-full border-2
        flex flex-col items-center justify-center gap-1
        ${isActive ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-amber-900/50'}
        ${isPlayerStore 
          ? 'bg-gradient-to-b from-amber-800/60 via-amber-900/50 to-amber-950/60' 
          : 'bg-gradient-to-b from-emerald-800/50 via-emerald-900/40 to-emerald-950/50'
        }
      `}
      animate={isReceiving ? { scale: [1, 1.05, 1] } : isActive ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: isReceiving ? 0.3 : 1, repeat: isActive && !isReceiving ? Infinity : 0 }}
      data-testid={`store-${player}`}
      style={{
        boxShadow: 'inset 0 6px 12px rgba(0,0,0,0.5), inset 0 -3px 6px rgba(255,255,255,0.1)',
        width: '72px',
        height: '120px'
      }}
    >
      <div className="flex items-center gap-1 mb-1">
        {isPlayerStore ? (
          <User className="h-4 w-4 text-amber-400" />
        ) : (
          <Bot className="h-4 w-4 text-emerald-400" />
        )}
      </div>
      
      <AnimatePresence mode="wait">
        <motion.span
          key={seeds}
          initial={{ scale: 0.5, opacity: 0, y: -10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className={`text-2xl sm:text-3xl font-bold drop-shadow-lg ${
            isPlayerStore 
              ? 'text-amber-300' 
              : 'text-emerald-300'
          }`}
        >
          {seeds}
        </motion.span>
      </AnimatePresence>
      
      <span className="text-[10px] text-muted-foreground/80">
        {isPlayerStore ? "You" : "AI"}
      </span>
      
      {isReceiving && (
        <motion.div
          className="absolute inset-0 rounded-full bg-amber-400/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 0.3 }}
        />
      )}
    </motion.div>
  );
};

const Board = ({
  gameState,
  currentPlayer,
  onPitClick,
  isAnimating,
  lastMovedPit,
  hoveredPit,
  onPitHover,
  previewPaths,
}: {
  gameState: GameState;
  currentPlayer: Player;
  onPitClick: (index: number) => void;
  isAnimating: boolean;
  lastMovedPit: number | null;
  hoveredPit: number | null;
  onPitHover: (index: number | null) => void;
  previewPaths: Map<number, number[]>;
}) => {
  const getPlayablePits = (): number[] => {
    if (isAnimating || currentPlayer !== "player") return [];
    
    const playable: number[] = [];
    for (let i = 0; i < PITS_PER_SIDE; i++) {
      if (gameState.pits[i] > 0) {
        playable.push(i);
      }
    }
    return playable;
  };
  
  const playablePits = getPlayablePits();
  
  const aiPits = gameState.pits.slice(PITS_PER_SIDE).reverse();
  const aiPitIndices = [...Array(PITS_PER_SIDE)].map((_, i) => TOTAL_PITS - 1 - i);
  
  const playerPits = gameState.pits.slice(0, PITS_PER_SIDE);
  const playerPitIndices = [...Array(PITS_PER_SIDE)].map((_, i) => i);
  
  return (
    <div 
      className="relative flex items-center justify-center gap-3 sm:gap-4 p-5 sm:p-6 rounded-2xl border-4 border-amber-900/60"
      data-testid="game-board"
      style={{
        background: 'linear-gradient(145deg, #5D4037 0%, #4E342E 25%, #3E2723 50%, #4E342E 75%, #5D4037 100%)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.3)'
      }}
    >
      <div 
        className="absolute inset-0 rounded-2xl opacity-20"
        style={{
          backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)'
        }}
      />
      
      <Store 
        seeds={gameState.aiStore} 
        player="ai" 
        isActive={currentPlayer === "ai" && !isAnimating}
      />
      
      <div className="flex flex-col gap-4 sm:gap-5 relative z-10">
        <div className="flex gap-2 sm:gap-3">
          {aiPits.map((seeds, visualIndex) => {
            const actualIndex = aiPitIndices[visualIndex];
            return (
              <Pit
                key={actualIndex}
                seeds={seeds}
                index={actualIndex}
                isPlayable={false}
                isHighlighted={false}
                isLastMove={lastMovedPit === actualIndex}
                isPlayerSide={false}
                isAnimating={isAnimating && lastMovedPit === actualIndex}
              />
            );
          })}
        </div>
        
        <div className="h-px bg-gradient-to-r from-transparent via-amber-600/30 to-transparent" />
        
        <div className="flex gap-2 sm:gap-3">
          {playerPits.map((seeds, visualIndex) => {
            const actualIndex = playerPitIndices[visualIndex];
            return (
              <Pit
                key={actualIndex}
                seeds={seeds}
                index={actualIndex}
                isPlayable={playablePits.includes(actualIndex)}
                isHighlighted={hoveredPit === actualIndex}
                isLastMove={lastMovedPit === actualIndex}
                onClick={() => onPitClick(actualIndex)}
                isPlayerSide={true}
                isAnimating={isAnimating && lastMovedPit === actualIndex}
                isHovered={hoveredPit === actualIndex}
                onHover={(hovered) => onPitHover(hovered ? actualIndex : null)}
                previewPath={previewPaths.get(actualIndex)}
              />
            );
          })}
        </div>
      </div>
      
      <Store 
        seeds={gameState.playerStore} 
        player="player" 
        isActive={currentPlayer === "player" && !isAnimating}
      />
    </div>
  );
};

const sowSeeds = (
  state: GameState,
  pitIndex: number,
  player: Player
): { newState: GameState; captured: number; endsInStore: boolean; lastPit: number; visitedPits: number[] } => {
  const newState: GameState = {
    pits: [...state.pits],
    playerStore: state.playerStore,
    aiStore: state.aiStore,
    currentPlayer: state.currentPlayer,
  };
  
  let seeds = newState.pits[pitIndex];
  newState.pits[pitIndex] = 0;
  
  let currentIndex = pitIndex;
  let captured = 0;
  let endsInStore = false;
  let lastPit = pitIndex;
  const visitedPits: number[] = [pitIndex];
  
  while (seeds > 0) {
    currentIndex++;
    
    if (currentIndex === TOTAL_PITS) {
      if (player === "player") {
        newState.playerStore++;
        seeds--;
        visitedPits.push(-1);
        if (seeds === 0) {
          endsInStore = true;
          lastPit = -1;
        }
        continue;
      }
      currentIndex = 0;
    }
    
    if (player === "ai" && currentIndex === 0 && seeds > 0) {
      newState.aiStore++;
      seeds--;
      visitedPits.push(-2);
      if (seeds === 0) {
        endsInStore = true;
        lastPit = -2;
      }
      if (seeds === 0) continue;
    }
    
    if (currentIndex >= TOTAL_PITS) {
      currentIndex = 0;
    }
    
    if (seeds > 0) {
      newState.pits[currentIndex]++;
      seeds--;
      lastPit = currentIndex;
      visitedPits.push(currentIndex);
    }
  }
  
  if (!endsInStore && lastPit >= 0) {
    const isPlayerSide = lastPit < PITS_PER_SIDE;
    const isAiSide = lastPit >= PITS_PER_SIDE;
    
    if (player === "player" && isAiSide) {
      const finalSeeds = newState.pits[lastPit];
      if (finalSeeds === 2 || finalSeeds === 3) {
        captured = finalSeeds;
        newState.playerStore += finalSeeds;
        newState.pits[lastPit] = 0;
        
        let checkPit = lastPit - 1;
        while (checkPit >= PITS_PER_SIDE) {
          const pitSeeds = newState.pits[checkPit];
          if (pitSeeds === 2 || pitSeeds === 3) {
            captured += pitSeeds;
            newState.playerStore += pitSeeds;
            newState.pits[checkPit] = 0;
            checkPit--;
          } else {
            break;
          }
        }
      }
    } else if (player === "ai" && isPlayerSide) {
      const finalSeeds = newState.pits[lastPit];
      if (finalSeeds === 2 || finalSeeds === 3) {
        captured = finalSeeds;
        newState.aiStore += finalSeeds;
        newState.pits[lastPit] = 0;
        
        let checkPit = lastPit + 1;
        while (checkPit < PITS_PER_SIDE) {
          const pitSeeds = newState.pits[checkPit];
          if (pitSeeds === 2 || pitSeeds === 3) {
            captured += pitSeeds;
            newState.aiStore += pitSeeds;
            newState.pits[checkPit] = 0;
            checkPit++;
          } else {
            break;
          }
        }
      }
    }
  }
  
  return { newState, captured, endsInStore, lastPit, visitedPits };
};

const checkGameEnd = (state: GameState): boolean => {
  const playerSideEmpty = state.pits.slice(0, PITS_PER_SIDE).every(p => p === 0);
  const aiSideEmpty = state.pits.slice(PITS_PER_SIDE).every(p => p === 0);
  return playerSideEmpty || aiSideEmpty;
};

const collectRemainingSeeds = (state: GameState): GameState => {
  const newState = { ...state, pits: [...state.pits] };
  
  const playerSideSeeds = newState.pits.slice(0, PITS_PER_SIDE).reduce((a, b) => a + b, 0);
  const aiSideSeeds = newState.pits.slice(PITS_PER_SIDE).reduce((a, b) => a + b, 0);
  
  newState.playerStore += playerSideSeeds;
  newState.aiStore += aiSideSeeds;
  
  for (let i = 0; i < TOTAL_PITS; i++) {
    newState.pits[i] = 0;
  }
  
  return newState;
};

const evaluateState = (state: GameState, player: Player): number => {
  const isAI = player === "ai";
  const myStore = isAI ? state.aiStore : state.playerStore;
  const oppStore = isAI ? state.playerStore : state.aiStore;
  
  let score = (myStore - oppStore) * 10;
  
  const myPits = isAI 
    ? state.pits.slice(PITS_PER_SIDE)
    : state.pits.slice(0, PITS_PER_SIDE);
  const oppPits = isAI 
    ? state.pits.slice(0, PITS_PER_SIDE)
    : state.pits.slice(PITS_PER_SIDE);
  
  const mySideSeeds = myPits.reduce((a, b) => a + b, 0);
  const oppSideSeeds = oppPits.reduce((a, b) => a + b, 0);
  score += (mySideSeeds - oppSideSeeds) * 0.5;
  
  for (let i = 0; i < PITS_PER_SIDE; i++) {
    const pitIndex = isAI ? i + PITS_PER_SIDE : i;
    if (state.pits[pitIndex] > 0) {
      const result = sowSeeds(state, pitIndex, player);
      if (result.endsInStore) {
        score += 5;
      }
      if (result.captured > 0) {
        score += result.captured * 2;
      }
    }
  }
  
  if (myStore > TOTAL_SEEDS / 2) {
    score += 100;
  }
  if (oppStore > TOTAL_SEEDS / 2) {
    score -= 100;
  }
  
  return score;
};

const minimax = (
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: boolean,
  player: Player
): { score: number; move: number } => {
  if (depth === 0 || checkGameEnd(state)) {
    return { score: evaluateState(state, "ai"), move: -1 };
  }
  
  const currentPlayer = maximizingPlayer ? "ai" : "player";
  const startPit = currentPlayer === "ai" ? PITS_PER_SIDE : 0;
  const endPit = currentPlayer === "ai" ? TOTAL_PITS : PITS_PER_SIDE;
  
  const validMoves: number[] = [];
  for (let i = startPit; i < endPit; i++) {
    if (state.pits[i] > 0) {
      validMoves.push(i);
    }
  }
  
  if (validMoves.length === 0) {
    return { score: evaluateState(state, "ai"), move: -1 };
  }
  
  if (maximizingPlayer) {
    let maxScore = -Infinity;
    let bestMove = validMoves[0];
    
    for (const move of validMoves) {
      const result = sowSeeds(state, move, currentPlayer);
      let childScore: number;
      
      if (result.endsInStore) {
        const childResult = minimax(result.newState, depth - 1, alpha, beta, true, player);
        childScore = childResult.score + 3;
      } else {
        const childResult = minimax(result.newState, depth - 1, alpha, beta, false, player);
        childScore = childResult.score;
      }
      
      if (result.captured > 0) {
        childScore += result.captured * 1.5;
      }
      
      if (childScore > maxScore) {
        maxScore = childScore;
        bestMove = move;
      }
      
      alpha = Math.max(alpha, childScore);
      if (beta <= alpha) {
        break;
      }
    }
    
    return { score: maxScore, move: bestMove };
  } else {
    let minScore = Infinity;
    let bestMove = validMoves[0];
    
    for (const move of validMoves) {
      const result = sowSeeds(state, move, currentPlayer);
      let childScore: number;
      
      if (result.endsInStore) {
        const childResult = minimax(result.newState, depth - 1, alpha, beta, false, player);
        childScore = childResult.score - 3;
      } else {
        const childResult = minimax(result.newState, depth - 1, alpha, beta, true, player);
        childScore = childResult.score;
      }
      
      if (result.captured > 0) {
        childScore -= result.captured * 1.5;
      }
      
      if (childScore < minScore) {
        minScore = childScore;
        bestMove = move;
      }
      
      beta = Math.min(beta, childScore);
      if (beta <= alpha) {
        break;
      }
    }
    
    return { score: minScore, move: bestMove };
  }
};

const getAiMove = (state: GameState, difficulty: AIDifficulty): number => {
  const validMoves: number[] = [];
  for (let i = PITS_PER_SIDE; i < TOTAL_PITS; i++) {
    if (state.pits[i] > 0) {
      validMoves.push(i);
    }
  }
  
  if (validMoves.length === 0) return -1;
  
  const depths: Record<AIDifficulty, number> = {
    easy: 2,
    medium: 4,
    hard: 7
  };
  
  const depth = depths[difficulty];
  
  if (difficulty === "easy" && Math.random() < 0.3) {
    return validMoves[Math.floor(Math.random() * validMoves.length)];
  }
  
  const result = minimax(state, depth, -Infinity, Infinity, true, "ai");
  
  if (result.move === -1 || !validMoves.includes(result.move)) {
    return validMoves[0];
  }
  
  return result.move;
};

const getThinkingTime = (difficulty: AIDifficulty): number => {
  const baseTimes: Record<AIDifficulty, [number, number]> = {
    easy: [400, 800],
    medium: [600, 1200],
    hard: [1000, 2000]
  };
  
  const [min, max] = baseTimes[difficulty];
  return min + Math.random() * (max - min);
};

export default function AyoOloponGame({ stake, onGameEnd, isPractice, onPlayAgain, onExit }: AyoOloponGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("settings");
  const [gameState, setGameState] = useState<GameState>(createInitialState());
  const [currentPlayer, setCurrentPlayer] = useState<Player>("player");
  const [message, setMessage] = useState("Click a pit to sow seeds!");
  const [winner, setWinner] = useState<Player | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastMovedPit, setLastMovedPit] = useState<number | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [difficulty, setDifficulty] = useState<AIDifficulty>("medium");
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [hoveredPit, setHoveredPit] = useState<number | null>(null);
  const [captureAnimation, setCaptureAnimation] = useState<{fromPit: number; toStore: Player; seedCount: number} | null>(null);
  
  const aiTurnRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { playSound, initAudio, setMuted } = useGameAudio();

  const previewPaths = useMemo(() => {
    const paths = new Map<number, number[]>();
    if (currentPlayer === "player" && !isAnimating) {
      for (let i = 0; i < PITS_PER_SIDE; i++) {
        if (gameState.pits[i] > 0) {
          const result = sowSeeds(gameState, i, "player");
          paths.set(i, result.visitedPits);
        }
      }
    }
    return paths;
  }, [gameState, currentPlayer, isAnimating]);

  useEffect(() => {
    setMuted(!isSoundEnabled);
  }, [isSoundEnabled, setMuted]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startGame = useCallback(() => {
    initAudio();
    setGameState(createInitialState());
    setCurrentPlayer("player");
    setGamePhase("playing");
    setMessage("Your turn! Click a pit to sow seeds counter-clockwise.");
    setWinner(null);
    setIsAnimating(false);
    setLastMovedPit(null);
    setMoveHistory([]);
    setShowConfetti(false);
    aiTurnRef.current = false;
    playSound('turnStart');
    hapticNotification();
  }, [initAudio, playSound]);

  const endGame = useCallback((finalState: GameState) => {
    const collectedState = collectRemainingSeeds(finalState);
    setGameState(collectedState);
    setGamePhase("finished");
    
    const playerTotal = collectedState.playerStore;
    const aiTotal = collectedState.aiStore;
    
    if (playerTotal > aiTotal) {
      setWinner("player");
      setMessage(`Victory! You captured ${playerTotal} seeds vs AI's ${aiTotal}`);
      setShowConfetti(true);
      playSound('victory');
      hapticSuccess();
      onGameEnd(true, playerTotal * 10);
    } else if (aiTotal > playerTotal) {
      setWinner("ai");
      setMessage(`Defeat! AI captured ${aiTotal} seeds vs your ${playerTotal}`);
      playSound('defeat');
      hapticError();
      onGameEnd(false, 0);
    } else {
      setWinner(null);
      setMessage(`Draw! Both captured ${playerTotal} seeds`);
      onGameEnd(false, playerTotal * 5);
    }
  }, [onGameEnd, playSound]);

  const makeMove = useCallback((pitIndex: number, player: Player) => {
    if (gameState.pits[pitIndex] === 0) {
      playSound('emptyPit');
      hapticFeedback('light');
      return;
    }
    
    playSound('seedPickup');
    hapticFeedback('medium');
    
    setIsAnimating(true);
    setLastMovedPit(pitIndex);
    
    const seedCount = gameState.pits[pitIndex];
    const result = sowSeeds(gameState, pitIndex, player);
    
    let seedDelay = 0;
    result.visitedPits.slice(1).forEach((_, index) => {
      setTimeout(() => {
        playSound('seedDrop');
        hapticFeedback('light');
      }, seedDelay);
      seedDelay += 80;
    });
    
    timeoutRef.current = setTimeout(() => {
      setGameState(result.newState);
      setLastMovedPit(result.lastPit >= 0 ? result.lastPit : null);
      
      const historyItem: MoveHistoryItem = {
        player,
        pitIndex,
        seedsCaptured: result.captured,
        gotExtraTurn: result.endsInStore,
        timestamp: Date.now()
      };
      setMoveHistory(prev => [...prev, historyItem]);
      
      if (result.captured > 0) {
        const isGrandSlam = result.captured >= 6;
        if (isGrandSlam) {
          playSound('grandSlam');
          hapticFeedback('heavy');
          setMessage(`${player === "player" ? "Grand Slam!" : "AI Grand Slam!"} Captured ${result.captured} seeds!`);
        } else {
          playSound('capture');
          hapticFeedback('heavy');
          setMessage(`${player === "player" ? "You" : "AI"} captured ${result.captured} seeds!`);
        }
        
        setCaptureAnimation({
          fromPit: result.lastPit,
          toStore: player,
          seedCount: result.captured
        });
      }
      
      timeoutRef.current = setTimeout(() => {
        setIsAnimating(false);
        setCaptureAnimation(null);
        
        if (checkGameEnd(result.newState)) {
          endGame(result.newState);
          return;
        }
        
        if (result.endsInStore) {
          playSound('extraTurn');
          hapticNotification();
          setMessage(`${player === "player" ? "Extra turn!" : "AI gets another turn!"} Last seed landed in store.`);
          if (player === "ai") {
            aiTurnRef.current = true;
          }
        } else {
          const nextPlayer = player === "player" ? "ai" : "player";
          setCurrentPlayer(nextPlayer);
          
          if (nextPlayer === "player") {
            playSound('turnStart');
            hapticNotification();
            setMessage("Your turn! Click a pit to sow seeds.");
          } else {
            setMessage("AI is thinking...");
            aiTurnRef.current = true;
          }
        }
      }, result.captured > 0 ? 600 : 300);
    }, Math.max(400, seedCount * 60));
  }, [gameState, endGame, playSound]);

  const handlePitClick = useCallback((pitIndex: number) => {
    if (gamePhase !== "playing" || isAnimating) return;
    if (currentPlayer !== "player") return;
    if (pitIndex >= PITS_PER_SIDE) return;
    if (gameState.pits[pitIndex] === 0) {
      playSound('emptyPit');
      hapticFeedback('light');
      setMessage("That pit is empty! Choose another.");
      return;
    }
    
    makeMove(pitIndex, "player");
  }, [gamePhase, isAnimating, currentPlayer, gameState.pits, makeMove, playSound]);

  useEffect(() => {
    if (gamePhase !== "playing") return;
    if (isAnimating) return;
    if (currentPlayer !== "ai") return;
    
    if (!aiTurnRef.current) {
      aiTurnRef.current = true;
    }
    
    setIsAiThinking(true);
    
    const thinkingTime = getThinkingTime(difficulty);
    
    timeoutRef.current = setTimeout(() => {
      const aiMove = getAiMove(gameState, difficulty);
      
      if (aiMove === -1) {
        endGame(gameState);
        setIsAiThinking(false);
        return;
      }
      
      setIsAiThinking(false);
      makeMove(aiMove, "ai");
    }, thinkingTime);
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [gamePhase, isAnimating, currentPlayer, gameState, makeMove, endGame, difficulty]);

  const resetGame = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setGamePhase("settings");
    setGameState(createInitialState());
    setCurrentPlayer("player");
    setWinner(null);
    setIsAnimating(false);
    setLastMovedPit(null);
    setIsAiThinking(false);
    setMoveHistory([]);
    setShowConfetti(false);
    aiTurnRef.current = false;
  }, []);

  const totalSeeds = gameState.pits.reduce((a, b) => a + b, 0) + gameState.playerStore + gameState.aiStore;

  if (gamePhase === "settings") {
    return (
      <div className="w-full max-w-3xl mx-auto space-y-4">
        <Card className="border-2 border-amber-900/30 bg-gradient-to-br from-background via-background to-amber-950/10">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Circle className="h-6 w-6 text-amber-500" />
              Ayo Olopon
              <Badge variant="outline" className="ml-2 text-[10px]">Nigerian Mancala</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <Board
                gameState={gameState}
                currentPlayer="player"
                onPitClick={() => {}}
                isAnimating={false}
                lastMovedPit={null}
                hoveredPit={null}
                onPitHover={() => {}}
                previewPaths={new Map()}
              />
              
              <div className="space-y-2">
                <h3 className="text-lg font-semibold flex items-center justify-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Classic Yoruba Board Game
                </h3>
                <p className="text-sm text-muted-foreground">
                  Outsmart your opponent and capture more seeds!
                </p>
              </div>
            </motion.div>

            <div className="p-4 bg-muted/50 rounded-md space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-500" />
                Ayo Olopon Rules
              </h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 font-bold">1.</span>
                  <span>Pick up all seeds from a pit and sow counter-clockwise, one per pit</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 font-bold">2.</span>
                  <span>Your store is on the right. Seeds dropped there earn you points</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 font-bold">3.</span>
                  <span>Land on opponent's side with 2 or 3 seeds to capture them (and consecutive pits with 2-3)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 font-bold">4.</span>
                  <span>Land your last seed in your store to get an extra turn!</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 font-bold">5.</span>
                  <span>Game ends when one side is empty. Most seeds wins!</span>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/30">
                <div className="flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">AI Difficulty</span>
                </div>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as AIDifficulty)}>
                  <SelectTrigger className="w-32" data-testid="select-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/30">
                <div className="flex items-center gap-2">
                  {isSoundEnabled ? (
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="text-sm font-medium">Sound Effects</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                  data-testid="button-toggle-sound"
                >
                  {isSoundEnabled ? "On" : "Off"}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-amber-500/10 rounded-md border border-amber-500/20">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400">
                  <User className="h-4 w-4" />
                  Your Side
                </div>
                <p className="text-xs text-muted-foreground mt-1">Bottom row + right store</p>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-md border border-emerald-500/20">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  <Bot className="h-4 w-4" />
                  AI Side
                </div>
                <p className="text-xs text-muted-foreground mt-1">Top row + left store</p>
              </div>
            </div>

            {!isPractice && (
              <div className="flex items-center justify-between gap-4 p-3 bg-amber-500/10 rounded-md border border-amber-500/20">
                <span className="text-sm font-medium">Stake Amount</span>
                <Badge variant="secondary" className="bg-amber-500/20" data-testid="badge-stake">
                  {stake.toLocaleString()} tokens
                </Badge>
              </div>
            )}

            <Button 
              onClick={startGame} 
              className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white" 
              size="lg"
              data-testid="button-start-game"
            >
              <Play className="h-5 w-5 mr-2" />
              Start Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "playing" || gamePhase === "animating") {
    return (
      <div className="w-full max-w-3xl mx-auto space-y-4">
        <Card className="border-2 border-amber-900/30 bg-gradient-to-br from-background via-background to-amber-950/10">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Circle className="h-6 w-6 text-amber-500" />
                Ayo Olopon
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                  data-testid="button-toggle-sound-playing"
                >
                  {isSoundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </Button>
                <Badge 
                  className={currentPlayer === "player" 
                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30" 
                    : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  }
                  data-testid="badge-current-player"
                >
                  {currentPlayer === "player" ? (
                    <>
                      <User className="h-3 w-3 mr-1" />
                      Your Turn
                    </>
                  ) : (
                    <>
                      <Bot className="h-3 w-3 mr-1" />
                      AI Turn
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <Board
                gameState={gameState}
                currentPlayer={currentPlayer}
                onPitClick={handlePitClick}
                isAnimating={isAnimating}
                lastMovedPit={lastMovedPit}
                hoveredPit={hoveredPit}
                onPitHover={setHoveredPit}
                previewPaths={previewPaths}
              />
              
              {captureAnimation && (
                <CaptureAnimation
                  fromPit={captureAnimation.fromPit}
                  toStore={captureAnimation.toStore}
                  seedCount={captureAnimation.seedCount}
                  onComplete={() => setCaptureAnimation(null)}
                />
              )}
            </div>

            <div className="flex items-center justify-center">
              <AnimatePresence mode="wait">
                {isAiThinking ? (
                  <AIThinkingIndicator isThinking={true} difficulty={difficulty} />
                ) : (
                  <motion.p
                    key={message}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-sm font-medium text-muted-foreground text-center"
                    data-testid="text-message"
                  >
                    {message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-md">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/20 rounded-md border border-amber-500/20">
                  <User className="h-4 w-4 text-amber-500" />
                  <span className="font-bold text-amber-500" data-testid="text-player-score">
                    {gameState.playerStore}
                  </span>
                </div>
                <span className="text-muted-foreground font-medium">vs</span>
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/20 rounded-md border border-emerald-500/20">
                  <Bot className="h-4 w-4 text-emerald-500" />
                  <span className="font-bold text-emerald-500" data-testid="text-ai-score">
                    {gameState.aiStore}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {totalSeeds} seeds
                </Badge>
                {!isPractice && (
                  <Badge variant="secondary" className="bg-amber-500/10" data-testid="badge-stake-playing">
                    {stake.toLocaleString()} tokens
                  </Badge>
                )}
              </div>
            </div>
            
            <MoveHistoryPanel 
              history={moveHistory} 
              isOpen={isHistoryOpen} 
              onToggle={() => setIsHistoryOpen(!isHistoryOpen)}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const playerTotal = gameState.playerStore;
  const aiTotal = gameState.aiStore;
  const isDraw = playerTotal === aiTotal;
  const playerWon = playerTotal > aiTotal;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4">
      <Card className="border-2 border-amber-900/30 bg-gradient-to-br from-background via-background to-amber-950/10 relative overflow-visible">
        {showConfetti && (
          <div className="absolute inset-x-0 top-0 h-32 overflow-visible pointer-events-none z-50">
            {Array.from({ length: 30 }, (_, i) => (
              <ConfettiParticle 
                key={i} 
                delay={i * 0.05} 
                x={Math.random() * 100} 
              />
            ))}
          </div>
        )}
        
        <CardHeader className="pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Game Over!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Board
            gameState={gameState}
            currentPlayer="player"
            onPitClick={() => {}}
            isAnimating={false}
            lastMovedPit={null}
            hoveredPit={null}
            onPitHover={() => {}}
            previewPaths={new Map()}
          />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-4"
          >
            <AnimatePresence>
              {playerWon && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="flex justify-center"
                >
                  <Crown className="h-16 w-16 text-yellow-500 drop-shadow-lg" />
                </motion.div>
              )}
            </AnimatePresence>

            {playerWon ? (
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-result">
                  Victory!
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `Excellent! You captured ${playerTotal} seeds vs AI's ${aiTotal}`
                    : `You won ${(playerTotal * 10).toLocaleString()} points!`
                  }
                </p>
              </div>
            ) : isDraw ? (
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-muted-foreground" data-testid="text-result">
                  It's a Draw!
                </h3>
                <p className="text-muted-foreground">
                  Both players captured {playerTotal} seeds each
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-result">
                  Defeat
                </h3>
                <p className="text-muted-foreground">
                  {isPractice 
                    ? `AI captured ${aiTotal} seeds vs your ${playerTotal}. Try a different strategy!`
                    : "Better luck next time!"
                  }
                </p>
              </div>
            )}
          </motion.div>

          <div className="flex items-center justify-center gap-8 p-4 bg-muted/30 rounded-md">
            <div className="text-center">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className={`text-4xl font-bold ${playerWon ? 'text-green-500' : 'text-muted-foreground'}`}
              >
                {playerTotal}
              </motion.div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 justify-center mt-1">
                <User className="h-3 w-3" />
                You
              </div>
            </div>
            <div className="text-2xl text-muted-foreground font-bold">vs</div>
            <div className="text-center">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className={`text-4xl font-bold ${!playerWon && !isDraw ? 'text-green-500' : 'text-muted-foreground'}`}
              >
                {aiTotal}
              </motion.div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 justify-center mt-1">
                <Bot className="h-3 w-3" />
                AI ({difficulty})
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            Game played with {moveHistory.length} moves
          </div>

          <div className="flex items-center justify-center gap-3">
            <Button 
              onClick={() => {
                resetGame();
                if (onPlayAgain) onPlayAgain();
              }} 
              data-testid="button-play-again"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Play Again
            </Button>
            {onExit && (
              <Button onClick={onExit} variant="outline" data-testid="button-exit-game">
                <LogOut className="h-4 w-4 mr-2" />
                Exit
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
