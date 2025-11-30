import type { AIDifficulty } from '../types';

export const BOARD_SIZE = 8;

export const DIFFICULTY_DEPTHS: Record<AIDifficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 6
};

export const AI_THINK_TIMES: Record<AIDifficulty, [number, number]> = {
  easy: [800, 1500],
  medium: [1500, 2500],
  hard: [2000, 3500]
};

export const PIECE_VALUES = {
  normal: 10,
  king: 15
};

export const ANIMATION_DURATIONS = {
  pieceSlide: 400,
  pieceCapture: 300,
  chainJumpPause: 200,
  kingPromotion: 600,
  hoverLift: 150
};

export const CONFETTI_COLORS = [
  '#FFD700',
  '#FFA500', 
  '#FF6B6B', 
  '#4ECDC4', 
  '#45B7D1', 
  '#96CEB4', 
  '#FFEAA7', 
  '#DDA0DD'
];

export const BOARD_COLORS = {
  lightWood: {
    primary: '#DEB887',
    secondary: '#D2B48C',
    accent: '#E8D4B8'
  },
  darkWood: {
    primary: '#8B4513',
    secondary: '#A0522D',
    accent: '#6B3410'
  },
  frame: {
    outer: '#B8860B',
    inner: '#DAA520',
    highlight: '#FFD700'
  }
};

export const PIECE_COLORS = {
  player: {
    primary: '#DC2626',
    secondary: '#EF4444',
    highlight: '#FECACA',
    shadow: '#991B1B'
  },
  ai: {
    primary: '#F5F5DC',
    secondary: '#FFFAF0',
    highlight: '#FFFFFF',
    shadow: '#D2B48C'
  },
  crown: {
    gold: '#FFD700',
    bronze: '#CD7F32',
    glow: 'rgba(255, 215, 0, 0.6)'
  }
};

export const CHAT_MESSAGES = {
  gameStart: ["Good luck!", "Let's play!", "May the best win!"],
  playerMove: ["Nice move!", "Interesting...", "Hmm...", "Good one!"],
  playerCapture: ["Ouch!", "Well played!", "Got me there!"],
  aiMove: ["Your turn!", "Beat that!", "Try this!"],
  aiCapture: ["Take that!", "Gotcha!", "My turn now!"],
  kingPromotion: ["King me!", "Crown time!", "Power up!"],
  playerWin: ["GG!", "Well played!", "You got me!"],
  aiWin: ["Better luck next time!", "I win!", "Victory!"]
};

export const COLUMN_LABELS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const ROW_LABELS = ['8', '7', '6', '5', '4', '3', '2', '1'];
