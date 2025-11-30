import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, RotateCcw, Trophy, Bot, User, 
  Settings2, Play, Volume2, VolumeX, Brain, ChevronDown, History, Sparkles
} from "lucide-react";
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from "@/lib/haptics";

interface LudoGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
}

type Player = "player" | "ai";
type DiceCount = 1 | 2 | 3;
type GamePhase = "settings" | "playing";
type SoundType = 'dice' | 'move' | 'capture' | 'home' | 'victory' | 'defeat' | 'turnStart' | 'invalid';

interface Token {
  id: number;
  player: Player;
  position: number;
  isHome: boolean;
  isFinished: boolean;
}

interface DiceResult {
  values: number[];
  total: number;
  hasSix: boolean;
}

interface MoveHistoryItem {
  player: Player;
  tokenId: number;
  from: number;
  to: number;
  wasCapture: boolean;
  reachedHome: boolean;
  diceValues: number[];
  timestamp: number;
}

interface LastMoveInfo {
  player: Player;
  tokenId: number;
  description: string;
}

const BOARD_SIZE = 15;
const TOTAL_PATH_LENGTH = 52;
const HOME_STRETCH_LENGTH = 6;
const SAFE_ZONES = [0, 8, 13, 21, 26, 34, 39, 47];

const PLAYER_PATH: { x: number; y: number }[] = [];
const AI_PATH: { x: number; y: number }[] = [];

const generatePaths = () => {
  if (PLAYER_PATH.length > 0) return;
  
  const basePath: { x: number; y: number }[] = [
    { x: 6, y: 13 }, { x: 6, y: 12 }, { x: 6, y: 11 }, { x: 6, y: 10 }, { x: 6, y: 9 },
    { x: 5, y: 8 }, { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 2, y: 8 }, { x: 1, y: 8 }, { x: 0, y: 8 },
    { x: 0, y: 7 },
    { x: 0, y: 6 }, { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 },
    { x: 6, y: 5 }, { x: 6, y: 4 }, { x: 6, y: 3 }, { x: 6, y: 2 }, { x: 6, y: 1 }, { x: 6, y: 0 },
    { x: 7, y: 0 },
    { x: 8, y: 0 }, { x: 8, y: 1 }, { x: 8, y: 2 }, { x: 8, y: 3 }, { x: 8, y: 4 }, { x: 8, y: 5 },
    { x: 9, y: 6 }, { x: 10, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }, { x: 13, y: 6 }, { x: 14, y: 6 },
    { x: 14, y: 7 },
    { x: 14, y: 8 }, { x: 13, y: 8 }, { x: 12, y: 8 }, { x: 11, y: 8 }, { x: 10, y: 8 }, { x: 9, y: 8 },
    { x: 8, y: 9 }, { x: 8, y: 10 }, { x: 8, y: 11 }, { x: 8, y: 12 }, { x: 8, y: 13 }, { x: 8, y: 14 },
    { x: 7, y: 14 },
  ];

  const playerHomeStretch = [
    { x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, { x: 7, y: 10 }, { x: 7, y: 9 }, { x: 7, y: 8 },
  ];

  const aiHomeStretch = [
    { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 7, y: 6 },
  ];

  for (let i = 0; i < basePath.length; i++) {
    PLAYER_PATH.push(basePath[i]);
  }
  for (let i = 0; i < playerHomeStretch.length; i++) {
    PLAYER_PATH.push(playerHomeStretch[i]);
  }

  for (let i = 0; i < basePath.length; i++) {
    AI_PATH.push(basePath[(i + 26) % basePath.length]);
  }
  for (let i = 0; i < aiHomeStretch.length; i++) {
    AI_PATH.push(aiHomeStretch[i]);
  }
};

generatePaths();

const getPlayerHomePositions = (): { x: number; y: number }[] => [
  { x: 2, y: 11 }, { x: 3, y: 11 }, { x: 2, y: 12 }, { x: 3, y: 12 },
];

const getAIHomePositions = (): { x: number; y: number }[] => [
  { x: 11, y: 2 }, { x: 12, y: 2 }, { x: 11, y: 3 }, { x: 12, y: 3 },
];

const secureRandom = (): number => {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] / 0x100000000;
};

const rollSingleDie = (): number => {
  return Math.floor(secureRandom() * 6) + 1;
};

const rollDiceSet = (count: DiceCount): DiceResult => {
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    values.push(rollSingleDie());
  }
  return {
    values,
    total: values.reduce((a, b) => a + b, 0),
    hasSix: values.includes(6),
  };
};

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
        case 'dice': {
          const bufferSize = ctx.sampleRate * 0.3;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.5);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.3;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, now);
          filter.frequency.exponentialRampToValueAtTime(200, now + 0.3);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.3);
          break;
        }
        
        case 'move': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.05);
          break;
        }
        
        case 'capture': {
          [0, 0.1, 0.2].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime([400, 500, 600][i], now + delay);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.15);
          });
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const noiseData = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseData.length; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * 0.3;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuffer;
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.3, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          noise.connect(noiseGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.1);
          break;
        }
        
        case 'home': {
          const notes = [523.25, 659.25, 783.99, 1046.50];
          notes.forEach((freq, i) => {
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
        
        case 'victory': {
          const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.15);
            gain.gain.setValueAtTime(0.25, now + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 0.2);
          });
          break;
        }
        
        case 'defeat': {
          const notes = [400, 350, 300, 250];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + i * 0.25);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + i * 0.25 + 0.3);
            gain.gain.setValueAtTime(0.15, now + i * 0.25);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.25 + 0.3);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.25);
            osc.stop(now + i * 0.25 + 0.3);
          });
          break;
        }
        
        case 'turnStart': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1100, now + 0.08);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }
        
        case 'invalid': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.setValueAtTime(100, now + 0.1);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
      }
    } catch (e) {
    }
  }, [initAudio]);

  return { playSound, initAudio, setMuted };
};

const ConfettiParticle = ({ delay, x }: { delay: number; x: number }) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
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
        duration: 2, 
        delay,
        ease: "easeOut"
      }}
    />
  );
};

const ExplosionParticles = ({ x, y }: { x: number; y: number }) => {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i * 30) * (Math.PI / 180),
    distance: 30 + Math.random() * 20,
    color: ['#FF6B6B', '#FFE66D', '#4ECDC4', '#FF8C42'][i % 4]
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
          transition={{ duration: 0.5, ease: "easeOut" }}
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
};

const AIThinkingIndicator = ({ isThinking }: { isThinking: boolean }) => {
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
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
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
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

const DiceDisplay = ({ values, isRolling }: { values: number[]; isRolling: boolean }) => {
  const icons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
  
  return (
    <div className="flex items-center gap-2">
      {values.map((value, index) => {
        const Icon = icons[value - 1] || Dice1;
        return (
          <motion.div
            key={index}
            className="relative"
            style={{ perspective: 1000 }}
            animate={isRolling ? { 
              rotateX: [0, 180, 360, 540, 720],
              rotateY: [0, 90, 180, 270, 360],
              scale: [1, 1.2, 1, 1.2, 1]
            } : { rotateX: 0, rotateY: 0 }}
            transition={{ 
              duration: 0.6, 
              repeat: isRolling ? Infinity : 0,
              delay: index * 0.1,
              ease: "easeInOut"
            }}
          >
            <motion.div
              className="absolute inset-0 bg-black/20 rounded-lg blur-sm"
              animate={isRolling ? { 
                y: [2, 8, 2],
                opacity: [0.3, 0.1, 0.3]
              } : { y: 4, opacity: 0.2 }}
              transition={{ duration: 0.3, repeat: isRolling ? Infinity : 0 }}
              style={{ transform: 'translateY(4px)' }}
            />
            <div className="relative bg-gradient-to-br from-white to-gray-100 dark:from-gray-200 dark:to-gray-300 rounded-lg p-1 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-lg" />
              <Icon className="h-8 w-8 sm:h-10 sm:w-10 text-gray-800 drop-shadow-sm" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

const MoveHistoryPanel = ({ history, isOpen, onToggle }: { 
  history: MoveHistoryItem[]; 
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const recentHistory = history.slice(-10).reverse();
  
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
                key={move.timestamp}
                className={`text-xs p-2 rounded-md ${
                  move.player === 'player' 
                    ? 'bg-red-50 dark:bg-red-950/30 border-l-2 border-red-400' 
                    : 'bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-400'
                }`}
              >
                <span className="font-medium">
                  {move.player === 'player' ? 'You' : 'AI'}
                </span>
                {' '}moved token {move.tokenId % 4 + 1}
                {move.wasCapture && <span className="text-orange-500 font-medium"> (Captured!)</span>}
                {move.reachedHome && <span className="text-green-500 font-medium"> (Home!)</span>}
                <span className="text-muted-foreground ml-1">
                  [{move.diceValues.join('+')}]
                </span>
              </div>
            ))
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const LastMoveIndicator = ({ lastMove }: { lastMove: LastMoveInfo | null }) => {
  if (!lastMove) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`text-xs px-2 py-1 rounded-md ${
        lastMove.player === 'player' 
          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
      }`}
    >
      Last: {lastMove.description}
    </motion.div>
  );
};

const ProgressBar = ({ playerFinished, aiFinished }: { playerFinished: number; aiFinished: number }) => {
  const playerProgress = (playerFinished / 4) * 100;
  const aiProgress = (aiFinished / 4) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-red-600 dark:text-red-400 w-8">You</span>
        <Progress value={playerProgress} className="flex-1 h-2 bg-red-100 dark:bg-red-950" />
        <span className="text-xs font-medium w-8">{playerFinished}/4</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-blue-600 dark:text-blue-400 w-8">AI</span>
        <Progress value={aiProgress} className="flex-1 h-2 bg-blue-100 dark:bg-blue-950" />
        <span className="text-xs font-medium w-8">{aiFinished}/4</span>
      </div>
    </div>
  );
};

const GameSettings = ({ 
  diceCount, 
  onDiceCountChange, 
  onStartGame 
}: { 
  diceCount: DiceCount; 
  onDiceCountChange: (count: DiceCount) => void;
  onStartGame: () => void;
}) => {
  return (
    <Card className="border-2">
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Settings2 className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl">Game Settings</CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">Configure your Ludo game before starting</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label className="text-base font-semibold">Number of Dice</Label>
          <RadioGroup 
            value={String(diceCount)} 
            onValueChange={(v) => onDiceCountChange(Number(v) as DiceCount)}
            className="grid gap-3"
          >
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(1)}
            >
              <RadioGroupItem value="1" id="dice-1" className="min-w-[20px]" />
              <Label htmlFor="dice-1" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">1 Die (Standard)</p>
                    <p className="text-xs text-muted-foreground">Roll exactly 6 to exit home. Classic rules.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice6 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(2)}
            >
              <RadioGroupItem value="2" id="dice-2" className="min-w-[20px]" />
              <Label htmlFor="dice-2" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">2 Dice</p>
                    <p className="text-xs text-muted-foreground">Roll at least one 6 to exit. Sum for movement.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice5 className="h-6 w-6 text-muted-foreground" />
                    <Dice3 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(3)}
            >
              <RadioGroupItem value="3" id="dice-3" className="min-w-[20px]" />
              <Label htmlFor="dice-3" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">3 Dice</p>
                    <p className="text-xs text-muted-foreground">Even easier exit. Higher sums possible.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice4 className="h-6 w-6 text-muted-foreground" />
                    <Dice2 className="h-6 w-6 text-muted-foreground" />
                    <Dice6 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="pt-4 border-t">
          <Button 
            onClick={onStartGame} 
            className="w-full min-h-[48px]" 
            size="lg"
            data-testid="button-start-ludo"
          >
            <Play className="h-5 w-5 mr-2" />
            Start Game
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default function LudoGame({ stake, onGameEnd, isPractice }: LudoGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("settings");
  const [diceCount, setDiceCount] = useState<DiceCount>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [lastMove, setLastMove] = useState<LastMoveInfo | null>(null);
  const [explosionPos, setExplosionPos] = useState<{ x: number; y: number } | null>(null);
  
  const [tokens, setTokens] = useState<Token[]>([
    { id: 0, player: "player", position: -1, isHome: true, isFinished: false },
    { id: 1, player: "player", position: -1, isHome: true, isFinished: false },
    { id: 2, player: "player", position: -1, isHome: true, isFinished: false },
    { id: 3, player: "player", position: -1, isHome: true, isFinished: false },
    { id: 4, player: "ai", position: -1, isHome: true, isFinished: false },
    { id: 5, player: "ai", position: -1, isHome: true, isFinished: false },
    { id: 6, player: "ai", position: -1, isHome: true, isFinished: false },
    { id: 7, player: "ai", position: -1, isHome: true, isFinished: false },
  ]);
  
  const [currentPlayer, setCurrentPlayer] = useState<Player>("player");
  const [diceResult, setDiceResult] = useState<DiceResult>({ values: [1], total: 1, hasSix: false });
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolled, setHasRolled] = useState(false);
  const [message, setMessage] = useState("Roll the dice to start!");
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);
  const [movableTokens, setMovableTokens] = useState<number[]>([]);
  const [captureAnimation, setCaptureAnimation] = useState<{ x: number; y: number } | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const isProcessingRef = useRef(false);
  const aiTurnRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { playSound, initAudio, setMuted } = useGameAudio();

  useEffect(() => {
    setMuted(isMuted);
  }, [isMuted, setMuted]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getTokensByPlayer = useCallback((player: Player) => {
    return tokens.filter((t) => t.player === player);
  }, [tokens]);

  const checkWinner = useCallback(() => {
    const playerTokens = getTokensByPlayer("player");
    const aiTokens = getTokensByPlayer("ai");
    
    if (playerTokens.every((t) => t.isFinished)) {
      return "player";
    }
    if (aiTokens.every((t) => t.isFinished)) {
      return "ai";
    }
    return null;
  }, [getTokensByPlayer]);

  const canMoveToken = useCallback((token: Token, total: number, hasSix: boolean): boolean => {
    if (token.isFinished) return false;
    
    if (token.isHome) {
      if (diceCount === 1) {
        return total === 6;
      }
      return hasSix;
    }
    
    const newPosition = token.position + total;
    const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
    
    return newPosition <= maxPosition;
  }, [diceCount]);

  const getMovableTokens = useCallback((player: Player, total: number, hasSix: boolean): number[] => {
    return tokens
      .filter((t) => t.player === player && canMoveToken(t, total, hasSix))
      .map((t) => t.id);
  }, [tokens, canMoveToken]);

  const getTokenPosition = useCallback((token: Token): { x: number; y: number } => {
    if (token.isFinished) {
      return { x: 7, y: 7 };
    }
    
    if (token.isHome) {
      const homePositions = token.player === "player" ? getPlayerHomePositions() : getAIHomePositions();
      const homeIndex = token.id % 4;
      return homePositions[homeIndex];
    }
    
    const path = token.player === "player" ? PLAYER_PATH : AI_PATH;
    if (token.position >= 0 && token.position < path.length) {
      return path[token.position];
    }
    
    return { x: 7, y: 7 };
  }, []);

  const isSafeZone = (position: number): boolean => {
    return SAFE_ZONES.includes(position % TOTAL_PATH_LENGTH);
  };

  const calculateAiDelay = useCallback((movable: number[], result: DiceResult): number => {
    const hasMultipleOptions = movable.length > 1;
    const hasCaptureOpportunity = movable.some((id) => {
      const token = tokens.find((t) => t.id === id);
      if (!token || token.isHome) return false;
      
      const newPos = token.position + result.total;
      const path = AI_PATH;
      if (newPos >= path.length) return false;
      
      const targetPos = path[newPos];
      const playerTokens = tokens.filter((t) => t.player === "player" && !t.isHome && !t.isFinished);
      
      return playerTokens.some((pToken) => {
        const pPos = getTokenPosition(pToken);
        return pPos.x === targetPos.x && pPos.y === targetPos.y && !isSafeZone(pToken.position);
      });
    });

    if (hasCaptureOpportunity) {
      return 1500 + Math.random() * 500;
    } else if (hasMultipleOptions) {
      return 1200 + Math.random() * 600;
    }
    return 800 + Math.random() * 400;
  }, [tokens, getTokenPosition]);

  const endTurn = useCallback((gotSix: boolean, currentTurnPlayer: Player) => {
    const newWinner = checkWinner();
    if (newWinner) {
      setWinner(newWinner);
      setGameOver(true);
      
      if (newWinner === "player") {
        playSound('victory');
        hapticSuccess();
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      } else {
        playSound('defeat');
        hapticError();
      }
      
      onGameEnd(newWinner === "player", newWinner === "player" ? 100 : 0);
      isProcessingRef.current = false;
      aiTurnRef.current = false;
      setIsAiThinking(false);
      return;
    }
    
    setHasRolled(false);
    setMovableTokens([]);
    
    if (!gotSix) {
      const nextPlayer = currentTurnPlayer === "player" ? "ai" : "player";
      setCurrentPlayer(nextPlayer);
      if (nextPlayer === "player") {
        aiTurnRef.current = false;
        setIsAiThinking(false);
        playSound('turnStart');
        hapticNotification();
      }
    } else {
      if (currentTurnPlayer === "ai") {
        aiTurnRef.current = false;
      } else {
        playSound('turnStart');
      }
    }
    
    isProcessingRef.current = false;
  }, [checkWinner, onGameEnd, playSound]);

  const moveToken = useCallback((tokenId: number, total: number, hasSix: boolean, diceValues: number[]) => {
    let wasCapture = false;
    let reachedHome = false;
    let fromPos = -1;
    
    setTokens((prevTokens) => {
      const newTokens = [...prevTokens];
      const tokenIndex = newTokens.findIndex((t) => t.id === tokenId);
      if (tokenIndex === -1) return prevTokens;
      
      const token = { ...newTokens[tokenIndex] };
      fromPos = token.position;
      
      if (token.isHome && (diceCount === 1 ? total === 6 : hasSix)) {
        token.isHome = false;
        token.position = 0;
        setMessage(`${token.player === "player" ? "You" : "AI"} brought a token out!`);
        setLastMove({
          player: token.player,
          tokenId: token.id,
          description: `${token.player === "player" ? "You" : "AI"} brought out token ${token.id % 4 + 1}`
        });
        playSound('move');
        hapticFeedback('medium');
      } else if (!token.isHome) {
        token.position += total;
        
        const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
        if (token.position >= maxPosition) {
          token.isFinished = true;
          token.position = maxPosition;
          reachedHome = true;
          setMessage(`${token.player === "player" ? "Your" : "AI's"} token reached home!`);
          setLastMove({
            player: token.player,
            tokenId: token.id,
            description: `${token.player === "player" ? "Your" : "AI's"} token ${token.id % 4 + 1} finished!`
          });
          playSound('home');
          hapticSuccess();
        } else {
          playSound('move');
          hapticFeedback('medium');
          setLastMove({
            player: token.player,
            tokenId: token.id,
            description: `${token.player === "player" ? "You" : "AI"} moved token ${token.id % 4 + 1}`
          });
        }
      }
      
      if (!token.isHome && !token.isFinished && token.position < TOTAL_PATH_LENGTH) {
        const tokenPos = getTokenPosition({ ...token });
        
        newTokens.forEach((otherToken, idx) => {
          if (otherToken.player !== token.player && !otherToken.isHome && !otherToken.isFinished) {
            const otherPos = getTokenPosition(otherToken);
            
            if (tokenPos.x === otherPos.x && tokenPos.y === otherPos.y) {
              if (!isSafeZone(otherToken.position)) {
                newTokens[idx] = { ...otherToken, isHome: true, position: -1 };
                wasCapture = true;
                setCaptureAnimation(otherPos);
                setExplosionPos({ 
                  x: (otherPos.x / BOARD_SIZE) * 100 + 3,
                  y: (otherPos.y / BOARD_SIZE) * 100 + 3
                });
                setTimeout(() => {
                  setCaptureAnimation(null);
                  setExplosionPos(null);
                }, 600);
                setScreenShake(true);
                setTimeout(() => setScreenShake(false), 300);
                setMessage(`${token.player === "player" ? "You" : "AI"} captured an opponent token!`);
                setLastMove({
                  player: token.player,
                  tokenId: token.id,
                  description: `${token.player === "player" ? "You" : "AI"} captured a token!`
                });
                playSound('capture');
                hapticSuccess();
              }
            }
          }
        });
      }
      
      newTokens[tokenIndex] = token;
      return newTokens;
    });

    setMoveHistory(prev => [...prev, {
      player: tokens.find(t => t.id === tokenId)?.player || 'player',
      tokenId,
      from: fromPos,
      to: fromPos + total,
      wasCapture,
      reachedHome,
      diceValues,
      timestamp: Date.now()
    }]);
  }, [diceCount, getTokenPosition, playSound, tokens]);

  const handleTokenClick = useCallback((tokenId: number) => {
    if (!hasRolled || !movableTokens.includes(tokenId) || currentPlayer !== "player" || isProcessingRef.current) {
      if (hasRolled && currentPlayer === "player" && !movableTokens.includes(tokenId)) {
        playSound('invalid');
        hapticError();
      }
      return;
    }
    
    initAudio();
    isProcessingRef.current = true;
    moveToken(tokenId, diceResult.total, diceResult.hasSix, diceResult.values);
    
    timeoutRef.current = setTimeout(() => {
      endTurn(diceResult.hasSix, "player");
    }, 300);
  }, [hasRolled, movableTokens, currentPlayer, diceResult, moveToken, endTurn, playSound, initAudio]);

  const rollDice = useCallback((forPlayer: Player) => {
    if (isRolling || hasRolled || gameOver || isProcessingRef.current) return;
    if (forPlayer !== currentPlayer) return;
    
    initAudio();
    isProcessingRef.current = true;
    setIsRolling(true);
    playSound('dice');
    
    if (forPlayer === 'player') {
      hapticFeedback('heavy');
    }
    
    let rollCount = 0;
    const rollInterval = setInterval(() => {
      const tempResult = rollDiceSet(diceCount);
      setDiceResult(tempResult);
      rollCount++;
      
      if (rollCount >= 10) {
        clearInterval(rollInterval);
        const finalResult = rollDiceSet(diceCount);
        setDiceResult(finalResult);
        setIsRolling(false);
        setHasRolled(true);
        
        if (finalResult.hasSix) {
          setConsecutiveSixes((prev) => {
            if (prev >= 2) {
              setMessage("Three sixes in a row! Turn forfeited.");
              playSound('invalid');
              hapticError();
              timeoutRef.current = setTimeout(() => {
                setHasRolled(false);
                setMovableTokens([]);
                const nextPlayer = forPlayer === "player" ? "ai" : "player";
                setCurrentPlayer(nextPlayer);
                if (nextPlayer === "player") {
                  aiTurnRef.current = false;
                  setIsAiThinking(false);
                  playSound('turnStart');
                  hapticNotification();
                }
                isProcessingRef.current = false;
              }, 1000);
              return 0;
            }
            return prev + 1;
          });
        } else {
          setConsecutiveSixes(0);
        }
        
        const movable = getMovableTokens(forPlayer, finalResult.total, finalResult.hasSix);
        setMovableTokens(movable);
        
        if (movable.length === 0) {
          setMessage(`No valid moves. ${forPlayer === "player" ? "AI's" : "Your"} turn.`);
          playSound('invalid');
          timeoutRef.current = setTimeout(() => {
            endTurn(false, forPlayer);
          }, 1000);
        } else if (forPlayer === "player") {
          if (movable.length === 1) {
            setMessage("Moving your only available token...");
            timeoutRef.current = setTimeout(() => {
              moveToken(movable[0], finalResult.total, finalResult.hasSix, finalResult.values);
              timeoutRef.current = setTimeout(() => {
                endTurn(finalResult.hasSix, "player");
              }, 300);
            }, 500);
          } else {
            setMessage("Click a token to move");
            isProcessingRef.current = false;
          }
        } else {
          setMessage("AI is thinking...");
          isProcessingRef.current = false;
        }
      }
    }, 100);
  }, [isRolling, hasRolled, gameOver, currentPlayer, diceCount, getMovableTokens, moveToken, endTurn, playSound, initAudio]);

  useEffect(() => {
    if (gamePhase !== "playing" || gameOver) return;
    if (currentPlayer !== "ai") return;
    if (!hasRolled || movableTokens.length === 0) return;
    if (isProcessingRef.current || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    isProcessingRef.current = true;
    setIsAiThinking(true);
    
    const savedDiceResult = { ...diceResult };
    const savedMovableTokens = [...movableTokens];
    
    const aiDelay = calculateAiDelay(savedMovableTokens, savedDiceResult);
    
    timeoutRef.current = setTimeout(() => {
      const aiTokensOnBoard = savedMovableTokens.filter((id) => {
        const token = tokens.find((t) => t.id === id);
        return token && !token.isHome;
      });
      
      const aiTokensAtHome = savedMovableTokens.filter((id) => {
        const token = tokens.find((t) => t.id === id);
        return token && token.isHome;
      });
      
      let selectedToken: number;
      
      if (aiTokensOnBoard.length > 0) {
        const playerTokens = tokens.filter((t) => t.player === "player" && !t.isHome && !t.isFinished);
        
        let captureToken: number | null = null;
        for (const tokenId of aiTokensOnBoard) {
          const token = tokens.find((t) => t.id === tokenId);
          if (token) {
            const newPos = token.position + savedDiceResult.total;
            const path = AI_PATH;
            if (newPos < path.length) {
              const targetPos = path[newPos];
              for (const pToken of playerTokens) {
                const pPos = getTokenPosition(pToken);
                if (pPos.x === targetPos.x && pPos.y === targetPos.y && !isSafeZone(pToken.position)) {
                  captureToken = tokenId;
                  break;
                }
              }
            }
          }
        }
        
        if (captureToken !== null) {
          selectedToken = captureToken;
        } else {
          const closestToFinish = aiTokensOnBoard.reduce((closest, id) => {
            const token = tokens.find((t) => t.id === id);
            const closestToken = tokens.find((t) => t.id === closest);
            if (!token || !closestToken) return closest;
            return token.position > closestToken.position ? id : closest;
          }, aiTokensOnBoard[0]);
          selectedToken = closestToFinish;
        }
      } else if (aiTokensAtHome.length > 0) {
        selectedToken = aiTokensAtHome[0];
      } else {
        selectedToken = savedMovableTokens[0];
      }
      
      setIsAiThinking(false);
      moveToken(selectedToken, savedDiceResult.total, savedDiceResult.hasSix, savedDiceResult.values);
      
      timeoutRef.current = setTimeout(() => {
        endTurn(savedDiceResult.hasSix, "ai");
      }, 500);
    }, aiDelay);
  }, [gamePhase, currentPlayer, hasRolled, movableTokens, gameOver, tokens, diceResult, moveToken, endTurn, getTokenPosition, calculateAiDelay]);

  useEffect(() => {
    if (gamePhase !== "playing" || gameOver) return;
    if (currentPlayer !== "ai") return;
    if (hasRolled) return;
    if (isProcessingRef.current || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    setIsAiThinking(true);
    
    timeoutRef.current = setTimeout(() => {
      rollDice("ai");
    }, 1000);
  }, [gamePhase, currentPlayer, hasRolled, gameOver, rollDice]);

  const playerFinished = tokens.filter((t) => t.player === "player" && t.isFinished).length;
  const aiFinished = tokens.filter((t) => t.player === "ai" && t.isFinished).length;

  const resetGame = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    isProcessingRef.current = false;
    aiTurnRef.current = false;
    
    setTokens([
      { id: 0, player: "player", position: -1, isHome: true, isFinished: false },
      { id: 1, player: "player", position: -1, isHome: true, isFinished: false },
      { id: 2, player: "player", position: -1, isHome: true, isFinished: false },
      { id: 3, player: "player", position: -1, isHome: true, isFinished: false },
      { id: 4, player: "ai", position: -1, isHome: true, isFinished: false },
      { id: 5, player: "ai", position: -1, isHome: true, isFinished: false },
      { id: 6, player: "ai", position: -1, isHome: true, isFinished: false },
      { id: 7, player: "ai", position: -1, isHome: true, isFinished: false },
    ]);
    setCurrentPlayer("player");
    setDiceResult({ values: Array(diceCount).fill(1), total: diceCount, hasSix: false });
    setHasRolled(false);
    setGameOver(false);
    setWinner(null);
    setConsecutiveSixes(0);
    setMovableTokens([]);
    setIsAiThinking(false);
    setMoveHistory([]);
    setLastMove(null);
    setShowConfetti(false);
    setMessage("Roll the dice to start!");
  };

  const startGame = () => {
    initAudio();
    setDiceResult({ values: Array(diceCount).fill(1), total: diceCount, hasSix: false });
    setGamePhase("playing");
    playSound('turnStart');
    hapticNotification();
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
  };

  const renderBoard = () => {
    const cells: JSX.Element[] = [];
    
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        let bgColor = "bg-amber-50 dark:bg-amber-950/30";
        let extraStyles = "";
        let isSafe = false;
        
        if ((x >= 0 && x <= 5 && y >= 9 && y <= 14)) {
          bgColor = "bg-gradient-to-br from-red-400 to-red-600 dark:from-red-700 dark:to-red-900";
          if (x >= 1 && x <= 4 && y >= 10 && y <= 13) {
            bgColor = "bg-gradient-to-br from-red-300 to-red-500 dark:from-red-600 dark:to-red-800";
          }
        } else if ((x >= 9 && x <= 14 && y >= 0 && y <= 5)) {
          bgColor = "bg-gradient-to-br from-blue-400 to-blue-600 dark:from-blue-700 dark:to-blue-900";
          if (x >= 10 && x <= 13 && y >= 1 && y <= 4) {
            bgColor = "bg-gradient-to-br from-blue-300 to-blue-500 dark:from-blue-600 dark:to-blue-800";
          }
        } else if ((x >= 0 && x <= 5 && y >= 0 && y <= 5)) {
          bgColor = "bg-gradient-to-br from-green-400 to-green-600 dark:from-green-700 dark:to-green-900";
          if (x >= 1 && x <= 4 && y >= 1 && y <= 4) {
            bgColor = "bg-gradient-to-br from-green-300 to-green-500 dark:from-green-600 dark:to-green-800";
          }
        } else if ((x >= 9 && x <= 14 && y >= 9 && y <= 14)) {
          bgColor = "bg-gradient-to-br from-yellow-400 to-yellow-600 dark:from-yellow-700 dark:to-yellow-900";
          if (x >= 10 && x <= 13 && y >= 10 && y <= 13) {
            bgColor = "bg-gradient-to-br from-yellow-300 to-yellow-500 dark:from-yellow-600 dark:to-yellow-800";
          }
        }
        
        if (x === 7 && y >= 1 && y <= 6) {
          bgColor = "bg-gradient-to-b from-blue-300 to-blue-500 dark:from-blue-600 dark:to-blue-800";
          extraStyles = "shadow-inner";
        } else if (x === 7 && y >= 8 && y <= 13) {
          bgColor = "bg-gradient-to-b from-red-300 to-red-500 dark:from-red-600 dark:to-red-800";
          extraStyles = "shadow-inner";
        } else if (y === 7 && x >= 1 && x <= 6) {
          bgColor = "bg-gradient-to-r from-green-300 to-green-500 dark:from-green-600 dark:to-green-800";
          extraStyles = "shadow-inner";
        } else if (y === 7 && x >= 8 && x <= 13) {
          bgColor = "bg-gradient-to-r from-yellow-300 to-yellow-500 dark:from-yellow-600 dark:to-yellow-800";
          extraStyles = "shadow-inner";
        }
        
        if (x >= 6 && x <= 8 && y >= 6 && y <= 8) {
          bgColor = "bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 dark:from-amber-600 dark:via-amber-700 dark:to-amber-800";
          extraStyles = "shadow-lg";
        }
        
        const isOnPath = PLAYER_PATH.some((p) => p.x === x && p.y === y) || 
                        AI_PATH.some((p) => p.x === x && p.y === y);
        
        if (isOnPath && !((x >= 6 && x <= 8 && y >= 6 && y <= 8))) {
          const safeIndex = PLAYER_PATH.findIndex((p) => p.x === x && p.y === y);
          if (safeIndex !== -1 && SAFE_ZONES.includes(safeIndex)) {
            isSafe = true;
            extraStyles += " ring-2 ring-inset ring-white/50 dark:ring-white/30";
          }
        }
        
        cells.push(
          <motion.div
            key={`${x}-${y}`}
            className={`aspect-square border border-black/10 dark:border-white/10 ${bgColor} ${extraStyles} relative transition-colors`}
            animate={isSafe ? {
              boxShadow: ['0 0 0 0 rgba(255,255,255,0)', '0 0 8px 2px rgba(255,255,255,0.3)', '0 0 0 0 rgba(255,255,255,0)']
            } : {}}
            transition={isSafe ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
          >
            {isSafe && (
              <motion.div 
                className="absolute inset-0 flex items-center justify-center"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Sparkles className="w-2 h-2 text-white/50" />
              </motion.div>
            )}
          </motion.div>
        );
      }
    }
    
    return cells;
  };

  const renderTokens = () => {
    return tokens.map((token) => {
      if (token.isFinished) return null;
      
      const pos = getTokenPosition(token);
      const isMovable = movableTokens.includes(token.id) && currentPlayer === "player";
      const isPlayerToken = token.player === "player";
      const isAiToken = token.player === "ai";
      const isAiConsidering = isAiThinking && isAiToken && !token.isHome;
      
      return (
        <motion.div
          key={token.id}
          className={`absolute rounded-full cursor-pointer
            ${isPlayerToken 
              ? "bg-gradient-to-br from-red-400 via-red-500 to-red-700 border-2 border-red-800 dark:from-red-500 dark:via-red-600 dark:to-red-800" 
              : "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 border-2 border-blue-800 dark:from-blue-500 dark:via-blue-600 dark:to-blue-800"}
            ${isMovable ? "ring-4 ring-white dark:ring-yellow-400 ring-offset-2 ring-offset-transparent z-10" : ""}
          `}
          style={{
            width: "6%",
            height: "6%",
            minWidth: "24px",
            minHeight: "24px",
          }}
          initial={{ scale: 0.8 }}
          animate={{ 
            left: `${(pos.x / BOARD_SIZE) * 100 + 0.5}%`,
            top: `${(pos.y / BOARD_SIZE) * 100 + 0.5}%`,
            scale: isMovable ? [1, 1.15, 1] : isAiConsidering ? [1, 1.05, 1] : 1,
            boxShadow: isMovable 
              ? ["0 0 0 0 rgba(255,255,255,0.7)", "0 0 20px 10px rgba(255,255,255,0)", "0 0 0 0 rgba(255,255,255,0.7)"]
              : isAiConsidering
              ? ["0 4px 6px rgba(0,0,0,0.3)", "0 4px 12px rgba(59,130,246,0.5)", "0 4px 6px rgba(0,0,0,0.3)"]
              : "0 4px 6px rgba(0,0,0,0.3)"
          }}
          transition={{
            left: { duration: 0.3, ease: "easeOut" },
            top: { duration: 0.3, ease: "easeOut" },
            scale: { duration: isMovable || isAiConsidering ? 1 : 0.3, repeat: isMovable || isAiConsidering ? Infinity : 0, ease: "easeInOut" },
            boxShadow: { duration: 1, repeat: isMovable || isAiConsidering ? Infinity : 0 }
          }}
          whileHover={isMovable ? { scale: 1.3 } : {}}
          whileTap={isMovable ? { scale: 0.95 } : {}}
          onClick={() => handleTokenClick(token.id)}
          data-testid={`token-${token.player}-${token.id}`}
        >
          <motion.div 
            className="absolute rounded-full bg-black/20 blur-sm"
            style={{ width: '100%', height: '100%', left: 2, top: 2, zIndex: -1 }}
            animate={{
              left: [2, 3, 2],
              top: [2, 3, 2],
            }}
            transition={{ duration: 0.3 }}
          />
          <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/40 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1/3 h-1/3 rounded-full bg-white/30" />
          </div>
        </motion.div>
      );
    });
  };

  if (gamePhase === "settings") {
    return (
      <div className="w-full max-w-lg mx-auto space-y-4">
        <Card className="border-0 shadow-none bg-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg flex items-center gap-2">
                Ludo
                {!isPractice && (
                  <Badge variant="secondary" className="text-xs">
                    Stake: {stake} tokens
                  </Badge>
                )}
                {isPractice && (
                  <Badge variant="outline" className="text-xs">
                    Practice
                  </Badge>
                )}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        
        <GameSettings
          diceCount={diceCount}
          onDiceCountChange={setDiceCount}
          onStartGame={startGame}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      <Card className="overflow-hidden border-2">
        <CardHeader className="pb-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
              Ludo
              {!isPractice && (
                <Badge variant="secondary" className="text-xs">
                  Stake: {stake} tokens
                </Badge>
              )}
              {isPractice && (
                <Badge variant="outline" className="text-xs">
                  Practice
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {diceCount} {diceCount === 1 ? "Die" : "Dice"}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="h-8 w-8"
                data-testid="button-toggle-sound"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-md">
                <User className="h-3 w-3 mr-1" /> {playerFinished}/4
              </Badge>
              <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-md">
                <Bot className="h-3 w-3 mr-1" /> {aiFinished}/4
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <motion.div 
            className="relative aspect-square w-full rounded-lg overflow-hidden shadow-xl border-4 border-amber-700 dark:border-amber-600 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-950"
            animate={screenShake ? { x: [-5, 5, -5, 5, 0], y: [-2, 2, -2, 2, 0] } : {}}
            transition={{ duration: 0.3 }}
          >
            <div 
              className="grid gap-0 w-full h-full" 
              style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
            >
              {renderBoard()}
            </div>
            {renderTokens()}
            
            <AnimatePresence>
              {captureAnimation && (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 3, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"
                  style={{
                    left: `${(captureAnimation.x / BOARD_SIZE) * 100}%`,
                    top: `${(captureAnimation.y / BOARD_SIZE) * 100}%`,
                  }}
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {explosionPos && (
                <ExplosionParticles x={explosionPos.x} y={explosionPos.y} />
              )}
            </AnimatePresence>
            
            <AnimatePresence>
              {showConfetti && (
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
          </motion.div>

          <ProgressBar playerFinished={playerFinished} aiFinished={aiFinished} />

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-gradient-to-r from-muted/50 to-muted">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className={`text-sm font-medium ${currentPlayer === "player" ? "text-red-600 dark:text-red-400" : "text-blue-600 dark:text-blue-400"}`}>
                  {currentPlayer === "player" ? "Your Turn" : "AI's Turn"}
                </p>
                <AnimatePresence>
                  {isAiThinking && <AIThinkingIndicator isThinking={isAiThinking} />}
                </AnimatePresence>
              </div>
              <p className="text-xs text-muted-foreground truncate">{message}</p>
              <LastMoveIndicator lastMove={lastMove} />
            </div>
            
            <div className={`p-3 rounded-lg shadow-inner shrink-0 ${currentPlayer === "player" ? "bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/50" : "bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/50"}`}>
              <DiceDisplay values={diceResult.values} isRolling={isRolling} />
            </div>
            
            <Button
              onClick={() => {
                initAudio();
                rollDice("player");
              }}
              disabled={isRolling || hasRolled || currentPlayer !== "player" || gameOver}
              className="shadow-lg min-w-[60px] min-h-[44px]"
              size="lg"
              data-testid="button-roll-dice"
            >
              Roll
            </Button>
          </div>

          <MoveHistoryPanel 
            history={moveHistory} 
            isOpen={historyOpen}
            onToggle={() => setHistoryOpen(prev => !prev)}
          />

          {gameOver && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center space-y-4 p-6 rounded-lg ${winner === "player" ? "bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/50 dark:to-emerald-800/50" : "bg-gradient-to-br from-red-100 to-rose-200 dark:from-red-900/50 dark:to-rose-800/50"}`}
            >
              <div className="flex items-center justify-center gap-2">
                <motion.div
                  animate={winner === "player" ? { rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.5, repeat: winner === "player" ? 3 : 0 }}
                >
                  <Trophy className={`h-10 w-10 ${winner === "player" ? "text-yellow-500" : "text-muted-foreground"}`} />
                </motion.div>
                <p className="text-2xl font-bold">
                  {winner === "player" ? "You Won!" : "AI Won!"}
                </p>
              </div>
              {!isPractice && (
                <p className="text-sm text-muted-foreground">
                  {winner === "player" 
                    ? `You earned ${Math.round(stake * 2 * 0.95).toLocaleString()} tokens!` 
                    : `You lost ${stake.toLocaleString()} tokens.`}
                </p>
              )}
              <Button 
                onClick={resetGame} 
                variant="outline" 
                size="lg" 
                className="shadow-md min-h-[44px]" 
                data-testid="button-play-again"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Play Again
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
