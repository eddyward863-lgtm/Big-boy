import type { WhotCard, Shape, AICardSelection } from '../types';
import { SPECIAL_CARDS, SHAPES } from '../constants';
import { canPlayCard, canCounterPickUp } from './rules';

export function getAIThinkingTime(complexity: 'simple' | 'medium' | 'complex'): number {
  const base = { simple: 800, medium: 1200, complex: 1800 };
  const variance = Math.random() * 400 - 200;
  return base[complexity] + variance;
}

export function determineComplexity(
  playableCards: WhotCard[],
  pendingPickUp: number
): 'simple' | 'medium' | 'complex' {
  if (pendingPickUp > 0) {
    const hasCounter = playableCards.some(c => 
      canCounterPickUp(c, pendingPickUp)
    );
    return hasCounter ? 'complex' : 'simple';
  }

  if (playableCards.length > 3) return 'complex';
  if (playableCards.length > 1) return 'medium';
  return 'simple';
}

export function selectAICard(
  playableCards: WhotCard[],
  allCards: WhotCard[],
  topCard: WhotCard,
  currentCalledShape: Shape | null,
  playerCardCount: number
): AICardSelection {
  const whotCards = playableCards.filter(c => c.shape === 'whot');
  const specialCards = playableCards.filter(c => 
    SPECIAL_CARDS[c.number] && c.shape !== 'whot'
  );
  const normalCards = playableCards.filter(c => 
    !SPECIAL_CARDS[c.number] && c.shape !== 'whot'
  );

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
    if (specialCards.length > 0 && specialCards[0].shape !== 'whot') {
      return { card: specialCards[0], complexity: 'medium' };
    }
  }

  if (normalCards.length === 0 && specialCards.length === 0 && whotCards.length > 0) {
    return { card: whotCards[0], complexity: 'complex' };
  }

  if (normalCards.length > 0) {
    const shapeCounts: Record<Shape, number> = { 
      circle: 0, triangle: 0, cross: 0, square: 0, star: 0, whot: 0 
    };
    allCards.forEach(c => {
      if (c.shape !== 'whot') shapeCounts[c.shape]++;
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
    return { 
      card: specialCards[Math.floor(Math.random() * specialCards.length)], 
      complexity: 'complex' 
    };
  }

  return { 
    card: playableCards[Math.floor(Math.random() * playableCards.length)], 
    complexity: 'simple' 
  };
}

export function selectAIShape(aiHand: WhotCard[]): Shape {
  const shapeCounts: Record<Shape, number> = { 
    circle: 0, triangle: 0, cross: 0, square: 0, star: 0, whot: 0 
  };

  aiHand.forEach(c => {
    if (c.shape !== 'whot') {
      shapeCounts[c.shape]++;
    }
  });

  let maxCount = 0;
  let bestShape: Shape = SHAPES[0];

  for (const shape of SHAPES) {
    if (shapeCounts[shape] > maxCount) {
      maxCount = shapeCounts[shape];
      bestShape = shape;
    }
  }

  return bestShape;
}

export function shouldAIPlayCard(
  playableCards: WhotCard[],
  pendingPickUp: number
): boolean {
  if (pendingPickUp > 0) {
    return playableCards.some(c => canCounterPickUp(c, pendingPickUp));
  }
  return playableCards.length > 0;
}

export function getAICounterCard(
  aiHand: WhotCard[],
  pendingPickUp: number
): WhotCard | null {
  return aiHand.find(c => canCounterPickUp(c, pendingPickUp)) || null;
}
