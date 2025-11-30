import type { Token, DiceCount, DiceResult, LudoGameState } from '../types';
import { secureRandom } from '@/games/shared';

export const createInitialTokens = (): Token[] => [
  { id: 0, player: 'player', position: -1, isHome: true, isFinished: false },
  { id: 1, player: 'player', position: -1, isHome: true, isFinished: false },
  { id: 2, player: 'player', position: -1, isHome: true, isFinished: false },
  { id: 3, player: 'player', position: -1, isHome: true, isFinished: false },
  { id: 4, player: 'ai', position: -1, isHome: true, isFinished: false },
  { id: 5, player: 'ai', position: -1, isHome: true, isFinished: false },
  { id: 6, player: 'ai', position: -1, isHome: true, isFinished: false },
  { id: 7, player: 'ai', position: -1, isHome: true, isFinished: false },
];

export const createInitialDiceResult = (diceCount: DiceCount): DiceResult => ({
  values: Array(diceCount).fill(1),
  total: diceCount,
  hasSix: false,
});

export const createInitialGameState = (diceCount: DiceCount = 1): LudoGameState => ({
  gamePhase: 'settings',
  diceCount,
  tokens: createInitialTokens(),
  currentPlayer: 'player',
  diceResult: createInitialDiceResult(diceCount),
  isRolling: false,
  hasRolled: false,
  message: 'Roll the dice to start!',
  gameOver: false,
  winner: null,
  consecutiveSixes: 0,
  movableTokens: [],
  moveHistory: [],
  lastMove: null,
  isAiThinking: false,
  isMuted: false,
});

export const rollSingleDie = (): number => {
  return Math.floor(secureRandom() * 6) + 1;
};

export const rollDiceSet = (count: DiceCount): DiceResult => {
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

export const resetGameState = (diceCount: DiceCount): Partial<LudoGameState> => ({
  tokens: createInitialTokens(),
  currentPlayer: 'player',
  diceResult: createInitialDiceResult(diceCount),
  hasRolled: false,
  gameOver: false,
  winner: null,
  consecutiveSixes: 0,
  movableTokens: [],
  isAiThinking: false,
  moveHistory: [],
  lastMove: null,
  message: 'Roll the dice to start!',
});
