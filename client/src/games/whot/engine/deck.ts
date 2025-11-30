import type { WhotCard, Shape } from '../types';
import { SHAPES, SHAPE_CARD_COUNTS, WHOT_CARD_COUNT, WHOT_CARD_NUMBER } from '../constants';

let cardIdCounter = 0;

function generateCardId(): string {
  return `card_${++cardIdCounter}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function createDeck(): WhotCard[] {
  const deck: WhotCard[] = [];
  cardIdCounter = 0;

  for (const shape of SHAPES) {
    const numbers = SHAPE_CARD_COUNTS[shape as Exclude<Shape, 'whot'>];
    for (const num of numbers) {
      deck.push({ 
        id: generateCardId(), 
        shape, 
        number: num 
      });
    }
  }

  for (let i = 0; i < WHOT_CARD_COUNT; i++) {
    deck.push({ 
      id: generateCardId(), 
      shape: 'whot', 
      number: WHOT_CARD_NUMBER 
    });
  }

  return deck;
}

export function shuffleDeck(deck: WhotCard[]): WhotCard[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealCards(
  deck: WhotCard[], 
  count: number
): { dealt: WhotCard[]; remaining: WhotCard[] } {
  const dealt = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { dealt, remaining };
}

export function drawCards(
  deck: WhotCard[],
  discardPile: WhotCard[],
  count: number
): { drawn: WhotCard[]; newDeck: WhotCard[]; newDiscardPile: WhotCard[] } {
  let currentDeck = [...deck];
  let currentDiscard = [...discardPile];
  const drawn: WhotCard[] = [];

  for (let i = 0; i < count; i++) {
    if (currentDeck.length === 0) {
      if (currentDiscard.length <= 1) break;
      
      const topCard = currentDiscard[currentDiscard.length - 1];
      const cardsToShuffle = currentDiscard.slice(0, -1);
      currentDeck = shuffleDeck(cardsToShuffle);
      currentDiscard = [topCard];
    }

    if (currentDeck.length > 0) {
      drawn.push(currentDeck[0]);
      currentDeck = currentDeck.slice(1);
    }
  }

  return {
    drawn,
    newDeck: currentDeck,
    newDiscardPile: currentDiscard,
  };
}

export function getInitialDiscardCard(deck: WhotCard[]): { 
  card: WhotCard; 
  remaining: WhotCard[] 
} {
  let cardIndex = deck.findIndex(c => 
    c.shape !== 'whot' && 
    ![1, 2, 5, 8, 14].includes(c.number)
  );
  
  if (cardIndex === -1) {
    cardIndex = deck.findIndex(c => c.shape !== 'whot');
  }
  
  if (cardIndex === -1) {
    cardIndex = 0;
  }

  const card = deck[cardIndex];
  const remaining = [...deck.slice(0, cardIndex), ...deck.slice(cardIndex + 1)];
  
  return { card, remaining };
}

export function initializeGame(handSize: number = 6): {
  playerHand: WhotCard[];
  aiHand: WhotCard[];
  deck: WhotCard[];
  discardPile: WhotCard[];
} {
  let deck = shuffleDeck(createDeck());
  
  const playerDeal = dealCards(deck, handSize);
  const playerHand = playerDeal.dealt;
  deck = playerDeal.remaining;
  
  const aiDeal = dealCards(deck, handSize);
  const aiHand = aiDeal.dealt;
  deck = aiDeal.remaining;
  
  const { card: startCard, remaining } = getInitialDiscardCard(deck);
  deck = remaining;
  
  return {
    playerHand,
    aiHand,
    deck,
    discardPile: [startCard],
  };
}
