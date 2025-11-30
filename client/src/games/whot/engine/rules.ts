import type { WhotCard, Shape, Player } from '../types';
import { SPECIAL_CARDS, WHOT_CARD_NUMBER } from '../constants';

export function canPlayCard(
  card: WhotCard, 
  topCard: WhotCard, 
  calledShape: Shape | null
): boolean {
  if (card.shape === 'whot') return true;
  
  if (calledShape && card.shape === calledShape) return true;
  
  if (!calledShape) {
    if (card.shape === topCard.shape) return true;
    if (card.number === topCard.number) return true;
  }
  
  return false;
}

export function canCounterPickUp(
  card: WhotCard, 
  pendingPickUp: number
): boolean {
  if (card.number === 2 && pendingPickUp <= 4) return true;
  if (card.number === 5 && pendingPickUp <= 6) return true;
  return false;
}

export function getPlayableCards(
  hand: WhotCard[],
  topCard: WhotCard,
  calledShape: Shape | null,
  pendingPickUp: number
): WhotCard[] {
  if (pendingPickUp > 0) {
    return hand.filter(card => canCounterPickUp(card, pendingPickUp));
  }
  return hand.filter(card => canPlayCard(card, topCard, calledShape));
}

export function isSpecialCard(card: WhotCard): boolean {
  return card.number in SPECIAL_CARDS;
}

export function isWhotCard(card: WhotCard): boolean {
  return card.shape === 'whot' || card.number === WHOT_CARD_NUMBER;
}

export function getSpecialCardEffect(card: WhotCard): {
  blocksPlayer: boolean;
  pickUpCount: number;
  skipsPlayer: boolean;
  generalMarket: boolean;
  isWild: boolean;
} {
  const result = {
    blocksPlayer: false,
    pickUpCount: 0,
    skipsPlayer: false,
    generalMarket: false,
    isWild: false,
  };

  switch (card.number) {
    case 1: // Hold On
      result.blocksPlayer = true;
      break;
    case 2: // Pick Two
      result.pickUpCount = 2;
      break;
    case 5: // Pick Three
      result.pickUpCount = 3;
      break;
    case 8: // Suspension
      result.skipsPlayer = true;
      break;
    case 14: // General Market
      result.generalMarket = true;
      break;
    case 20: // Whot!
      result.isWild = true;
      break;
  }

  return result;
}

export function getCardDisplayNumber(num: number): string {
  if (num === WHOT_CARD_NUMBER) return 'W';
  return num.toString();
}

export function calculateHandScore(hand: WhotCard[]): number {
  return hand.reduce((sum, card) => {
    if (card.number === WHOT_CARD_NUMBER) return sum + 20;
    return sum + card.number;
  }, 0);
}

export function checkForWinner(
  playerHand: WhotCard[],
  aiHand: WhotCard[]
): Player | null {
  if (playerHand.length === 0) return 'player';
  if (aiHand.length === 0) return 'ai';
  return null;
}

export function requiresCheckUp(handSize: number, checkUpCalled: boolean): boolean {
  return handSize === 2 && !checkUpCalled;
}

export function isLastCard(handSize: number): boolean {
  return handSize === 1;
}

export function getNextPlayer(
  currentPlayer: Player,
  isBlocked: boolean,
  cardPlayed: WhotCard | null
): Player {
  if (isBlocked) {
    return currentPlayer;
  }

  if (cardPlayed && isSpecialCard(cardPlayed)) {
    const effect = getSpecialCardEffect(cardPlayed);
    if (effect.blocksPlayer || effect.skipsPlayer) {
      return currentPlayer;
    }
  }

  return currentPlayer === 'player' ? 'ai' : 'player';
}
