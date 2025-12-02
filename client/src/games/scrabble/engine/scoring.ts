import type { 
  BoardSquare, 
  BoardPosition, 
  Tile, 
  PlacedWord,
  ScoreBreakdown,
  Direction,
  SquareType 
} from '../types';
import { BINGO_BONUS, RACK_SIZE, LETTER_POINTS } from '../constants';
import { 
  getSquare, 
  getWordTilesInDirection, 
  getDirection,
  getTileAt,
  getNewlyPlacedTiles
} from './board';

export function getTilePointValue(tile: Tile): number {
  if (tile.isBlank) return 0;
  return tile.points;
}

export function getLetterMultiplier(squareType: SquareType): number {
  switch (squareType) {
    case 'dl': return 2;
    case 'tl': return 3;
    default: return 1;
  }
}

export function getWordMultiplier(squareType: SquareType): number {
  switch (squareType) {
    case 'dw': return 2;
    case 'tw': return 3;
    case 'center': return 2;
    default: return 1;
  }
}

export function calculateWordScore(
  tiles: Tile[],
  positions: BoardPosition[],
  board: BoardSquare[][],
  newTilePositions: Set<string>
): number {
  if (tiles.length !== positions.length) {
    throw new Error('Tiles and positions must have same length');
  }
  
  let baseScore = 0;
  let wordMultiplier = 1;
  
  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const position = positions[i];
    const square = getSquare(board, position);
    
    if (!square) continue;
    
    const isNewTile = newTilePositions.has(`${position.row},${position.col}`);
    let letterScore = getTilePointValue(tile);
    
    if (isNewTile) {
      letterScore *= getLetterMultiplier(square.type);
      wordMultiplier *= getWordMultiplier(square.type);
    }
    
    baseScore += letterScore;
  }
  
  return baseScore * wordMultiplier;
}

export function calculateMoveScore(
  board: BoardSquare[][],
  placedTilePositions: BoardPosition[]
): { 
  totalScore: number; 
  words: PlacedWord[]; 
  isBingo: boolean;
} {
  if (placedTilePositions.length === 0) {
    return { totalScore: 0, words: [], isBingo: false };
  }
  
  const newTilePositions = new Set(
    placedTilePositions.map(p => `${p.row},${p.col}`)
  );
  
  const words = findAllFormedWords(board, placedTilePositions);
  
  let totalScore = 0;
  const scoredWords: PlacedWord[] = [];
  
  for (const word of words) {
    const wordScore = calculateWordScore(
      word.tiles,
      word.positions,
      board,
      newTilePositions
    );
    
    scoredWords.push({
      ...word,
      score: wordScore,
    });
    
    totalScore += wordScore;
  }
  
  const isBingo = placedTilePositions.length === RACK_SIZE;
  if (isBingo) {
    totalScore += BINGO_BONUS;
  }
  
  return { totalScore, words: scoredWords, isBingo };
}

export function findAllFormedWords(
  board: BoardSquare[][],
  placedTilePositions: BoardPosition[]
): PlacedWord[] {
  const words: PlacedWord[] = [];
  const addedWords = new Set<string>();
  
  const wordKey = (positions: BoardPosition[]) => 
    positions.map(p => `${p.row},${p.col}`).join('|');
  
  const direction = getDirection(placedTilePositions);
  
  if (placedTilePositions.length > 0) {
    const mainDirection = direction ?? 'horizontal';
    const firstPos = placedTilePositions[0];
    const { tiles, positions } = getWordTilesInDirection(board, firstPos, mainDirection);
    
    if (tiles.length >= 2) {
      const key = wordKey(positions);
      if (!addedWords.has(key)) {
        addedWords.add(key);
        words.push(createPlacedWord(tiles, positions, mainDirection));
      }
    }
  }
  
  const crossDirection: Direction = direction === 'horizontal' ? 'vertical' : 'horizontal';
  
  for (const pos of placedTilePositions) {
    const { tiles, positions } = getWordTilesInDirection(board, pos, crossDirection);
    
    if (tiles.length >= 2) {
      const key = wordKey(positions);
      if (!addedWords.has(key)) {
        addedWords.add(key);
        words.push(createPlacedWord(tiles, positions, crossDirection));
      }
    }
  }
  
  return words;
}

function createPlacedWord(
  tiles: Tile[],
  positions: BoardPosition[],
  direction: Direction
): PlacedWord {
  const word = tiles.map(t => t.letter).join('');
  
  return {
    word,
    tiles,
    positions,
    direction,
    score: 0,
    isValid: true,
    wordMultiplier: 1,
    letterMultipliers: tiles.map(() => 1),
  };
}

export function getScoreBreakdown(
  tiles: Tile[],
  positions: BoardPosition[],
  board: BoardSquare[][],
  newTilePositions: Set<string>
): ScoreBreakdown {
  const letterMultipliers: ScoreBreakdown['letterMultipliers'] = [];
  const wordMultipliers: ScoreBreakdown['wordMultipliers'] = [];
  let baseScore = 0;
  let totalWordMultiplier = 1;
  
  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const position = positions[i];
    const square = getSquare(board, position);
    
    if (!square) continue;
    
    const isNewTile = newTilePositions.has(`${position.row},${position.col}`);
    const tilePoints = getTilePointValue(tile);
    let letterMultiplier = 1;
    
    if (isNewTile) {
      letterMultiplier = getLetterMultiplier(square.type);
      const wordMult = getWordMultiplier(square.type);
      if (wordMult > 1) {
        totalWordMultiplier *= wordMult;
        wordMultipliers.push({ multiplier: wordMult });
      }
    }
    
    letterMultipliers.push({
      letter: tile.letter,
      multiplier: letterMultiplier,
      points: tilePoints * letterMultiplier,
    });
    
    baseScore += tilePoints * letterMultiplier;
  }
  
  const totalScore = baseScore * totalWordMultiplier;
  
  return {
    baseScore,
    letterMultipliers,
    wordMultipliers,
    bingoBonus: 0,
    totalScore,
  };
}

export function applyBingoBonus(score: number, tilesUsed: number): number {
  if (tilesUsed === RACK_SIZE) {
    return score + BINGO_BONUS;
  }
  return score;
}

export function calculatePotentialScore(
  board: BoardSquare[][],
  pendingTilePositions: BoardPosition[]
): number {
  if (pendingTilePositions.length === 0) return 0;
  
  const { totalScore } = calculateMoveScore(board, pendingTilePositions);
  return totalScore;
}

export function estimateWordScore(word: string): number {
  let score = 0;
  for (const letter of word.toUpperCase()) {
    score += LETTER_POINTS[letter] ?? 0;
  }
  return score;
}

export function calculateFinalScores(
  playerScore: number,
  aiScore: number,
  playerRack: Tile[],
  aiRack: Tile[],
  whoEmptiedRack: 'player' | 'ai' | null
): { playerFinal: number; aiFinal: number } {
  let playerFinal = playerScore;
  let aiFinal = aiScore;
  
  const playerRackValue = playerRack.reduce((sum, t) => sum + t.points, 0);
  const aiRackValue = aiRack.reduce((sum, t) => sum + t.points, 0);
  
  if (whoEmptiedRack === 'player') {
    playerFinal += aiRackValue;
    aiFinal -= aiRackValue;
  } else if (whoEmptiedRack === 'ai') {
    aiFinal += playerRackValue;
    playerFinal -= playerRackValue;
  } else {
    playerFinal -= playerRackValue;
    aiFinal -= aiRackValue;
  }
  
  return { playerFinal, aiFinal };
}

export function getHighestScoringWord(words: PlacedWord[]): PlacedWord | null {
  if (words.length === 0) return null;
  
  return words.reduce((highest, current) => 
    current.score > highest.score ? current : highest
  );
}

export function getAverageWordScore(words: PlacedWord[]): number {
  if (words.length === 0) return 0;
  
  const total = words.reduce((sum, word) => sum + word.score, 0);
  return Math.round(total / words.length);
}

export function evaluatePremiumSquareUsage(
  positions: BoardPosition[],
  board: BoardSquare[][]
): {
  doubleLetterCount: number;
  tripleLetterCount: number;
  doubleWordCount: number;
  tripleWordCount: number;
  premiumValue: number;
} {
  let doubleLetterCount = 0;
  let tripleLetterCount = 0;
  let doubleWordCount = 0;
  let tripleWordCount = 0;
  
  for (const pos of positions) {
    const square = getSquare(board, pos);
    if (!square) continue;
    
    switch (square.type) {
      case 'dl':
        doubleLetterCount++;
        break;
      case 'tl':
        tripleLetterCount++;
        break;
      case 'dw':
      case 'center':
        doubleWordCount++;
        break;
      case 'tw':
        tripleWordCount++;
        break;
    }
  }
  
  const premiumValue = 
    doubleLetterCount * 1 +
    tripleLetterCount * 2 +
    doubleWordCount * 5 +
    tripleWordCount * 10;
  
  return {
    doubleLetterCount,
    tripleLetterCount,
    doubleWordCount,
    tripleWordCount,
    premiumValue,
  };
}

export function calculateExpectedScore(
  word: string,
  startPosition: BoardPosition,
  direction: Direction,
  board: BoardSquare[][]
): number {
  const positions: BoardPosition[] = [];
  let { row, col } = startPosition;
  
  for (let i = 0; i < word.length; i++) {
    positions.push({ row, col });
    if (direction === 'horizontal') col++;
    else row++;
  }
  
  let baseScore = 0;
  let wordMultiplier = 1;
  
  for (let i = 0; i < word.length; i++) {
    const letter = word[i];
    const pos = positions[i];
    const square = getSquare(board, pos);
    const existingTile = getTileAt(board, pos);
    
    if (!square) continue;
    
    const letterPoints = LETTER_POINTS[letter] ?? 0;
    
    if (!existingTile) {
      baseScore += letterPoints * getLetterMultiplier(square.type);
      wordMultiplier *= getWordMultiplier(square.type);
    } else {
      baseScore += existingTile.points;
    }
  }
  
  return baseScore * wordMultiplier;
}

export function scoreComparison(
  score1: number,
  score2: number
): 'higher' | 'lower' | 'equal' {
  if (score1 > score2) return 'higher';
  if (score1 < score2) return 'lower';
  return 'equal';
}

export function isHighScore(score: number, threshold: number = 50): boolean {
  return score >= threshold;
}

export function formatScore(score: number): string {
  return score.toLocaleString();
}

export function calculateScoreDifference(
  playerScore: number,
  aiScore: number
): { difference: number; leader: 'player' | 'ai' | 'tie' } {
  const difference = Math.abs(playerScore - aiScore);
  
  let leader: 'player' | 'ai' | 'tie';
  if (playerScore > aiScore) {
    leader = 'player';
  } else if (aiScore > playerScore) {
    leader = 'ai';
  } else {
    leader = 'tie';
  }
  
  return { difference, leader };
}

export function getScoreMessage(score: number): string {
  if (score >= 100) return 'Incredible!';
  if (score >= 70) return 'Excellent!';
  if (score >= 50) return 'Great!';
  if (score >= 30) return 'Good!';
  if (score >= 15) return 'Nice!';
  return '';
}

export function calculateMoveWithDetails(
  board: BoardSquare[][]
): {
  totalScore: number;
  words: PlacedWord[];
  isBingo: boolean;
  breakdown: ScoreBreakdown[];
} {
  const newTiles = getNewlyPlacedTiles(board);
  const positions = newTiles.map(t => t.position);
  
  const { totalScore, words, isBingo } = calculateMoveScore(board, positions);
  
  const newTilePositions = new Set(positions.map(p => `${p.row},${p.col}`));
  
  const breakdown = words.map(word => 
    getScoreBreakdown(word.tiles, word.positions, board, newTilePositions)
  );
  
  return { totalScore, words, isBingo, breakdown };
}
