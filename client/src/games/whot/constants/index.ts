import { Circle, Triangle, Plus, Square, Star, Sparkles } from 'lucide-react';
import type { Shape, SpecialCardInfo, ShapeColorConfig, ShapeIconMap } from '../types';

export const SHAPES: Shape[] = ['circle', 'triangle', 'cross', 'square', 'star'];

export const SHAPE_COLORS: Record<Shape, ShapeColorConfig> = {
  circle: { 
    bg: 'bg-red-500', 
    text: 'text-red-500', 
    border: 'border-red-500', 
    glow: 'shadow-red-500/50' 
  },
  triangle: { 
    bg: 'bg-blue-500', 
    text: 'text-blue-500', 
    border: 'border-blue-500', 
    glow: 'shadow-blue-500/50' 
  },
  cross: { 
    bg: 'bg-yellow-500', 
    text: 'text-yellow-500', 
    border: 'border-yellow-500', 
    glow: 'shadow-yellow-500/50' 
  },
  square: { 
    bg: 'bg-green-500', 
    text: 'text-green-500', 
    border: 'border-green-500', 
    glow: 'shadow-green-500/50' 
  },
  star: { 
    bg: 'bg-purple-500', 
    text: 'text-purple-500', 
    border: 'border-purple-500', 
    glow: 'shadow-purple-500/50' 
  },
  whot: { 
    bg: 'bg-gradient-to-br from-orange-500 to-pink-500', 
    text: 'text-orange-500', 
    border: 'border-orange-500', 
    glow: 'shadow-orange-500/50' 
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
  1: { name: 'Hold On', effect: 'Blocks the next player' },
  2: { name: 'Pick Two', effect: 'Next player picks 2 cards' },
  5: { name: 'Pick Three', effect: 'Next player picks 3 cards' },
  8: { name: 'Suspension', effect: 'Skip the next player' },
  14: { name: 'General Market', effect: 'All players pick one card' },
  20: { name: 'Whot!', effect: 'Wild card - call any shape' },
};

export const INITIAL_HAND_SIZE = 6;
export const WHOT_CARD_NUMBER = 20;
export const WHOT_CARD_COUNT = 5;
export const CARDS_PER_SHAPE = 14;

export const CARD_SIZES = {
  small: {
    container: 'w-12 h-18 text-xs',
    mainIcon: 'h-6 w-6',
    cornerIcon: 'h-4 w-4',
  },
  normal: {
    container: 'w-16 h-24 text-sm',
    mainIcon: 'h-10 w-10',
    cornerIcon: 'h-6 w-6',
  },
  large: {
    container: 'w-20 h-30 text-base',
    mainIcon: 'h-14 w-14',
    cornerIcon: 'h-8 w-8',
  },
} as const;

export type CardSize = keyof typeof CARD_SIZES;
