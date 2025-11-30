import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  RotateCcw, 
  Trophy, 
  Bot, 
  User, 
  Play,
  Crown,
  Target,
  Volume2,
  VolumeX,
  Brain,
  ChevronDown,
  History,
  Undo2,
  Sparkles,
  Settings2
} from "lucide-react";
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from "@/lib/haptics";

interface DraughtsGameProps {
  stake: number;
  onGameEnd: (won: boolean, score?: number) => void;
  isPractice: boolean;
}

type Player = "player" | "ai";
type PieceType = "normal" | "king";
type GamePhase = "settings" | "playing" | "finished";
type AIDifficulty = "easy" | "medium" | "hard";
type SoundType = 'pieceMove' | 'pieceCapture' | 'multiCapture' | 'kingPromotion' | 'victory' | 'defeat' | 'invalidMove' | 'turnStart';

interface Piece {
  owner: Player;
  type: PieceType;
}

interface Position {
  row: number;
  col: number;
}

interface Move {
  from: Position;
  to: Position;
  captures: Position[];
  isJump: boolean;
  promotesToKing?: boolean;
}

interface MoveHistoryItem {
  board: Board;
  from: Position;
  to: Position;
  player: Player;
  captures: number;
  wasKinging: boolean;
  timestamp: number;
}

interface LastMoveInfo {
  from: Position;
  to: Position;
}

interface AnimatingPiece {
  from: Position;
  to: Position;
  piece: Piece;
}

interface CapturingPiece {
  position: Position;
}

type Board = (Piece | null)[][];

const BOARD_SIZE = 10;
const DIFFICULTY_DEPTHS: Record<AIDifficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 6
};
const AI_THINK_TIMES: Record<AIDifficulty, [number, number]> = {
  easy: [500, 1000],
  medium: [1000, 1800],
  hard: [1500, 2500]
};

const createInitialBoard = (): Board => {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { owner: "ai", type: "normal" };
      }
    }
  }
  
  for (let row = 6; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { owner: "player", type: "normal" };
      }
    }
  }
  
  return board;
};

const copyBoard = (board: Board): Board => {
  return board.map(row => row.map(cell => cell ? { ...cell } : null));
};

const posEqual = (a: Position, b: Position): boolean => a.row === b.row && a.col === b.col;

const getSimpleMoves = (board: Board, pos: Position, piece: Piece): Move[] => {
  const moves: Move[] = [];
  const directions = piece.type === "king" 
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.owner === "player" 
      ? [[-1, -1], [-1, 1]]
      : [[1, -1], [1, 1]];
  
  const maxDist = piece.type === "king" ? BOARD_SIZE - 1 : 1;
  
  for (const [dr, dc] of directions) {
    for (let d = 1; d <= maxDist; d++) {
      const nr = pos.row + dr * d;
      const nc = pos.col + dc * d;
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
      if (board[nr][nc] !== null) break;
      
      const promotesToKing = piece.type === "normal" && 
        ((piece.owner === "player" && nr === 0) || (piece.owner === "ai" && nr === BOARD_SIZE - 1));
      
      moves.push({ 
        from: pos, 
        to: { row: nr, col: nc }, 
        captures: [], 
        isJump: false,
        promotesToKing 
      });
    }
  }
  return moves;
};

const getJumpMoves = (board: Board, pos: Position, piece: Piece, capturedSoFar: Position[]): Move[] => {
  const moves: Move[] = [];
  const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  
  for (const [dr, dc] of directions) {
    if (piece.type === "normal") {
      const jumpRow = pos.row + dr;
      const jumpCol = pos.col + dc;
      const landRow = pos.row + dr * 2;
      const landCol = pos.col + dc * 2;
      
      if (landRow < 0 || landRow >= BOARD_SIZE || landCol < 0 || landCol >= BOARD_SIZE) continue;
      if (jumpRow < 0 || jumpRow >= BOARD_SIZE || jumpCol < 0 || jumpCol >= BOARD_SIZE) continue;
      
      const jumped = board[jumpRow][jumpCol];
      if (!jumped || jumped.owner === piece.owner) continue;
      if (capturedSoFar.some(c => posEqual(c, { row: jumpRow, col: jumpCol }))) continue;
      if (board[landRow][landCol] !== null) continue;
      
      const newCaptures = [...capturedSoFar, { row: jumpRow, col: jumpCol }];
      const tempBoard = copyBoard(board);
      tempBoard[pos.row][pos.col] = null;
      tempBoard[jumpRow][jumpCol] = null;
      
      let landingPiece = { ...piece };
      const willPromote = (piece.owner === "player" && landRow === 0) || (piece.owner === "ai" && landRow === BOARD_SIZE - 1);
      if (willPromote) {
        landingPiece.type = "king";
      }
      tempBoard[landRow][landCol] = landingPiece;
      
      const further = getJumpMoves(tempBoard, { row: landRow, col: landCol }, landingPiece, newCaptures);
      
      if (further.length > 0) {
        for (const fj of further) {
          moves.push({ 
            from: pos, 
            to: fj.to, 
            captures: newCaptures.concat(fj.captures.filter(c => !newCaptures.some(nc => posEqual(nc, c)))), 
            isJump: true,
            promotesToKing: willPromote || fj.promotesToKing
          });
        }
      } else {
        moves.push({ 
          from: pos, 
          to: { row: landRow, col: landCol }, 
          captures: newCaptures, 
          isJump: true,
          promotesToKing: willPromote
        });
      }
    } else {
      for (let d = 1; d < BOARD_SIZE; d++) {
        const jumpRow = pos.row + dr * d;
        const jumpCol = pos.col + dc * d;
        if (jumpRow < 0 || jumpRow >= BOARD_SIZE || jumpCol < 0 || jumpCol >= BOARD_SIZE) break;
        
        const cell = board[jumpRow][jumpCol];
        if (cell === null) continue;
        if (cell.owner === piece.owner) break;
        if (capturedSoFar.some(c => posEqual(c, { row: jumpRow, col: jumpCol }))) break;
        
        for (let ld = 1; ld < BOARD_SIZE; ld++) {
          const landRow = jumpRow + dr * ld;
          const landCol = jumpCol + dc * ld;
          if (landRow < 0 || landRow >= BOARD_SIZE || landCol < 0 || landCol >= BOARD_SIZE) break;
          if (board[landRow][landCol] !== null) break;
          
          const newCaptures = [...capturedSoFar, { row: jumpRow, col: jumpCol }];
          const tempBoard = copyBoard(board);
          tempBoard[pos.row][pos.col] = null;
          tempBoard[jumpRow][jumpCol] = null;
          tempBoard[landRow][landCol] = piece;
          
          const further = getJumpMoves(tempBoard, { row: landRow, col: landCol }, piece, newCaptures);
          
          if (further.length > 0) {
            for (const fj of further) {
              moves.push({ 
                from: pos, 
                to: fj.to, 
                captures: newCaptures.concat(fj.captures.filter(c => !newCaptures.some(nc => posEqual(nc, c)))), 
                isJump: true 
              });
            }
          } else {
            moves.push({ 
              from: pos, 
              to: { row: landRow, col: landCol }, 
              captures: newCaptures, 
              isJump: true 
            });
          }
        }
        break;
      }
    }
  }
  return moves;
};

const getValidMoves = (board: Board, player: Player): Move[] => {
  const allJumps: Move[] = [];
  const allSimple: Move[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (piece && piece.owner === player) {
        const jumps = getJumpMoves(board, { row, col }, piece, []);
        allJumps.push(...jumps);
        if (allJumps.length === 0) {
          const simple = getSimpleMoves(board, { row, col }, piece);
          allSimple.push(...simple);
        }
      }
    }
  }
  
  if (allJumps.length > 0) {
    const maxCaptures = Math.max(...allJumps.map(m => m.captures.length));
    return allJumps.filter(m => m.captures.length === maxCaptures);
  }
  return allSimple;
};

const applyMove = (board: Board, move: Move): Board => {
  const newBoard = copyBoard(board);
  const piece = newBoard[move.from.row][move.from.col];
  if (!piece) return newBoard;
  
  newBoard[move.from.row][move.from.col] = null;
  move.captures.forEach(cap => { newBoard[cap.row][cap.col] = null; });
  
  if ((piece.owner === "player" && move.to.row === 0) || (piece.owner === "ai" && move.to.row === BOARD_SIZE - 1)) {
    piece.type = "king";
  }
  newBoard[move.to.row][move.to.col] = piece;
  return newBoard;
};

const countPieces = (board: Board): { player: number; ai: number; playerKings: number; aiKings: number } => {
  let player = 0, ai = 0, playerKings = 0, aiKings = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      if (p) { 
        if (p.owner === "player") {
          player++;
          if (p.type === "king") playerKings++;
        } else {
          ai++;
          if (p.type === "king") aiKings++;
        }
      }
    }
  }
  return { player, ai, playerKings, aiKings };
};

const evaluateBoard = (board: Board, depth: number): number => {
  const counts = countPieces(board);
  
  if (counts.player === 0) return 1000 + depth;
  if (counts.ai === 0) return -1000 - depth;
  
  let score = 0;
  
  const pieceValue = 10;
  const kingValue = 25;
  score += (counts.ai - counts.player) * pieceValue;
  score += (counts.aiKings - counts.playerKings) * (kingValue - pieceValue);
  
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      if (!p) continue;
      
      const isAI = p.owner === "ai";
      const mult = isAI ? 1 : -1;
      
      if (c >= 3 && c <= 6 && r >= 3 && r <= 6) {
        score += mult * 2;
      }
      
      if (p.type === "normal") {
        const advance = isAI ? r / (BOARD_SIZE - 1) : (BOARD_SIZE - 1 - r) / (BOARD_SIZE - 1);
        score += mult * advance * 3;
      }
      
      if (c === 0 || c === BOARD_SIZE - 1) {
        score += mult * 1;
      }
      
      if ((isAI && r === 0) || (!isAI && r === BOARD_SIZE - 1)) {
        score += mult * 1;
      }
    }
  }
  
  const aiMoves = getValidMoves(board, "ai");
  const playerMoves = getValidMoves(board, "player");
  score += (aiMoves.length - playerMoves.length) * 0.5;
  
  const aiMaxCaptures = aiMoves.length > 0 ? Math.max(...aiMoves.map(m => m.captures.length)) : 0;
  const playerMaxCaptures = playerMoves.length > 0 ? Math.max(...playerMoves.map(m => m.captures.length)) : 0;
  score += (aiMaxCaptures - playerMaxCaptures) * 3;
  
  return score;
};

const minimax = (
  board: Board, 
  depth: number, 
  alpha: number, 
  beta: number, 
  isMax: boolean,
  originalDepth: number
): { score: number; move: Move | null } => {
  const player = isMax ? "ai" : "player";
  const moves = getValidMoves(board, player);
  
  if (depth === 0 || moves.length === 0) {
    return { score: evaluateBoard(board, originalDepth - depth), move: null };
  }
  
  let best: Move | null = null;
  
  const sortedMoves = [...moves].sort((a, b) => {
    const aScore = a.captures.length * 10 + (a.promotesToKing ? 5 : 0);
    const bScore = b.captures.length * 10 + (b.promotesToKing ? 5 : 0);
    return isMax ? bScore - aScore : aScore - bScore;
  });
  
  if (isMax) {
    let maxS = -Infinity;
    for (const m of sortedMoves) {
      const nb = applyMove(board, m);
      const res = minimax(nb, depth - 1, alpha, beta, false, originalDepth);
      if (res.score > maxS) { maxS = res.score; best = m; }
      alpha = Math.max(alpha, res.score);
      if (beta <= alpha) break;
    }
    return { score: maxS, move: best };
  } else {
    let minS = Infinity;
    for (const m of sortedMoves) {
      const nb = applyMove(board, m);
      const res = minimax(nb, depth - 1, alpha, beta, true, originalDepth);
      if (res.score < minS) { minS = res.score; best = m; }
      beta = Math.min(beta, res.score);
      if (beta <= alpha) break;
    }
    return { score: minS, move: best };
  }
};

const getAIMove = (board: Board, difficulty: AIDifficulty): Move | null => {
  const depth = DIFFICULTY_DEPTHS[difficulty];
  return minimax(board, depth, -Infinity, Infinity, true, depth).move;
};

const useGameAudio = () => {
  const audioContext = useRef<AudioContext | null>(null);
  const isMuted = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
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
        case 'pieceMove': {
          const bufferSize = ctx.sampleRate * 0.15;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.7);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.2;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(600, now);
          filter.frequency.exponentialRampToValueAtTime(300, now + 0.15);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.15);
          break;
        }
        
        case 'pieceCapture': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const noiseData = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseData.length; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * 0.4;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuffer;
          const noiseFilter = ctx.createBiquadFilter();
          noiseFilter.type = 'highpass';
          noiseFilter.frequency.value = 800;
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.25, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.1);
          break;
        }
        
        case 'multiCapture': {
          [0, 0.1, 0.2, 0.3].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            const freq = 300 + i * 100;
            osc.frequency.setValueAtTime(freq, now + delay);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + 0.08);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.1);
          });
          break;
        }
        
        case 'kingPromotion': {
          const notes = [523.25, 659.25, 783.99, 1046.50];
          notes.forEach((freq, i) => {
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
          
          const shimmerOsc = ctx.createOscillator();
          const shimmerGain = ctx.createGain();
          shimmerOsc.type = 'sine';
          shimmerOsc.frequency.setValueAtTime(2000, now);
          shimmerOsc.frequency.exponentialRampToValueAtTime(4000, now + 0.5);
          shimmerGain.gain.setValueAtTime(0.05, now);
          shimmerGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          shimmerOsc.connect(shimmerGain).connect(ctx.destination);
          shimmerOsc.start(now);
          shimmerOsc.stop(now + 0.5);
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
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }
        
        case 'invalidMove': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.setValueAtTime(100, now + 0.1);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
      }
    } catch {
    }
  }, [initAudio]);

  return { playSound, initAudio, setMuted };
};

const ConfettiParticle = ({ delay, x }: { delay: number; x: number }) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#FFD700'];
  const color = useMemo(() => colors[Math.floor(Math.random() * colors.length)], []);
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
        ease: "easeOut"
      }}
    />
  );
};

const AIThinkingIndicator = ({ isThinking, difficulty }: { isThinking: boolean; difficulty: AIDifficulty }) => {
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
      <span className="text-xs font-medium text-blue-400">
        AI thinking ({difficulty})
      </span>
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
          data-testid="button-toggle-draughts-history"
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
                    : 'bg-gray-100 dark:bg-gray-800/50 border-l-2 border-gray-400'
                }`}
              >
                <span className="font-medium">
                  {move.player === 'player' ? 'You' : 'AI'}
                </span>
                {' '}moved ({String.fromCharCode(65 + move.from.col)}{BOARD_SIZE - move.from.row} to {String.fromCharCode(65 + move.to.col)}{BOARD_SIZE - move.to.row})
                {move.captures > 0 && <span className="text-orange-500 font-medium"> ({move.captures}x capture!)</span>}
                {move.wasKinging && <span className="text-yellow-500 font-medium"> (Crowned!)</span>}
              </div>
            ))
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const GameSettings = ({ 
  difficulty, 
  onDifficultyChange, 
  onStartGame 
}: { 
  difficulty: AIDifficulty; 
  onDifficultyChange: (d: AIDifficulty) => void;
  onStartGame: () => void;
}) => {
  return (
    <Card className="border-2">
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Settings2 className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl">Nigerian Draughts</CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">10x10 International Draughts with Flying Kings</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4 text-sm text-muted-foreground">
          <h3 className="font-semibold text-foreground">Game Rules:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Move diagonally forward to empty squares</li>
            <li><span className="text-orange-500 font-medium">Captures are MANDATORY</span> - you must take if possible</li>
            <li>Regular pieces can capture backwards</li>
            <li>Kings fly across the board (multiple squares)</li>
            <li>Chain captures must take the maximum pieces</li>
            <li>Win by capturing all opponent pieces or blocking them</li>
          </ul>
        </div>
        
        <div className="space-y-4">
          <Label className="text-base font-semibold">AI Difficulty</Label>
          <RadioGroup 
            value={difficulty} 
            onValueChange={(v) => onDifficultyChange(v as AIDifficulty)}
            className="grid gap-3"
          >
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer" 
              onClick={() => onDifficultyChange("easy")}
            >
              <RadioGroupItem value="easy" id="diff-easy" />
              <Label htmlFor="diff-easy" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Easy</p>
                  <p className="text-xs text-muted-foreground">2 moves ahead - Good for learning</p>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer" 
              onClick={() => onDifficultyChange("medium")}
            >
              <RadioGroupItem value="medium" id="diff-medium" />
              <Label htmlFor="diff-medium" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Medium</p>
                  <p className="text-xs text-muted-foreground">4 moves ahead - Balanced challenge</p>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer" 
              onClick={() => onDifficultyChange("hard")}
            >
              <RadioGroupItem value="hard" id="diff-hard" />
              <Label htmlFor="diff-hard" className="flex-1 cursor-pointer">
                <div>
                  <p className="font-medium">Hard</p>
                  <p className="text-xs text-muted-foreground">6 moves ahead - Expert level</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-md" />
            <span>You (Red)</span>
          </div>
          <span className="text-muted-foreground">vs</span>
          <div className="flex items-center gap-2">
            <span>AI (Black)</span>
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 shadow-md" />
          </div>
        </div>
        
        <Button onClick={onStartGame} className="w-full" size="lg" data-testid="button-start-draughts">
          <Play className="h-5 w-5 mr-2" />
          Start Game
        </Button>
      </CardContent>
    </Card>
  );
};

export default function DraughtsGame({ stake, onGameEnd, isPractice }: DraughtsGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>("settings");
  const [board, setBoard] = useState<Board>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>("player");
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [message, setMessage] = useState("Configure your game settings");
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [difficulty, setDifficulty] = useState<AIDifficulty>("medium");
  const [isMuted, setIsMuted] = useState(false);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [lastMove, setLastMove] = useState<LastMoveInfo | null>(null);
  const [animatingPiece, setAnimatingPiece] = useState<AnimatingPiece | null>(null);
  const [capturingPieces, setCapturingPieces] = useState<Position[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [promotingPosition, setPromotingPosition] = useState<Position | null>(null);
  
  const { playSound, initAudio, setMuted } = useGameAudio();
  
  const mustCapture = useMemo(() => {
    if (gamePhase !== "playing") return false;
    const moves = getValidMoves(board, currentPlayer);
    return moves.length > 0 && moves[0].isJump;
  }, [board, currentPlayer, gamePhase]);
  
  const allCapturePieces = useMemo(() => {
    if (!mustCapture || currentPlayer !== "player") return [];
    const moves = getValidMoves(board, "player");
    const positions: Position[] = [];
    moves.forEach(m => {
      if (!positions.some(p => posEqual(p, m.from))) {
        positions.push(m.from);
      }
    });
    return positions;
  }, [board, currentPlayer, mustCapture]);

  useEffect(() => {
    setMuted(isMuted);
  }, [isMuted, setMuted]);

  const checkGameEnd = useCallback((currentBoard: Board, nextPlayer: Player) => {
    const counts = countPieces(currentBoard);
    
    if (counts.player === 0) {
      setWinner("ai");
      setGamePhase("finished");
      setMessage("AI wins! All your pieces were captured.");
      playSound('defeat');
      hapticError();
      return true;
    }
    
    if (counts.ai === 0) {
      setWinner("player");
      setGamePhase("finished");
      setMessage("Victory! You captured all AI pieces!");
      setShowConfetti(true);
      playSound('victory');
      hapticSuccess();
      return true;
    }
    
    const moves = getValidMoves(currentBoard, nextPlayer);
    if (moves.length === 0) {
      const w = nextPlayer === "player" ? "ai" : "player";
      setWinner(w);
      setGamePhase("finished");
      setMessage(w === "player" ? "Victory! AI has no moves left!" : "AI wins! You have no moves left.");
      if (w === "player") {
        setShowConfetti(true);
        playSound('victory');
        hapticSuccess();
      } else {
        playSound('defeat');
        hapticError();
      }
      return true;
    }
    return false;
  }, [playSound]);

  const executeMove = useCallback((move: Move, player: Player, currentBoard: Board) => {
    const piece = currentBoard[move.from.row][move.from.col];
    if (!piece) return;
    
    setAnimatingPiece({ from: move.from, to: move.to, piece });
    
    if (move.captures.length > 0) {
      setCapturingPieces(move.captures);
      if (move.captures.length > 1) {
        playSound('multiCapture');
        hapticFeedback('heavy');
      } else {
        playSound('pieceCapture');
        hapticFeedback('heavy');
      }
    } else {
      playSound('pieceMove');
      hapticFeedback('medium');
    }
    
    const wasKinging = move.promotesToKing || false;
    
    setTimeout(() => {
      const newBoard = applyMove(currentBoard, move);
      
      setMoveHistory(prev => [...prev, {
        board: copyBoard(currentBoard),
        from: move.from,
        to: move.to,
        player,
        captures: move.captures.length,
        wasKinging,
        timestamp: Date.now()
      }]);
      
      setBoard(newBoard);
      setLastMove({ from: move.from, to: move.to });
      setAnimatingPiece(null);
      setCapturingPieces([]);
      
      if (wasKinging) {
        setPromotingPosition(move.to);
        playSound('kingPromotion');
        hapticSuccess();
        setTimeout(() => setPromotingPosition(null), 800);
      }
      
      const nextPlayer = player === "player" ? "ai" : "player";
      if (!checkGameEnd(newBoard, nextPlayer)) {
        setCurrentPlayer(nextPlayer);
        playSound('turnStart');
        hapticNotification();
        setMessage(nextPlayer === "player" ? "Your turn - select a piece to move" : "AI is thinking...");
      }
    }, 300);
  }, [checkGameEnd, playSound]);

  const makeAIMove = useCallback(() => {
    setIsAIThinking(true);
    setMessage("AI is thinking...");
    
    const [minTime, maxTime] = AI_THINK_TIMES[difficulty];
    const thinkTime = minTime + Math.random() * (maxTime - minTime);
    
    setTimeout(() => {
      const aiMove = getAIMove(board, difficulty);
      if (aiMove) {
        executeMove(aiMove, "ai", board);
      } else {
        setWinner("player");
        setGamePhase("finished");
        setMessage("Victory! AI has no valid moves!");
        setShowConfetti(true);
        playSound('victory');
        hapticSuccess();
      }
      setIsAIThinking(false);
    }, thinkTime);
  }, [board, difficulty, executeMove, playSound]);

  useEffect(() => {
    if (gamePhase === "playing" && currentPlayer === "ai" && !isAIThinking && !animatingPiece) {
      makeAIMove();
    }
  }, [currentPlayer, gamePhase, isAIThinking, makeAIMove, animatingPiece]);

  const startGame = () => {
    initAudio();
    setBoard(createInitialBoard());
    setCurrentPlayer("player");
    setSelectedPiece(null);
    setValidMoves([]);
    setWinner(null);
    setGamePhase("playing");
    setMessage("Your turn - select a piece to move");
    setMoveHistory([]);
    setLastMove(null);
    setShowConfetti(false);
    playSound('turnStart');
    hapticNotification();
  };

  const handleUndo = useCallback(() => {
    if (!isPractice || moveHistory.length < 2) return;
    
    const lastPlayerMoveIndex = moveHistory.length - 2;
    if (lastPlayerMoveIndex < 0) return;
    
    const prevState = moveHistory[lastPlayerMoveIndex];
    setBoard(prevState.board);
    setMoveHistory(prev => prev.slice(0, lastPlayerMoveIndex));
    setCurrentPlayer("player");
    setSelectedPiece(null);
    setValidMoves([]);
    setLastMove(null);
    setMessage("Move undone - your turn");
    hapticFeedback('light');
  }, [isPractice, moveHistory]);

  const handleCellClick = (row: number, col: number) => {
    if (gamePhase !== "playing" || currentPlayer !== "player" || isAIThinking || animatingPiece) return;
    
    const piece = board[row][col];
    
    if (selectedPiece) {
      const move = validMoves.find(m => m.to.row === row && m.to.col === col);
      if (move) {
        executeMove(move, "player", board);
        setSelectedPiece(null);
        setValidMoves([]);
        return;
      }
      
      if (piece && piece.owner === "player") {
        const allMoves = getValidMoves(board, "player");
        const pieceMoves = allMoves.filter(m => m.from.row === row && m.from.col === col);
        if (pieceMoves.length > 0) {
          setSelectedPiece({ row, col });
          setValidMoves(pieceMoves);
        } else {
          setMessage(mustCapture ? "You must capture with a highlighted piece!" : "This piece has no valid moves");
          playSound('invalidMove');
          hapticError();
        }
        return;
      }
      
      setSelectedPiece(null);
      setValidMoves([]);
      return;
    }
    
    if (piece && piece.owner === "player") {
      const allMoves = getValidMoves(board, "player");
      const pieceMoves = allMoves.filter(m => m.from.row === row && m.from.col === col);
      
      if (pieceMoves.length > 0) {
        setSelectedPiece({ row, col });
        setValidMoves(pieceMoves);
      } else {
        const hasAnyMoves = allMoves.length > 0;
        if (hasAnyMoves && mustCapture) {
          setMessage("You MUST capture - select a highlighted piece!");
          playSound('invalidMove');
          hapticError();
        } else if (hasAnyMoves) {
          setMessage("This piece has no valid moves");
          playSound('invalidMove');
          hapticError();
        } else {
          setMessage("No moves available");
        }
      }
    }
  };

  const handleGameEnd = () => {
    onGameEnd(winner === "player", countPieces(board).player);
  };

  const renderCell = (row: number, col: number) => {
    const isDark = (row + col) % 2 === 1;
    const piece = board[row][col];
    const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
    const isValidMove = validMoves.some(m => m.to.row === row && m.to.col === col);
    const isCapturePath = validMoves.some(m => m.captures.some(c => c.row === row && c.col === col));
    const isLastMoveFrom = lastMove?.from.row === row && lastMove?.from.col === col;
    const isLastMoveTo = lastMove?.to.row === row && lastMove?.to.col === col;
    const isMustCapturePiece = allCapturePieces.some(p => p.row === row && p.col === col);
    const isAnimating = animatingPiece?.from.row === row && animatingPiece?.from.col === col;
    const isCapturing = capturingPieces.some(p => p.row === row && p.col === col);
    const isPromoting = promotingPosition?.row === row && promotingPosition?.col === col;
    
    return (
      <motion.div
        key={`${row}-${col}`}
        className={`
          w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 flex items-center justify-center relative cursor-pointer
          ${isDark 
            ? "bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 dark:from-amber-800 dark:via-amber-900 dark:to-amber-950" 
            : "bg-gradient-to-br from-amber-100 via-amber-50 to-amber-100 dark:from-amber-200 dark:via-amber-100 dark:to-amber-200"
          }
          ${isSelected ? "ring-2 ring-blue-500 ring-offset-1" : ""}
          ${isLastMoveFrom || isLastMoveTo ? "ring-2 ring-yellow-400/70" : ""}
        `}
        onClick={() => handleCellClick(row, col)}
        whileHover={{ scale: isDark ? 1.02 : 1 }}
        whileTap={{ scale: 0.98 }}
      >
        {isDark && (
          <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-transparent via-white/5 to-transparent pointer-events-none" />
        )}
        
        {isCapturePath && (
          <motion.div 
            className="absolute inset-0 bg-red-500/40"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}
        
        {isMustCapturePiece && !isSelected && (
          <motion.div 
            className="absolute inset-0 ring-2 ring-orange-400 rounded-sm"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
        
        {piece && !isAnimating && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ 
              scale: isCapturing ? [1, 0] : 1,
              opacity: isCapturing ? [1, 0] : 1
            }}
            transition={{ duration: isCapturing ? 0.3 : 0.2 }}
            className={`
              w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center relative
              ${piece.owner === "player" 
                ? "bg-gradient-to-br from-red-400 via-red-500 to-red-700 border-2 border-red-300 shadow-lg shadow-red-500/30" 
                : "bg-gradient-to-br from-gray-600 via-gray-700 to-gray-900 border-2 border-gray-400 shadow-lg shadow-gray-500/30"
              }
            `}
          >
            <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
            
            {piece.type === "king" && (
              <>
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(255,215,0,0.4) 0%, transparent 70%)',
                  }}
                  animate={isPromoting ? {
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5]
                  } : {}}
                  transition={{ duration: 0.8 }}
                />
                <Crown className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 drop-shadow-lg relative z-10" />
              </>
            )}
          </motion.div>
        )}
        
        {isValidMove && !piece && (
          <motion.div 
            className="w-3 h-3 rounded-full bg-green-500/70 shadow-lg shadow-green-500/50"
            animate={{ scale: [0.8, 1, 0.8], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
        
        {isValidMove && validMoves.find(m => m.to.row === row && m.to.col === col)?.isJump && (
          <motion.div 
            className="absolute inset-0 border-2 border-green-400 rounded-sm"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}
      </motion.div>
    );
  };

  const counts = useMemo(() => countPieces(board), [board]);

  if (gamePhase === "settings") {
    return (
      <div className="space-y-4">
        <GameSettings 
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          onStartGame={startGame}
        />
        
        {!isPractice && (
          <Card className="border-2">
            <CardContent className="p-4">
              <div className="p-3 bg-amber-500/10 rounded-lg text-center">
                <p className="text-sm"><span className="font-semibold">Stake:</span> {stake.toLocaleString()} tokens</p>
                <p className="text-xs text-muted-foreground mt-1">Win to earn {Math.round(stake * 0.95 * 2).toLocaleString()} tokens</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <ConfettiParticle 
              key={i} 
              delay={i * 0.05} 
              x={Math.random() * 100} 
            />
          ))}
        </div>
      )}
      
      <Card className="border-2">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5" />
              Nigerian Draughts
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                data-testid="button-toggle-sound"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              {!isPractice && <Badge variant="secondary">{stake.toLocaleString()} tokens</Badge>}
              <Badge variant="outline" className="capitalize">{difficulty}</Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-sm" />
              <span>You: {counts.player}</span>
              {counts.playerKings > 0 && (
                <span className="text-yellow-500 text-xs">({counts.playerKings} kings)</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {counts.aiKings > 0 && (
                <span className="text-yellow-500 text-xs">({counts.aiKings} kings)</span>
              )}
              <span>AI: {counts.ai}</span>
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 shadow-sm" />
            </div>
          </div>
          
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Badge variant={currentPlayer === "player" ? "default" : "outline"}>
              {currentPlayer === "player" ? <><User className="h-3 w-3 mr-1" />Your Turn</> : <><Bot className="h-3 w-3 mr-1" />AI Turn</>}
            </Badge>
            
            {mustCapture && currentPlayer === "player" && (
              <Badge variant="destructive" className="animate-pulse">
                <Sparkles className="h-3 w-3 mr-1" />
                Must Capture!
              </Badge>
            )}
            
            <AnimatePresence>
              {isAIThinking && (
                <AIThinkingIndicator isThinking={isAIThinking} difficulty={difficulty} />
              )}
            </AnimatePresence>
          </div>
          
          <div className="flex justify-center">
            <div className="border-4 border-amber-900 dark:border-amber-950 rounded-md overflow-hidden shadow-xl bg-amber-900">
              {Array(BOARD_SIZE).fill(null).map((_, row) => (
                <div key={row} className="flex">
                  {Array(BOARD_SIZE).fill(null).map((_, col) => renderCell(row, col))}
                </div>
              ))}
            </div>
          </div>
          
          <AnimatePresence mode="wait">
            <motion.div 
              key={message} 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: 10 }} 
              className={`text-center text-sm ${mustCapture && currentPlayer === "player" ? "text-orange-500 font-medium" : "text-muted-foreground"}`}
            >
              {message}
            </motion.div>
          </AnimatePresence>
          
          <div className="space-y-2">
            <MoveHistoryPanel 
              history={moveHistory}
              isOpen={isHistoryOpen}
              onToggle={() => setIsHistoryOpen(!isHistoryOpen)}
            />
            
            {isPractice && moveHistory.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleUndo}
                className="w-full"
                disabled={isAIThinking || !!animatingPiece}
                data-testid="button-undo-move"
              >
                <Undo2 className="h-4 w-4 mr-2" />
                Undo Last Move
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {gamePhase === "finished" && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
            <Card className={`border-2 ${winner === "player" ? "border-green-500" : "border-red-500"}`}>
              <CardContent className="p-6 text-center space-y-4">
                <div className={`inline-flex p-4 rounded-full ${winner === "player" ? "bg-green-500/10" : "bg-red-500/10"}`}>
                  <Trophy className={`h-10 w-10 ${winner === "player" ? "text-green-500" : "text-red-500"}`} />
                </div>
                <h2 className="text-2xl font-bold">{winner === "player" ? "Victory!" : "Defeat"}</h2>
                <p className="text-muted-foreground">
                  {winner === "player" 
                    ? `You won with ${counts.player} pieces remaining!` 
                    : "The AI was victorious this time."}
                </p>
                {!isPractice && (
                  <p className={`font-semibold ${winner === "player" ? "text-green-600" : "text-red-600"}`}>
                    {winner === "player" 
                      ? `+${Math.round(stake * 0.95 * 2).toLocaleString()} tokens` 
                      : `-${stake.toLocaleString()} tokens`}
                  </p>
                )}
                <div className="flex gap-2 justify-center flex-wrap">
                  <Button onClick={startGame} variant="outline">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Play Again
                  </Button>
                  <Button onClick={handleGameEnd} data-testid="button-finish-draughts">
                    Finish
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
