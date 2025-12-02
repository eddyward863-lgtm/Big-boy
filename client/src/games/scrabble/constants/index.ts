import type { TileDistribution, SquareType, BoardPosition } from '../types';

export const BOARD_SIZE = 15;
export const RACK_SIZE = 7;
export const BINGO_BONUS = 50;
export const MAX_CONSECUTIVE_PASSES = 6;
export const CENTER_POSITION: BoardPosition = { row: 7, col: 7 };

export const TILE_DISTRIBUTION: TileDistribution[] = [
  { letter: 'A', count: 9, points: 1 },
  { letter: 'B', count: 2, points: 3 },
  { letter: 'C', count: 2, points: 3 },
  { letter: 'D', count: 4, points: 2 },
  { letter: 'E', count: 12, points: 1 },
  { letter: 'F', count: 2, points: 4 },
  { letter: 'G', count: 3, points: 2 },
  { letter: 'H', count: 2, points: 4 },
  { letter: 'I', count: 9, points: 1 },
  { letter: 'J', count: 1, points: 8 },
  { letter: 'K', count: 1, points: 5 },
  { letter: 'L', count: 4, points: 1 },
  { letter: 'M', count: 2, points: 3 },
  { letter: 'N', count: 6, points: 1 },
  { letter: 'O', count: 8, points: 1 },
  { letter: 'P', count: 2, points: 3 },
  { letter: 'Q', count: 1, points: 10 },
  { letter: 'R', count: 6, points: 1 },
  { letter: 'S', count: 4, points: 1 },
  { letter: 'T', count: 6, points: 1 },
  { letter: 'U', count: 4, points: 1 },
  { letter: 'V', count: 2, points: 4 },
  { letter: 'W', count: 2, points: 4 },
  { letter: 'X', count: 1, points: 8 },
  { letter: 'Y', count: 2, points: 4 },
  { letter: 'Z', count: 1, points: 10 },
  { letter: '', count: 2, points: 0 },
];

export const LETTER_POINTS: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10, '': 0,
};

export const TRIPLE_WORD_POSITIONS: BoardPosition[] = [
  { row: 0, col: 0 }, { row: 0, col: 7 }, { row: 0, col: 14 },
  { row: 7, col: 0 }, { row: 7, col: 14 },
  { row: 14, col: 0 }, { row: 14, col: 7 }, { row: 14, col: 14 },
];

export const DOUBLE_WORD_POSITIONS: BoardPosition[] = [
  { row: 1, col: 1 }, { row: 1, col: 13 },
  { row: 2, col: 2 }, { row: 2, col: 12 },
  { row: 3, col: 3 }, { row: 3, col: 11 },
  { row: 4, col: 4 }, { row: 4, col: 10 },
  { row: 7, col: 7 },
  { row: 10, col: 4 }, { row: 10, col: 10 },
  { row: 11, col: 3 }, { row: 11, col: 11 },
  { row: 12, col: 2 }, { row: 12, col: 12 },
  { row: 13, col: 1 }, { row: 13, col: 13 },
];

export const TRIPLE_LETTER_POSITIONS: BoardPosition[] = [
  { row: 1, col: 5 }, { row: 1, col: 9 },
  { row: 5, col: 1 }, { row: 5, col: 5 }, { row: 5, col: 9 }, { row: 5, col: 13 },
  { row: 9, col: 1 }, { row: 9, col: 5 }, { row: 9, col: 9 }, { row: 9, col: 13 },
  { row: 13, col: 5 }, { row: 13, col: 9 },
];

export const DOUBLE_LETTER_POSITIONS: BoardPosition[] = [
  { row: 0, col: 3 }, { row: 0, col: 11 },
  { row: 2, col: 6 }, { row: 2, col: 8 },
  { row: 3, col: 0 }, { row: 3, col: 7 }, { row: 3, col: 14 },
  { row: 6, col: 2 }, { row: 6, col: 6 }, { row: 6, col: 8 }, { row: 6, col: 12 },
  { row: 7, col: 3 }, { row: 7, col: 11 },
  { row: 8, col: 2 }, { row: 8, col: 6 }, { row: 8, col: 8 }, { row: 8, col: 12 },
  { row: 11, col: 0 }, { row: 11, col: 7 }, { row: 11, col: 14 },
  { row: 12, col: 6 }, { row: 12, col: 8 },
  { row: 14, col: 3 }, { row: 14, col: 11 },
];

export function getSquareType(row: number, col: number): SquareType {
  if (row === 7 && col === 7) return 'center';
  
  if (TRIPLE_WORD_POSITIONS.some(p => p.row === row && p.col === col)) return 'tw';
  if (DOUBLE_WORD_POSITIONS.some(p => p.row === row && p.col === col)) return 'dw';
  if (TRIPLE_LETTER_POSITIONS.some(p => p.row === row && p.col === col)) return 'tl';
  if (DOUBLE_LETTER_POSITIONS.some(p => p.row === row && p.col === col)) return 'dl';
  
  return 'normal';
}

export const SQUARE_COLORS: Record<SquareType, { bg: string; text: string; border: string; label: string }> = {
  normal: {
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    text: 'text-amber-900 dark:text-amber-100',
    border: 'border-amber-200 dark:border-amber-700',
    label: '',
  },
  dl: {
    bg: 'bg-sky-200 dark:bg-sky-800/50',
    text: 'text-sky-800 dark:text-sky-200',
    border: 'border-sky-300 dark:border-sky-600',
    label: 'DL',
  },
  tl: {
    bg: 'bg-blue-500 dark:bg-blue-700',
    text: 'text-white',
    border: 'border-blue-600 dark:border-blue-500',
    label: 'TL',
  },
  dw: {
    bg: 'bg-pink-300 dark:bg-pink-700/50',
    text: 'text-pink-800 dark:text-pink-200',
    border: 'border-pink-400 dark:border-pink-600',
    label: 'DW',
  },
  tw: {
    bg: 'bg-red-600 dark:bg-red-800',
    text: 'text-white',
    border: 'border-red-700 dark:border-red-600',
    label: 'TW',
  },
  center: {
    bg: 'bg-pink-400 dark:bg-pink-600',
    text: 'text-white',
    border: 'border-pink-500 dark:border-pink-500',
    label: '',
  },
};

export const TILE_COLORS = {
  bg: 'bg-amber-50 dark:bg-amber-100',
  text: 'text-amber-900',
  border: 'border-amber-300',
  shadow: 'shadow-md shadow-amber-200/50',
  selected: 'ring-2 ring-primary ring-offset-2',
  dragging: 'opacity-50 scale-110',
  placed: 'bg-amber-100 dark:bg-amber-200',
  locked: 'bg-amber-200 dark:bg-amber-300',
};

export const AI_THINKING_MESSAGES = [
  'Analyzing the board...',
  'Searching for words...',
  'Calculating best move...',
  'Evaluating positions...',
  'Considering options...',
  'Finding opportunities...',
  'Checking dictionary...',
  'Optimizing score...',
];

export const AI_DIFFICULTY_CONFIG = {
  easy: {
    maxWordLength: 5,
    preferShortWords: true,
    usePremiumSquares: 0.3,
    thinkingTimeMin: 2000,
    thinkingTimeMax: 3000,
    vocabularySize: 'limited',
    strategicPlacement: false,
  },
  medium: {
    maxWordLength: 8,
    preferShortWords: false,
    usePremiumSquares: 0.6,
    thinkingTimeMin: 2500,
    thinkingTimeMax: 4000,
    vocabularySize: 'common',
    strategicPlacement: true,
  },
  hard: {
    maxWordLength: 15,
    preferShortWords: false,
    usePremiumSquares: 0.9,
    thinkingTimeMin: 3000,
    thinkingTimeMax: 5000,
    vocabularySize: 'full',
    strategicPlacement: true,
  },
};

export const ANIMATION_DURATIONS = {
  tilePlacement: 300,
  tileReturn: 200,
  scorePopup: 800,
  invalidShake: 500,
  bingoConfetti: 2000,
  turnChange: 500,
  gameEnd: 1500,
};

export const TIMER_CONFIG = {
  defaultTurnTime: 120,
  warningTime: 30,
  criticalTime: 10,
};

export const COMMON_WORDS = [
  'THE', 'AND', 'FOR', 'ARE', 'BUT', 'NOT', 'YOU', 'ALL', 'CAN', 'HAD',
  'HER', 'WAS', 'ONE', 'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS',
  'HOW', 'ITS', 'MAY', 'NEW', 'NOW', 'OLD', 'SEE', 'WAY', 'WHO', 'BOY',
  'DID', 'OWN', 'SAY', 'SHE', 'TOO', 'USE', 'CAT', 'DOG', 'RUN', 'BIG',
  'THAT', 'WITH', 'HAVE', 'THIS', 'WILL', 'YOUR', 'FROM', 'THEY', 'BEEN',
  'CALL', 'COME', 'EACH', 'FIND', 'GIVE', 'GOOD', 'JUST', 'KNOW', 'LIKE',
  'LONG', 'MAKE', 'MANY', 'MORE', 'ONLY', 'OVER', 'SUCH', 'TAKE', 'THAN',
  'THEM', 'THEN', 'VERY', 'WANT', 'WELL', 'WHAT', 'WHEN', 'WORK', 'YEAR',
  'ABOUT', 'AFTER', 'AGAIN', 'BEING', 'COULD', 'FIRST', 'GREAT', 'HOUSE',
  'LARGE', 'LITTLE', 'NEVER', 'OTHER', 'PLACE', 'POINT', 'RIGHT', 'SMALL',
  'SOUND', 'STILL', 'THEIR', 'THERE', 'THESE', 'THINK', 'THREE', 'UNDER',
  'WATER', 'WHERE', 'WHICH', 'WHILE', 'WORLD', 'WOULD', 'WRITE', 'YEARS',
];

export const HIGH_VALUE_TILES = ['J', 'K', 'Q', 'X', 'Z'];
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const CONSONANTS = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'];

export const GAME_MESSAGES = {
  firstMove: 'First word must cover the center star',
  invalidWord: 'Word not found in dictionary',
  mustConnect: 'Word must connect to existing tiles',
  notInLine: 'Tiles must be placed in a straight line',
  hasGaps: 'Tiles cannot have gaps between them',
  yourTurn: 'Your turn - place tiles or pass',
  aiTurn: "AI is thinking...",
  exchangeMode: 'Select tiles to exchange (max 7)',
  noTilesLeft: 'No tiles left in bag',
  gameOver: 'Game Over!',
  bingo: 'BINGO! +50 bonus points!',
  passed: 'Turn passed',
  exchanged: 'Tiles exchanged',
};

export const KEYBOARD_SHORTCUTS = {
  submit: 'Enter',
  clear: 'Escape',
  shuffle: 's',
  exchange: 'x',
  pass: 'p',
};
