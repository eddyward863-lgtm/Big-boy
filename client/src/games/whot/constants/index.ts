import { Circle, Triangle, Plus, Square, Star, Sparkles } from 'lucide-react';
import type { Shape, SpecialCardInfo, ShapeColorConfig, ShapeIconMap } from '../types';

export const SHAPES: Shape[] = ['circle', 'triangle', 'cross', 'square', 'star'];

export const SHAPE_COLORS: Record<Shape, ShapeColorConfig> = {
  circle: { 
    bg: 'bg-red-500', 
    text: 'text-red-500', 
    border: 'border-red-500', 
    glow: 'shadow-red-500/50',
    hex: '#EF4444',
    gradient: 'from-red-400 to-red-600',
  },
  triangle: { 
    bg: 'bg-blue-500', 
    text: 'text-blue-500', 
    border: 'border-blue-500', 
    glow: 'shadow-blue-500/50',
    hex: '#3B82F6',
    gradient: 'from-blue-400 to-blue-600',
  },
  cross: { 
    bg: 'bg-yellow-500', 
    text: 'text-yellow-500', 
    border: 'border-yellow-500', 
    glow: 'shadow-yellow-500/50',
    hex: '#EAB308',
    gradient: 'from-yellow-400 to-yellow-600',
  },
  square: { 
    bg: 'bg-green-500', 
    text: 'text-green-500', 
    border: 'border-green-500', 
    glow: 'shadow-green-500/50',
    hex: '#22C55E',
    gradient: 'from-green-400 to-green-600',
  },
  star: { 
    bg: 'bg-purple-500', 
    text: 'text-purple-500', 
    border: 'border-purple-500', 
    glow: 'shadow-purple-500/50',
    hex: '#A855F7',
    gradient: 'from-purple-400 to-purple-600',
  },
  whot: { 
    bg: 'bg-gradient-to-br from-orange-500 to-pink-500', 
    text: 'text-orange-500', 
    border: 'border-orange-500', 
    glow: 'shadow-orange-500/50',
    hex: '#F97316',
    gradient: 'from-orange-400 via-pink-500 to-purple-500',
  },
};

export const SHAPE_ICONS: ShapeIconMap = {
  circle: Circle,
  triangle: Triangle,
  cross: Plus,
  square: Square,
  star: Star,
  whot: Sparkles,
};

export const SPECIAL_CARDS: Record<number, SpecialCardInfo> = {
  1: { name: 'Hold On', effect: 'Play again, others skip', icon: 'pause', color: '#3B82F6' },
  2: { name: 'Pick Two', effect: 'Next player picks 2 cards', icon: '+2', color: '#EF4444' },
  5: { name: 'Pick Three', effect: 'Next player picks 3 cards', icon: '+3', color: '#F97316' },
  8: { name: 'Suspension', effect: 'Skip next player', icon: 'skip', color: '#8B5CF6' },
  14: { name: 'General Market', effect: 'All players pick one card', icon: 'market', color: '#10B981' },
  20: { name: 'Whot!', effect: 'Wild card - call any shape', icon: 'wild', color: '#F97316' },
};

export const INITIAL_HAND_SIZE = 6;
export const WHOT_CARD_NUMBER = 20;
export const WHOT_CARD_COUNT = 5;

export const SHAPE_CARD_COUNTS: Record<Exclude<Shape, 'whot'>, number[]> = {
  circle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
  triangle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
  cross: [1, 2, 3, 5, 7, 10, 11, 13, 14],
  square: [1, 2, 3, 5, 7, 10, 11, 13, 14],
  star: [1, 2, 3, 4, 5, 7, 8],
};

export const CARD_SIZES = {
  tiny: {
    container: 'w-8 h-12',
    mainIcon: 'h-4 w-4',
    cornerIcon: 'h-2 w-2',
    fontSize: 'text-[8px]',
  },
  small: {
    container: 'w-12 h-18',
    mainIcon: 'h-6 w-6',
    cornerIcon: 'h-3 w-3',
    fontSize: 'text-xs',
  },
  normal: {
    container: 'w-16 h-24',
    mainIcon: 'h-10 w-10',
    cornerIcon: 'h-4 w-4',
    fontSize: 'text-sm',
  },
  large: {
    container: 'w-20 h-28',
    mainIcon: 'h-12 w-12',
    cornerIcon: 'h-5 w-5',
    fontSize: 'text-base',
  },
  xlarge: {
    container: 'w-24 h-36',
    mainIcon: 'h-16 w-16',
    cornerIcon: 'h-6 w-6',
    fontSize: 'text-lg',
  },
} as const;

export type CardSize = keyof typeof CARD_SIZES;

export const AI_THINKING_MIN = 1500;
export const AI_THINKING_MAX = 2500;

export const GAME_PHASES = {
  READY: 'ready',
  VS_SCREEN: 'vs_screen',
  PLAYING: 'playing',
  SHAPE_SELECT: 'shape_select',
  FINISHED: 'finished',
} as const;
