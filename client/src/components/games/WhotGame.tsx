import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  RotateCcw, 
  Trophy, 
  Bot, 
  User, 
  Play,
  Spade,
  Hand,
  AlertCircle,
  Sparkles,
  Crown,
  Star,
  Circle,
  Triangle,
  Square,
  Plus,
  Volume2,
  VolumeX,
  History,
  ChevronDown,
  Zap
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from "@/lib/haptics";

interface WhotGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
}

type Shape = "circle" | "triangle" | "cross" | "square" | "star" | "whot";
type Player = "player" | "ai";
type GamePhase = "ready" | "playing" | "finished";
type WhotSoundType = 'cardPlay' | 'cardDraw' | 'specialCard' | 'whotCard' | 'checkUp' | 'lastCard' | 'victory' | 'defeat' | 'invalidMove' | 'shuffle';

interface WhotCard {
  id: string;
  shape: Shape;
  number: number;
}

interface MoveHistoryItem {
  player: Player;
  cardId: string;
  cardNumber: number;
  cardShape: Shape;
  action: 'play' | 'draw' | 'checkup';
  timestamp: number;
}

const SHAPES: Shape[] = ["circle", "triangle", "cross", "square", "star"];

const SHAPE_COLORS: Record<Shape, { bg: string; text: string; border: string; glow: string }> = {
  circle: { bg: "bg-red-500", text: "text-red-500", border: "border-red-500", glow: "shadow-red-500/50" },
  triangle: { bg: "bg-blue-500", text: "text-blue-500", border: "border-blue-500", glow: "shadow-blue-500/50" },
  cross: { bg: "bg-yellow-500", text: "text-yellow-500", border: "border-yellow-500", glow: "shadow-yellow-500/50" },
  square: { bg: "bg-green-500", text: "text-green-500", border: "border-green-500", glow: "shadow-green-500/50" },
  star: { bg: "bg-purple-500", text: "text-purple-500", border: "border-purple-500", glow: "shadow-purple-500/50" },
  whot: { bg: "bg-gradient-to-br from-orange-500 to-pink-500", text: "text-orange-500", border: "border-orange-500", glow: "shadow-orange-500/50" },
};

const SHAPE_ICONS: Record<Shape, typeof Circle> = {
  circle: Circle,
  triangle: Triangle,
  cross: Plus,
  square: Square,
  star: Star,
  whot: Sparkles,
};

const SPECIAL_CARDS: Record<number, { name: string; effect: string }> = {
  1: { name: "Hold On", effect: "Blocks the next player" },
  2: { name: "Pick Two", effect: "Next player picks 2 cards" },
  5: { name: "Pick Three", effect: "Next player picks 3 cards" },
  8: { name: "Suspension", effect: "Skip the next player" },
  14: { name: "General Market", effect: "All players pick one card" },
  20: { name: "Whot!", effect: "Wild card - call any shape" },
};

const useGameAudio = () => {
  const audioContext = useRef<AudioContext | null>(null);
  const isMuted = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContext.current;
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    isMuted.current = muted;
  }, []);

  const playSound = useCallback((type: WhotSoundType) => {
    if (isMuted.current) return;
    
    try {
      const ctx = initAudio();
      if (!ctx || ctx.state === 'closed') return;
      
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      switch (type) {
        case 'cardPlay': {
          const bufferSize = ctx.sampleRate * 0.15;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.exp(-progress * 8) * (1 - progress);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.5;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2000, now);
          filter.frequency.exponentialRampToValueAtTime(400, now + 0.15);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.6, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.15);
          break;
        }
        
        case 'cardDraw': {
          const bufferSize = ctx.sampleRate * 0.2;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.sin(progress * Math.PI) * 0.3;
            data[i] = (Math.random() * 2 - 1) * envelope;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(1000, now);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.2);
          break;
        }
        
        case 'specialCard': {
          [0, 0.08, 0.16].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime([600, 800, 1000][i], now + delay);
            osc.frequency.exponentialRampToValueAtTime([800, 1000, 1200][i], now + delay + 0.1);
            gain.gain.setValueAtTime(0.25, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.12);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.12);
          });
          break;
        }
        
        case 'whotCard': {
          const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.2, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.15);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.15);
          });
          break;
        }
        
        case 'checkUp': {
          [0, 0.15].forEach((delay) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(880, now + delay);
            osc.frequency.exponentialRampToValueAtTime(1100, now + delay + 0.1);
            gain.gain.setValueAtTime(0.15, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.12);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.12);
          });
          break;
        }
        
        case 'lastCard': {
          [0, 0.2, 0.4].forEach((delay) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(400, now + delay);
            osc.frequency.exponentialRampToValueAtTime(600, now + delay + 0.15);
            gain.gain.setValueAtTime(0.18, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.18);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.18);
          });
          break;
        }
        
        case 'victory': {
          const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50, 1318.51];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.22, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.18);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.18);
          });
          break;
        }
        
        case 'defeat': {
          const notes = [400, 350, 300, 250, 200];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + i * 0.2);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + i * 0.2 + 0.25);
            gain.gain.setValueAtTime(0.12, now + i * 0.2);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.2 + 0.25);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.2);
            osc.stop(now + i * 0.2 + 0.25);
          });
          break;
        }
        
        case 'invalidMove': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.setValueAtTime(100, now + 0.1);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
        
        case 'shuffle': {
          for (let i = 0; i < 5; i++) {
            const delay = i * 0.05;
            const bufferSize = ctx.sampleRate * 0.08;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let j = 0; j < bufferSize; j++) {
              data[j] = (Math.random() * 2 - 1) * 0.2;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(800 + i * 200, now + delay);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.08);
            noise.connect(filter).connect(gain).connect(ctx.destination);
            noise.start(now + delay);
            noise.stop(now + delay + 0.08);
          }
          break;
        }
      }
    } catch {
    }
  }, [initAudio]);

  return { playSound, initAudio, setMuted, isMuted: isMuted.current };
};

const createDeck = (): WhotCard[] => {
  const deck: WhotCard[] = [];
  let id = 0;
  
  for (const shape of SHAPES) {
    for (let num = 1; num <= 14; num++) {
      deck.push({ id: `${id++}`, shape, number: num });
    }
  }
  
  for (let i = 0; i < 5; i++) {
    deck.push({ id: `${id++}`, shape: "whot", number: 20 });
  }
  
  return deck;
};

const shuffleDeck = (deck: WhotCard[]): WhotCard[] => {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const canPlayCard = (card: WhotCard, topCard: WhotCard, calledShape: Shape | null): boolean => {
  if (card.shape === "whot") return true;
  if (calledShape && card.shape === calledShape) return true;
  if (!calledShape) {
    if (card.shape === topCard.shape) return true;
    if (card.number === topCard.number) return true;
  }
  return false;
};

const getCardDisplayNumber = (num: number): string => {
  if (num === 20) return "W";
  return num.toString();
};

const ConfettiParticle = ({ delay, x }: { delay: number; x: number }) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#FF9F43', '#EE5A24'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-sm"
      style={{ backgroundColor: color, left: `${x}%` }}
      initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{ 
        y: [0, -80, 250], 
        opacity: [1, 1, 0],
        rotate: [0, 180, 360],
        scale: [1, 1.3, 0.4],
        x: [0, (Math.random() - 0.5) * 120, (Math.random() - 0.5) * 180]
      }}
      transition={{ 
        duration: 2.5, 
        delay,
        ease: "easeOut"
      }}
    />
  );
};

const LastCardAnnouncement = ({ player }: { player: Player }) => {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-8 py-4 rounded-2xl shadow-2xl"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ 
          scale: [0, 1.2, 1],
          rotate: [0, 5, -5, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.5, type: "spring" }}
      >
        <p className="text-2xl font-bold text-center">
          {player === "ai" ? "AI says:" : ""}
        </p>
        <motion.p 
          className="text-4xl font-black text-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.3, repeat: 3 }}
        >
          LAST CARD!
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

const CheckUpAnnouncement = ({ player }: { player: Player }) => {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl"
        initial={{ scale: 0, y: 50 }}
        animate={{ 
          scale: [0, 1.15, 1],
          y: [50, 0]
        }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ duration: 0.4, type: "spring" }}
      >
        <motion.p 
          className="text-3xl font-black text-center"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2, repeat: 2 }}
        >
          CHECK UP!
        </motion.p>
        <p className="text-sm text-center mt-1">
          {player === "player" ? "One card left!" : "AI calls Check Up!"}
        </p>
      </motion.div>
    </motion.div>
  );
};

const CardComponent = ({ 
  card, 
  onClick, 
  isPlayable = false, 
  isSelected = false,
  isFaceDown = false,
  isFlipping = false,
  isFlying = false,
  size = "normal"
}: { 
  card: WhotCard; 
  onClick?: () => void; 
  isPlayable?: boolean;
  isSelected?: boolean;
  isFaceDown?: boolean;
  isFlipping?: boolean;
  isFlying?: boolean;
  size?: "small" | "normal" | "large";
}) => {
  const colors = SHAPE_COLORS[card.shape];
  const ShapeIcon = SHAPE_ICONS[card.shape];
  
  const sizeClasses = {
    small: "w-12 h-18 text-xs",
    normal: "w-16 h-24 text-sm",
    large: "w-20 h-30 text-base"
  };
  
  const iconSizes = {
    small: "h-4 w-4",
    normal: "h-6 w-6",
    large: "h-8 w-8"
  };
  
  if (isFaceDown) {
    return (
      <motion.div
        className={`${sizeClasses[size]} rounded-lg bg-gradient-to-br from-green-700 via-green-600 to-green-800 border-2 border-green-500 flex items-center justify-center shadow-lg cursor-pointer`}
        whileHover={{ scale: 1.05 }}
        onClick={onClick}
        animate={isFlipping ? { rotateY: [0, 90] } : {}}
        transition={{ duration: 0.15 }}
      >
        <div className="text-green-300 font-bold text-lg">W</div>
      </motion.div>
    );
  }
  
  const isSpecial = SPECIAL_CARDS[card.number];
  const isWhot = card.shape === "whot";
  
  return (
    <motion.div
      className={`
        ${sizeClasses[size]} rounded-lg bg-white dark:bg-gray-800 border-2 
        ${isPlayable ? `${colors.border} ring-2 ring-offset-2 ring-primary cursor-pointer shadow-lg ${colors.glow}` : 'border-gray-300 dark:border-gray-600'}
        ${isSelected ? 'ring-4 ring-primary scale-110' : ''}
        flex flex-col items-center justify-between p-1.5 shadow-lg relative overflow-hidden
        ${isPlayable ? 'hover:shadow-xl' : 'opacity-70'}
        transition-all duration-200
      `}
      whileHover={isPlayable ? { scale: 1.12, y: -8, zIndex: 50 } : {}}
      whileTap={isPlayable ? { scale: 0.92 } : {}}
      onClick={isPlayable ? onClick : undefined}
      animate={isFlying ? { 
        x: [0, 100], 
        y: [0, -50], 
        scale: [1, 0.8],
        opacity: [1, 0]
      } : isFlipping ? { rotateY: [90, 0] } : {}}
      transition={isFlying ? { duration: 0.3 } : { duration: 0.15 }}
      layout
    >
      <div className={`absolute top-0 left-0 w-full h-1 ${colors.bg}`} />
      
      <div className="flex items-center justify-between w-full px-0.5">
        <span className={`font-bold ${colors.text}`}>
          {getCardDisplayNumber(card.number)}
        </span>
        <ShapeIcon className={`${iconSizes[size]} ${colors.text}`} />
      </div>
      
      <div className="flex-1 flex items-center justify-center">
        <ShapeIcon className={`${size === "small" ? "h-6 w-6" : size === "normal" ? "h-10 w-10" : "h-14 w-14"} ${colors.text}`} />
      </div>
      
      <div className="flex items-center justify-between w-full px-0.5">
        <ShapeIcon className={`${iconSizes[size]} ${colors.text} rotate-180`} />
        <span className={`font-bold ${colors.text} rotate-180`}>
          {getCardDisplayNumber(card.number)}
        </span>
      </div>
      
      {isSpecial && !isWhot && (
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-transparent pointer-events-none"
          animate={{ 
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      
      {isWhot && (
        <motion.div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(45deg, rgba(255,0,0,0.1), rgba(255,165,0,0.1), rgba(255,255,0,0.1), rgba(0,128,0,0.1), rgba(0,0,255,0.1), rgba(75,0,130,0.1), rgba(238,130,238,0.1))',
            backgroundSize: '400% 400%'
          }}
          animate={{ 
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      )}
      
      {isPlayable && (
        <motion.div 
          className="absolute inset-0 rounded-lg pointer-events-none"
          animate={{ 
            boxShadow: ['0 0 5px rgba(255,255,255,0.3)', '0 0 15px rgba(255,255,255,0.6)', '0 0 5px rgba(255,255,255,0.3)'],
          }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};

const ShapeSelector = ({ 
  onSelect, 
  onCancel 
}: { 
  onSelect: (shape: Shape) => void;
  onCancel: () => void;
}) => {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-orange-500" />
            Call a Shape
          </DialogTitle>
          <DialogDescription>
            You played a Whot card! Choose the shape you want to call.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-5 gap-3 py-4">
          {SHAPES.map((shape) => {
            const ShapeIcon = SHAPE_ICONS[shape];
            const colors = SHAPE_COLORS[shape];
            return (
              <motion.button
                key={shape}
                className={`p-4 rounded-lg ${colors.bg} text-white flex flex-col items-center gap-2 shadow-lg`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelect(shape)}
                data-testid={`button-shape-${shape}`}
              >
                <ShapeIcon className="h-8 w-8" />
                <span className="text-xs font-medium capitalize">{shape}</span>
              </motion.button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const CalledShapeIndicator = ({ shape }: { shape: Shape }) => {
  const colors = SHAPE_COLORS[shape];
  const ShapeIcon = SHAPE_ICONS[shape];
  
  return (
    <motion.div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${colors.bg} text-white shadow-lg`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", damping: 12 }}
    >
      <motion.div
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <ShapeIcon className="h-4 w-4" />
      </motion.div>
      <span className="text-xs font-bold capitalize">Called: {shape}</span>
    </motion.div>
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
        <div className="max-h-28 overflow-y-auto mt-2 space-y-1 px-2">
          {recentHistory.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No moves yet</p>
          ) : (
            recentHistory.map((move, index) => {
              const ShapeIcon = SHAPE_ICONS[move.cardShape];
              const colors = SHAPE_COLORS[move.cardShape];
              return (
                <div 
                  key={`${move.timestamp}-${index}`}
                  className="flex items-center gap-2 text-xs p-1.5 rounded bg-muted/50"
                >
                  <Badge variant={move.player === "player" ? "default" : "secondary"} className="text-[10px] px-1.5">
                    {move.player === "player" ? "You" : "AI"}
                  </Badge>
                  {move.action === 'draw' ? (
                    <span className="text-muted-foreground">Drew a card</span>
                  ) : move.action === 'checkup' ? (
                    <span className="text-orange-500 font-medium">Check Up!</span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <span>Played</span>
                      <ShapeIcon className={`h-3 w-3 ${colors.text}`} />
                      <span className={`font-medium ${colors.text}`}>{move.cardNumber}</span>
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const AIThinkingIndicator = ({ isThinking }: { isThinking: boolean }) => {
  if (!isThinking) return null;
  
  return (
    <motion.div 
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <Bot className="h-4 w-4 text-blue-400" />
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
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default function WhotGame({ stake, onGameEnd, isPractice }: WhotGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("ready");
  const [deck, setDeck] = useState<WhotCard[]>([]);
  const [discardPile, setDiscardPile] = useState<WhotCard[]>([]);
  const [playerHand, setPlayerHand] = useState<WhotCard[]>([]);
  const [aiHand, setAiHand] = useState<WhotCard[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player>("player");
  const [calledShape, setCalledShape] = useState<Shape | null>(null);
  const [showShapeSelector, setShowShapeSelector] = useState(false);
  const [pendingWhotCard, setPendingWhotCard] = useState<WhotCard | null>(null);
  const [message, setMessage] = useState("Ready to play Whot!");
  const [winner, setWinner] = useState<Player | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [pendingPickUp, setPendingPickUp] = useState(0);
  const [lastPlayedCard, setLastPlayedCard] = useState<WhotCard | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [checkUpCalled, setCheckUpCalled] = useState(false);
  const [aiCheckUpCalled, setAiCheckUpCalled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showLastCardAnnouncement, setShowLastCardAnnouncement] = useState<Player | null>(null);
  const [showCheckUpAnnouncement, setShowCheckUpAnnouncement] = useState<Player | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [flippingCard, setFlippingCard] = useState<string | null>(null);
  
  const aiTurnRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { playSound, initAudio, setMuted } = useGameAudio();

  useEffect(() => {
    setMuted(!soundEnabled);
  }, [soundEnabled, setMuted]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const addToHistory = useCallback((player: Player, card: WhotCard | null, action: 'play' | 'draw' | 'checkup') => {
    const historyItem: MoveHistoryItem = {
      player,
      cardId: card?.id || '',
      cardNumber: card?.number || 0,
      cardShape: card?.shape || 'whot',
      action,
      timestamp: Date.now()
    };
    setMoveHistory(prev => [...prev, historyItem]);
  }, []);

  const initGame = useCallback(() => {
    initAudio();
    const newDeck = shuffleDeck(createDeck());
    
    const playerCards = newDeck.splice(0, 5);
    const aiCards = newDeck.splice(0, 5);
    
    let startCard = newDeck.shift()!;
    while (startCard.shape === "whot" || SPECIAL_CARDS[startCard.number]) {
      newDeck.push(startCard);
      startCard = newDeck.shift()!;
    }
    
    playSound('shuffle');
    
    setDeck(newDeck);
    setDiscardPile([startCard]);
    setPlayerHand(playerCards);
    setAiHand(aiCards);
    setCurrentPlayer("player");
    setCalledShape(null);
    setShowShapeSelector(false);
    setPendingWhotCard(null);
    setMessage("Your turn! Match by shape or number.");
    setWinner(null);
    setIsBlocked(false);
    setPendingPickUp(0);
    setLastPlayedCard(null);
    setIsAiThinking(false);
    setCheckUpCalled(false);
    setAiCheckUpCalled(false);
    setMoveHistory([]);
    setShowLastCardAnnouncement(null);
    setShowCheckUpAnnouncement(null);
    setShowConfetti(false);
    setGamePhase("playing");
    aiTurnRef.current = false;
  }, [initAudio, playSound]);

  const drawCard = useCallback((count: number = 1): WhotCard[] => {
    const drawnCards: WhotCard[] = [];
    let currentDeck = [...deck];
    let currentDiscard = [...discardPile];
    
    for (let i = 0; i < count; i++) {
      if (currentDeck.length === 0) {
        if (currentDiscard.length <= 1) break;
        const topCard = currentDiscard.pop()!;
        currentDeck = shuffleDeck(currentDiscard);
        currentDiscard = [topCard];
        playSound('shuffle');
      }
      
      const card = currentDeck.shift();
      if (card) {
        drawnCards.push(card);
        setFlippingCard(card.id);
        setTimeout(() => setFlippingCard(null), 300);
      }
    }
    
    setDeck(currentDeck);
    setDiscardPile(currentDiscard);
    return drawnCards;
  }, [deck, discardPile, playSound]);

  const checkWinner = useCallback((player: Player, hand: WhotCard[]) => {
    if (hand.length === 0) {
      setWinner(player);
      setGamePhase("finished");
      const won = player === "player";
      
      if (won) {
        playSound('victory');
        hapticSuccess();
        setShowConfetti(true);
      } else {
        playSound('defeat');
        hapticError();
      }
      
      onGameEnd(won, won ? 100 : 0);
      return true;
    }
    return false;
  }, [onGameEnd, playSound]);

  const applySpecialEffect = useCallback((card: WhotCard, playedBy: Player) => {
    const opponent = playedBy === "player" ? "ai" : "player";
    
    playSound('specialCard');
    hapticFeedback('heavy');
    
    switch (card.number) {
      case 1:
        setIsBlocked(true);
        setMessage(`${playedBy === "player" ? "AI" : "You"} blocked! ${playedBy === "player" ? "You play" : "AI plays"} again.`);
        break;
      case 2:
        setPendingPickUp(prev => prev + 2);
        setMessage(`${opponent === "player" ? "You" : "AI"} must pick 2 cards or play a 2!`);
        break;
      case 5:
        setPendingPickUp(prev => prev + 3);
        setMessage(`${opponent === "player" ? "You" : "AI"} must pick 3 cards or play a 5!`);
        break;
      case 8:
        setIsBlocked(true);
        setMessage(`${opponent === "player" ? "You are" : "AI is"} suspended! Turn skipped.`);
        break;
      case 14:
        const playerPickup = drawCard(1);
        const aiPickup = drawCard(1);
        if (playedBy === "player") {
          setAiHand(prev => [...prev, ...aiPickup]);
        } else {
          setPlayerHand(prev => [...prev, ...playerPickup]);
        }
        setMessage("General Market! Everyone picks a card.");
        break;
    }
  }, [drawCard, playSound]);

  const playCard = useCallback((card: WhotCard, player: Player) => {
    if (player === "player") {
      setPlayerHand(prev => prev.filter(c => c.id !== card.id));
    } else {
      setAiHand(prev => prev.filter(c => c.id !== card.id));
    }
    
    setDiscardPile(prev => [...prev, card]);
    setLastPlayedCard(card);
    setCalledShape(null);
    addToHistory(player, card, 'play');
    
    if (card.shape === "whot") {
      playSound('whotCard');
      hapticFeedback('heavy');
      
      if (player === "player") {
        setPendingWhotCard(card);
        setShowShapeSelector(true);
      } else {
        const aiCards = player === "ai" ? aiHand.filter(c => c.id !== card.id) : aiHand;
        const shapeCounts: Record<Shape, number> = { circle: 0, triangle: 0, cross: 0, square: 0, star: 0, whot: 0 };
        aiCards.forEach(c => {
          if (c.shape !== "whot") shapeCounts[c.shape]++;
        });
        
        let bestShape: Shape = "circle";
        let maxCount = 0;
        SHAPES.forEach(s => {
          if (shapeCounts[s] > maxCount) {
            maxCount = shapeCounts[s];
            bestShape = s;
          }
        });
        
        if (maxCount === 0) {
          bestShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        }
        
        setCalledShape(bestShape);
        setMessage(`AI called ${bestShape}!`);
      }
    } else if (SPECIAL_CARDS[card.number] && card.number !== 20) {
      applySpecialEffect(card, player);
    } else {
      playSound('cardPlay');
      hapticFeedback('medium');
    }
    
    setPendingPickUp(0);
  }, [addToHistory, applySpecialEffect, playSound, aiHand]);

  const handleShapeSelection = useCallback((shape: Shape) => {
    setShowShapeSelector(false);
    setCalledShape(shape);
    setPendingWhotCard(null);
    setMessage(`You called ${shape}!`);
    
    const updatedHand = playerHand.filter(c => c.id !== pendingWhotCard?.id);
    if (checkWinner("player", updatedHand)) return;
    
    if (!isBlocked) {
      setCurrentPlayer("ai");
    } else {
      setIsBlocked(false);
    }
  }, [playerHand, pendingWhotCard, isBlocked, checkWinner]);

  const handlePlayerCardClick = useCallback((card: WhotCard) => {
    if (gamePhase !== "playing" || currentPlayer !== "player" || isAiThinking) return;
    
    const topCard = discardPile[discardPile.length - 1];
    
    if (pendingPickUp > 0) {
      if ((card.number === 2 && pendingPickUp <= 4) || (card.number === 5 && pendingPickUp <= 6)) {
        playCard(card, "player");
        const updatedHand = playerHand.filter(c => c.id !== card.id);
        if (checkWinner("player", updatedHand)) return;
        setCurrentPlayer("ai");
        return;
      } else {
        playSound('invalidMove');
        hapticError();
        setMessage("You must play a matching pick card or draw!");
        return;
      }
    }
    
    if (!canPlayCard(card, topCard, calledShape)) {
      playSound('invalidMove');
      hapticError();
      setMessage("Invalid move! Match by shape or number.");
      return;
    }
    
    if (playerHand.length === 2 && !checkUpCalled) {
      playSound('invalidMove');
      hapticError();
      setMessage("You must call 'Check Up' before playing second-to-last card!");
      
      const drawnCards = drawCard(2);
      if (drawnCards.length > 0) {
        setPlayerHand(prev => [...prev, ...drawnCards]);
        playSound('cardDraw');
      }
      return;
    }
    
    playCard(card, "player");
    
    if (card.shape === "whot") return;
    
    const updatedHand = playerHand.filter(c => c.id !== card.id);
    
    if (updatedHand.length === 1 && !showLastCardAnnouncement) {
      playSound('lastCard');
      setShowLastCardAnnouncement("player");
      setTimeout(() => setShowLastCardAnnouncement(null), 1500);
    }
    
    if (checkWinner("player", updatedHand)) return;
    
    setCheckUpCalled(false);
    
    if (!isBlocked && !SPECIAL_CARDS[card.number]) {
      setCurrentPlayer("ai");
      setMessage("AI's turn...");
    } else if (isBlocked) {
      setIsBlocked(false);
      setMessage("Your turn again!");
    }
  }, [gamePhase, currentPlayer, isAiThinking, discardPile, pendingPickUp, calledShape, playerHand, checkUpCalled, playCard, checkWinner, isBlocked, playSound, drawCard, showLastCardAnnouncement]);

  const handlePlayerDraw = useCallback(() => {
    if (gamePhase !== "playing" || currentPlayer !== "player" || isAiThinking) return;
    
    const count = pendingPickUp > 0 ? pendingPickUp : 1;
    const drawnCards = drawCard(count);
    
    if (drawnCards.length > 0) {
      setPlayerHand(prev => [...prev, ...drawnCards]);
      playSound('cardDraw');
      hapticFeedback('light');
      setMessage(`You picked ${drawnCards.length} card(s).`);
      setPendingPickUp(0);
      addToHistory("player", drawnCards[0], 'draw');
      
      if (!isBlocked) {
        setCurrentPlayer("ai");
      } else {
        setIsBlocked(false);
      }
    }
  }, [gamePhase, currentPlayer, isAiThinking, pendingPickUp, drawCard, isBlocked, playSound, addToHistory]);

  const handleCheckUp = useCallback(() => {
    if (playerHand.length === 2 && !checkUpCalled) {
      setCheckUpCalled(true);
      playSound('checkUp');
      hapticNotification();
      setMessage("Check Up! One card left after this!");
      addToHistory("player", null, 'checkup');
      
      setShowCheckUpAnnouncement("player");
      setTimeout(() => setShowCheckUpAnnouncement(null), 1200);
    }
  }, [playerHand.length, checkUpCalled, playSound, addToHistory]);

  const getAIThinkingTime = useCallback((complexity: 'simple' | 'medium' | 'complex'): number => {
    const base = { simple: 800, medium: 1200, complex: 1800 };
    const variance = Math.random() * 400 - 200;
    return base[complexity] + variance;
  }, []);

  const selectAICard = useCallback((playableCards: WhotCard[], allCards: WhotCard[], topCard: WhotCard, currentCalledShape: Shape | null, playerCardCount: number): { card: WhotCard; complexity: 'simple' | 'medium' | 'complex' } => {
    const whotCards = playableCards.filter(c => c.shape === "whot");
    const specialCards = playableCards.filter(c => SPECIAL_CARDS[c.number] && c.shape !== "whot");
    const normalCards = playableCards.filter(c => !SPECIAL_CARDS[c.number] && c.shape !== "whot");
    
    if (currentCalledShape) {
      const matchingShape = normalCards.filter(c => c.shape === currentCalledShape);
      if (matchingShape.length > 0) {
        return { card: matchingShape[0], complexity: 'simple' };
      }
    }
    
    if (playerCardCount <= 2) {
      const holdOnCards = specialCards.filter(c => c.number === 1);
      if (holdOnCards.length > 0) {
        return { card: holdOnCards[0], complexity: 'complex' };
      }
      
      const pickCards = specialCards.filter(c => c.number === 2 || c.number === 5);
      if (pickCards.length > 0) {
        return { card: pickCards[0], complexity: 'complex' };
      }
    }
    
    if (allCards.length <= 3) {
      if (normalCards.length > 0) {
        return { card: normalCards[0], complexity: 'medium' };
      }
      if (specialCards.length > 0 && specialCards[0].shape !== "whot") {
        return { card: specialCards[0], complexity: 'medium' };
      }
    }
    
    if (normalCards.length === 0 && specialCards.length === 0 && whotCards.length > 0) {
      return { card: whotCards[0], complexity: 'complex' };
    }
    
    if (normalCards.length > 0) {
      const shapeCounts: Record<Shape, number> = { circle: 0, triangle: 0, cross: 0, square: 0, star: 0, whot: 0 };
      allCards.forEach(c => {
        if (c.shape !== "whot") shapeCounts[c.shape]++;
      });
      
      const sortedByShape = [...normalCards].sort((a, b) => {
        return shapeCounts[b.shape] - shapeCounts[a.shape];
      });
      
      if (sortedByShape.length > 0) {
        return { card: sortedByShape[0], complexity: 'medium' };
      }
    }
    
    if (specialCards.length > 0 && Math.random() > 0.4) {
      const pickCards = specialCards.filter(c => c.number === 2 || c.number === 5);
      if (pickCards.length > 0 && Math.random() > 0.5) {
        return { card: pickCards[0], complexity: 'complex' };
      }
      return { card: specialCards[Math.floor(Math.random() * specialCards.length)], complexity: 'complex' };
    }
    
    return { card: playableCards[Math.floor(Math.random() * playableCards.length)], complexity: 'simple' };
  }, []);

  useEffect(() => {
    if (gamePhase !== "playing" || currentPlayer !== "ai" || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    setIsAiThinking(true);
    
    const topCard = discardPile[discardPile.length - 1];
    
    let thinkingTime = getAIThinkingTime('simple');
    
    if (pendingPickUp > 0) {
      const counterCard = aiHand.find(c => 
        (c.number === 2 && pendingPickUp <= 4) || 
        (c.number === 5 && pendingPickUp <= 6)
      );
      
      thinkingTime = counterCard ? getAIThinkingTime('complex') : getAIThinkingTime('simple');
    } else {
      const playableCards = aiHand.filter(c => canPlayCard(c, topCard, calledShape));
      if (playableCards.length > 3) {
        thinkingTime = getAIThinkingTime('complex');
      } else if (playableCards.length > 1) {
        thinkingTime = getAIThinkingTime('medium');
      }
    }
    
    timeoutRef.current = setTimeout(() => {
      if (pendingPickUp > 0) {
        const counterCard = aiHand.find(c => 
          (c.number === 2 && pendingPickUp <= 4) || 
          (c.number === 5 && pendingPickUp <= 6)
        );
        
        if (counterCard) {
          playCard(counterCard, "ai");
          const updatedHand = aiHand.filter(c => c.id !== counterCard.id);
          if (checkWinner("ai", updatedHand)) {
            setIsAiThinking(false);
            aiTurnRef.current = false;
            return;
          }
          setCurrentPlayer("player");
          setIsAiThinking(false);
          aiTurnRef.current = false;
          setMessage("Your turn!");
          return;
        } else {
          const drawnCards = drawCard(pendingPickUp);
          setAiHand(prev => [...prev, ...drawnCards]);
          playSound('cardDraw');
          setPendingPickUp(0);
          addToHistory("ai", drawnCards[0], 'draw');
          setMessage(`AI picked ${drawnCards.length} cards. Your turn!`);
          setCurrentPlayer("player");
          setIsAiThinking(false);
          aiTurnRef.current = false;
          return;
        }
      }
      
      const playableCards = aiHand.filter(c => canPlayCard(c, topCard, calledShape));
      
      if (playableCards.length > 0) {
        const { card: cardToPlay } = selectAICard(playableCards, aiHand, topCard, calledShape, playerHand.length);
        
        const updatedHand = aiHand.filter(c => c.id !== cardToPlay.id);
        
        if (updatedHand.length === 1 && !aiCheckUpCalled) {
          setAiCheckUpCalled(true);
          playSound('checkUp');
          addToHistory("ai", null, 'checkup');
          setShowCheckUpAnnouncement("ai");
          
          setTimeout(() => {
            setShowCheckUpAnnouncement(null);
            playCard(cardToPlay, "ai");
            
            if (checkWinner("ai", updatedHand)) {
              setIsAiThinking(false);
              aiTurnRef.current = false;
              return;
            }
            
            if (updatedHand.length === 1) {
              playSound('lastCard');
              setShowLastCardAnnouncement("ai");
              setTimeout(() => setShowLastCardAnnouncement(null), 1500);
            }
            
            if (cardToPlay.shape === "whot") {
              timeoutRef.current = setTimeout(() => {
                if (!isBlocked) {
                  setCurrentPlayer("player");
                  setMessage("Your turn!");
                } else {
                  setIsBlocked(false);
                }
                setIsAiThinking(false);
                aiTurnRef.current = false;
              }, 500);
              return;
            }
            
            if (!isBlocked && !SPECIAL_CARDS[cardToPlay.number]) {
              setCurrentPlayer("player");
              setMessage("Your turn!");
            } else if (isBlocked) {
              setIsBlocked(false);
              setMessage("AI plays again!");
              aiTurnRef.current = false;
              timeoutRef.current = setTimeout(() => {
                setCurrentPlayer("ai");
              }, 500);
              setIsAiThinking(false);
              return;
            }
            
            setIsAiThinking(false);
            aiTurnRef.current = false;
          }, 1200);
          return;
        }
        
        playCard(cardToPlay, "ai");
        
        if (checkWinner("ai", updatedHand)) {
          setIsAiThinking(false);
          aiTurnRef.current = false;
          return;
        }
        
        if (updatedHand.length === 1) {
          playSound('lastCard');
          setShowLastCardAnnouncement("ai");
          setTimeout(() => setShowLastCardAnnouncement(null), 1500);
        }
        
        if (cardToPlay.shape === "whot") {
          timeoutRef.current = setTimeout(() => {
            if (!isBlocked) {
              setCurrentPlayer("player");
              setMessage("Your turn!");
            } else {
              setIsBlocked(false);
            }
            setIsAiThinking(false);
            aiTurnRef.current = false;
          }, 500);
          return;
        }
        
        if (!isBlocked && !SPECIAL_CARDS[cardToPlay.number]) {
          setCurrentPlayer("player");
          setMessage("Your turn!");
        } else if (isBlocked) {
          setIsBlocked(false);
          setMessage("AI plays again!");
          aiTurnRef.current = false;
          timeoutRef.current = setTimeout(() => {
            setCurrentPlayer("ai");
          }, 500);
          setIsAiThinking(false);
          return;
        }
      } else {
        const drawnCards = drawCard(1);
        if (drawnCards.length > 0) {
          setAiHand(prev => [...prev, ...drawnCards]);
          playSound('cardDraw');
          addToHistory("ai", drawnCards[0], 'draw');
          setMessage("AI picked a card. Your turn!");
        }
        setCurrentPlayer("player");
      }
      
      setIsAiThinking(false);
      aiTurnRef.current = false;
    }, thinkingTime);
  }, [gamePhase, currentPlayer, discardPile, aiHand, calledShape, pendingPickUp, isBlocked, playCard, drawCard, checkWinner, playSound, addToHistory, getAIThinkingTime, selectAICard, playerHand.length, aiCheckUpCalled]);

  const resetGame = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    aiTurnRef.current = false;
    setGamePhase("ready");
    setShowConfetti(false);
  }, []);

  const topCard = discardPile[discardPile.length - 1];
  
  const playablePlayerCards = useMemo(() => {
    if (!topCard) return [];
    return playerHand.filter(card => {
      if (pendingPickUp > 0) {
        return (card.number === 2 && pendingPickUp <= 4) || (card.number === 5 && pendingPickUp <= 6);
      }
      return canPlayCard(card, topCard, calledShape);
    });
  }, [playerHand, topCard, pendingPickUp, calledShape]);

  const confettiParticles = useMemo(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      delay: Math.random() * 0.5,
      x: Math.random() * 100
    }));
  }, []);

  if (gamePhase === "ready") {
    return (
      <Card className="overflow-visible">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <Spade className="h-6 w-6 text-orange-500" />
            Whot Card Game
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="relative mx-auto w-32 h-32 mb-4">
              <motion.div
                animate={{ 
                  rotateY: [0, 180, 360],
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-full h-full rounded-xl bg-gradient-to-br from-green-600 via-green-500 to-green-700 flex items-center justify-center shadow-2xl border-4 border-green-400"
              >
                <span className="text-4xl font-bold text-white">W</span>
              </motion.div>
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity 
                }}
                className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center shadow-lg"
              >
                <Crown className="h-5 w-5 text-white" />
              </motion.div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold">Nigerian Whot</h3>
              <p className="text-sm text-muted-foreground mt-1">
                The classic Nigerian card game! Match by shape or number.
              </p>
            </div>
          </motion.div>

          <div className="space-y-3 p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium text-sm">Game Rules:</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex items-center gap-2">
                <Circle className="h-3 w-3 text-red-500" />
                Match cards by shape or number
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-3 w-3 text-orange-500" />
                Whot cards are wild - call any shape!
              </li>
              <li className="flex items-center gap-2">
                <Hand className="h-3 w-3 text-blue-500" />
                Special cards: 1 (Hold), 2 (Pick 2), 5 (Pick 3), 8 (Skip), 14 (Market)
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-3 w-3 text-yellow-500" />
                Call "Check Up" when you have 2 cards left!
              </li>
              <li className="flex items-center gap-2">
                <Trophy className="h-3 w-3 text-yellow-500" />
                First to empty their hand wins!
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 rounded-lg bg-blue-500/10">
              <User className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <p className="text-sm font-medium">You</p>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10">
              <Bot className="h-5 w-5 mx-auto mb-1 text-red-500" />
              <p className="text-sm font-medium">AI Opponent</p>
            </div>
          </div>

          {!isPractice && stake > 0 && (
            <div className="text-center p-3 rounded-lg bg-green-500/10">
              <p className="text-sm text-muted-foreground">Stake</p>
              <p className="text-lg font-bold text-green-600">{stake.toLocaleString()} tokens</p>
            </div>
          )}

          <Button 
            onClick={initGame} 
            className="w-full" 
            size="lg"
            data-testid="button-start-whot"
          >
            <Play className="h-5 w-5 mr-2" />
            Start Game
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gamePhase === "finished") {
    return (
      <Card className="overflow-visible relative">
        {showConfetti && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {confettiParticles.map(p => (
              <ConfettiParticle key={p.id} delay={p.delay} x={p.x} />
            ))}
          </div>
        )}
        <CardContent className="py-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-center space-y-6"
          >
            <motion.div
              animate={{ 
                rotate: winner === "player" ? [0, 10, -10, 0] : 0,
                scale: winner === "player" ? [1, 1.1, 1] : 1
              }}
              transition={{ duration: 0.5, repeat: winner === "player" ? Infinity : 0, repeatDelay: 1 }}
              className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                winner === "player" 
                  ? "bg-gradient-to-br from-yellow-400 to-orange-500" 
                  : "bg-gradient-to-br from-gray-400 to-gray-600"
              }`}
            >
              <Trophy className={`h-12 w-12 ${winner === "player" ? "text-white" : "text-gray-300"}`} />
            </motion.div>
            
            <div>
              <h2 className="text-2xl font-bold">
                {winner === "player" ? "You Won!" : "AI Wins!"}
              </h2>
              <p className="text-muted-foreground mt-1">
                {winner === "player" 
                  ? "Congratulations! You emptied your hand first!" 
                  : "The AI emptied their hand first. Better luck next time!"}
              </p>
            </div>

            {!isPractice && stake > 0 && (
              <div className={`p-4 rounded-lg ${winner === "player" ? "bg-green-500/10" : "bg-red-500/10"}`}>
                <p className="text-sm text-muted-foreground">
                  {winner === "player" ? "You won" : "You lost"}
                </p>
                <p className={`text-xl font-bold ${winner === "player" ? "text-green-600" : "text-red-600"}`}>
                  {winner === "player" ? "+" : "-"}{stake.toLocaleString()} tokens
                </p>
              </div>
            )}

            <Button 
              onClick={resetGame} 
              size="lg"
              data-testid="button-play-again"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Play Again
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {showLastCardAnnouncement && (
          <LastCardAnnouncement player={showLastCardAnnouncement} />
        )}
        {showCheckUpAnnouncement && (
          <CheckUpAnnouncement player={showCheckUpAnnouncement} />
        )}
      </AnimatePresence>
      
      {showShapeSelector && (
        <ShapeSelector 
          onSelect={handleShapeSelection}
          onCancel={() => setShowShapeSelector(false)}
        />
      )}
      
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Badge 
          variant={currentPlayer === "ai" ? "default" : "outline"}
          className="flex items-center gap-1"
        >
          <Bot className="h-3 w-3" />
          AI: {aiHand.length} cards
        </Badge>
        
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {isAiThinking && <AIThinkingIndicator isThinking={isAiThinking} />}
          </AnimatePresence>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSoundEnabled(!soundEnabled)}
            data-testid="button-toggle-sound"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <Badge 
          variant={currentPlayer === "player" ? "default" : "outline"}
          className="flex items-center gap-1"
        >
          <User className="h-3 w-3" />
          You: {playerHand.length} cards
        </Badge>
      </div>
      
      <div className="text-center">
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">AI Hand</span>
          {aiHand.length === 1 && (
            <Badge className="bg-orange-500 animate-pulse">Last Card!</Badge>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {aiHand.map((_, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="w-8 h-12 rounded bg-gradient-to-br from-green-700 to-green-800 border border-green-500"
            />
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-center gap-6">
        <div className="text-center">
          <p className="text-xs text-muted-foreground mb-2">Deck ({deck.length})</p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer"
            onClick={handlePlayerDraw}
          >
            <div className="relative">
              {deck.length > 2 && (
                <div className="absolute -top-1 -left-1 w-16 h-24 rounded-lg bg-gradient-to-br from-green-800 to-green-900 border-2 border-green-600" />
              )}
              {deck.length > 1 && (
                <div className="absolute -top-0.5 -left-0.5 w-16 h-24 rounded-lg bg-gradient-to-br from-green-700 to-green-800 border-2 border-green-500" />
              )}
              <div className="relative w-16 h-24 rounded-lg bg-gradient-to-br from-green-600 to-green-700 border-2 border-green-400 flex items-center justify-center shadow-lg">
                <span className="text-2xl font-bold text-green-200">W</span>
              </div>
            </div>
          </motion.div>
          <p className="text-xs text-muted-foreground mt-1">Click to draw</p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <p className="text-xs text-muted-foreground">Discard Pile</p>
            {calledShape && <CalledShapeIndicator shape={calledShape} />}
          </div>
          <AnimatePresence mode="wait">
            {topCard && (
              <motion.div
                key={topCard.id}
                initial={{ scale: 0, rotate: -180, y: -50 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: "spring", damping: 15 }}
              >
                <CardComponent card={topCard} size="normal" />
              </motion.div>
            )}
          </AnimatePresence>
          {lastPlayedCard && SPECIAL_CARDS[lastPlayedCard.number] && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
            >
              <Badge variant="secondary" className="mt-2">
                {SPECIAL_CARDS[lastPlayedCard.number].name}
              </Badge>
            </motion.div>
          )}
        </div>
      </div>

      {pendingPickUp > 0 && currentPlayer === "player" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30"
        >
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-sm font-medium text-red-500">
            Pick {pendingPickUp} cards or play a counter!
          </span>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={handlePlayerDraw}
            data-testid="button-pick-cards"
          >
            Pick {pendingPickUp}
          </Button>
        </motion.div>
      )}

      {playerHand.length === 2 && !checkUpCalled && currentPlayer === "player" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ 
            opacity: 1, 
            scale: [1, 1.02, 1],
          }}
          transition={{ 
            scale: { duration: 0.5, repeat: Infinity }
          }}
          className="flex items-center justify-center"
        >
          <Button 
            onClick={handleCheckUp}
            variant="default"
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
            size="lg"
            data-testid="button-check-up"
          >
            <Hand className="h-5 w-5 mr-2" />
            CHECK UP!
          </Button>
        </motion.div>
      )}

      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">Your Hand</span>
          {playerHand.length === 1 && (
            <Badge className="bg-orange-500 animate-pulse">Last Card!</Badge>
          )}
          {checkUpCalled && playerHand.length === 2 && (
            <Badge className="bg-green-500">Check Up Called!</Badge>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2 py-2">
          <AnimatePresence>
            {playerHand.map((card, index) => {
              const isPlayable = currentPlayer === "player" && 
                !isAiThinking && 
                playablePlayerCards.some(c => c.id === card.id);
              
              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 50, scale: 0 }}
                  animate={{ 
                    opacity: 1, 
                    y: 0, 
                    scale: 1,
                    rotate: (index - playerHand.length / 2) * 2
                  }}
                  exit={{ opacity: 0, scale: 0, y: -50 }}
                  transition={{ delay: index * 0.03, type: "spring" }}
                  style={{ 
                    marginLeft: index > 0 ? "-8px" : 0,
                    zIndex: index
                  }}
                  whileHover={{ zIndex: 100 }}
                >
                  <CardComponent 
                    card={card} 
                    onClick={() => handlePlayerCardClick(card)}
                    isPlayable={isPlayable}
                    isFlipping={flippingCard === card.id}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        
        {playablePlayerCards.length === 0 && currentPlayer === "player" && pendingPickUp === 0 && (
          <p className="text-center text-sm text-muted-foreground mt-3">
            No playable cards. Draw from the deck!
          </p>
        )}
      </Card>

      <MoveHistoryPanel 
        history={moveHistory}
        isOpen={showHistory}
        onToggle={() => setShowHistory(!showHistory)}
      />

      <div className="flex items-center justify-center">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={resetGame}
          data-testid="button-reset-game"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset Game
        </Button>
      </div>
    </div>
  );
}
