import { useState, useCallback, useRef } from 'react';
import type { WhotCard, Shape, Player, GamePhase, MoveHistoryItem, GameState } from '../types';
import { createDeck, shuffleDeck, dealCards, drawCards, getInitialDiscardCard } from '../engine/deck';
import { getSpecialCardEffect, isWhotCard } from '../engine/rules';
import { INITIAL_HAND_SIZE, SPECIAL_CARDS } from '../constants';

interface UseGameStateReturn {
  state: GameState;
  initGame: () => void;
  resetGame: () => void;
  playCard: (card: WhotCard, player: Player, playSound: (type: string) => void) => void;
  drawCard: (count: number) => WhotCard[];
  setCalledShape: (shape: Shape | null) => void;
  setCurrentPlayer: (player: Player) => void;
  setMessage: (message: string) => void;
  setCheckUpCalled: (value: boolean) => void;
  setAiCheckUpCalled: (value: boolean) => void;
  setIsBlocked: (value: boolean) => void;
  setPendingPickUp: (value: number | ((prev: number) => number)) => void;
  setPlayerHand: (updater: WhotCard[] | ((prev: WhotCard[]) => WhotCard[])) => void;
  setAiHand: (updater: WhotCard[] | ((prev: WhotCard[]) => WhotCard[])) => void;
  setGamePhase: (phase: GamePhase) => void;
  setWinner: (winner: Player | null) => void;
  addToHistory: (player: Player, card: WhotCard | null, action: 'play' | 'draw' | 'checkup') => void;
  checkWinner: (player: Player, hand: WhotCard[], onGameEnd: (won: boolean) => void, playSound: (type: string) => void) => boolean;
}

export function useGameState(): UseGameStateReturn {
  const [deck, setDeck] = useState<WhotCard[]>([]);
  const [discardPile, setDiscardPile] = useState<WhotCard[]>([]);
  const [playerHand, setPlayerHand] = useState<WhotCard[]>([]);
  const [aiHand, setAiHand] = useState<WhotCard[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('player');
  const [gamePhase, setGamePhase] = useState<GamePhase>('ready');
  const [calledShape, setCalledShape] = useState<Shape | null>(null);
  const [pendingPickUp, setPendingPickUp] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [message, setMessage] = useState('');
  const [checkUpCalled, setCheckUpCalled] = useState(false);
  const [aiCheckUpCalled, setAiCheckUpCalled] = useState(false);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  
  const deckRef = useRef<WhotCard[]>([]);
  const discardRef = useRef<WhotCard[]>([]);

  const initGame = useCallback(() => {
    const newDeck = shuffleDeck(createDeck());
    
    const { dealt: playerCards, remaining: afterPlayer } = dealCards(newDeck, INITIAL_HAND_SIZE);
    const { dealt: aiCards, remaining: afterAI } = dealCards(afterPlayer, INITIAL_HAND_SIZE);
    const { card: firstDiscard, remaining: finalDeck } = getInitialDiscardCard(afterAI);
    
    deckRef.current = finalDeck;
    discardRef.current = [firstDiscard];
    
    setDeck(finalDeck);
    setDiscardPile([firstDiscard]);
    setPlayerHand(playerCards);
    setAiHand(aiCards);
    setCurrentPlayer('player');
    setGamePhase('playing');
    setCalledShape(null);
    setPendingPickUp(0);
    setIsBlocked(false);
    setWinner(null);
    setMessage('Your turn! Match by shape or number.');
    setCheckUpCalled(false);
    setAiCheckUpCalled(false);
    setMoveHistory([]);
  }, []);

  const resetGame = useCallback(() => {
    setGamePhase('ready');
    setWinner(null);
    setMessage('');
  }, []);

  const drawCard = useCallback((count: number): WhotCard[] => {
    const { drawn, newDeck, newDiscardPile } = drawCards(
      deckRef.current, 
      discardRef.current, 
      count
    );
    
    deckRef.current = newDeck;
    discardRef.current = newDiscardPile;
    
    setDeck(newDeck);
    setDiscardPile(newDiscardPile);
    
    return drawn;
  }, []);

  const playCard = useCallback((card: WhotCard, player: Player, playSound: (type: string) => void) => {
    if (player === 'player') {
      setPlayerHand(prev => prev.filter(c => c.id !== card.id));
    } else {
      setAiHand(prev => prev.filter(c => c.id !== card.id));
    }

    discardRef.current = [...discardRef.current, card];
    setDiscardPile(prev => [...prev, card]);

    addToHistory(player, card, 'play');

    if (isWhotCard(card)) {
      playSound('whotCard');
    } else if (SPECIAL_CARDS[card.number]) {
      playSound('specialCard');
    } else {
      playSound('cardPlay');
    }

    setCalledShape(null);

    const effect = getSpecialCardEffect(card);
    
    if (effect.blocksPlayer) {
      setIsBlocked(true);
    }
    
    if (effect.pickUpCount > 0) {
      setPendingPickUp(prev => prev + effect.pickUpCount);
    }
    
    if (effect.generalMarket) {
      const drawn = drawCard(1);
      if (player === 'player') {
        setAiHand(prev => [...prev, ...drawn]);
      } else {
        setPlayerHand(prev => [...prev, ...drawn]);
      }
    }
    
    if (effect.skipsPlayer) {
      setIsBlocked(true);
    }
  }, [drawCard]);

  const addToHistory = useCallback((
    player: Player, 
    card: WhotCard | null, 
    action: 'play' | 'draw' | 'checkup'
  ) => {
    const entry: MoveHistoryItem = {
      player,
      cardId: card?.id || '',
      cardNumber: card?.number || 0,
      cardShape: card?.shape || 'whot',
      action,
      timestamp: Date.now(),
    };
    setMoveHistory(prev => [...prev, entry]);
  }, []);

  const checkWinner = useCallback((
    player: Player, 
    hand: WhotCard[],
    onGameEnd: (won: boolean) => void,
    playSound: (type: string) => void
  ): boolean => {
    if (hand.length === 0) {
      setWinner(player);
      setGamePhase('finished');
      
      if (player === 'player') {
        playSound('victory');
        onGameEnd(true);
      } else {
        playSound('defeat');
        onGameEnd(false);
      }
      return true;
    }
    return false;
  }, []);

  const state: GameState = {
    deck,
    discardPile,
    playerHand,
    aiHand,
    currentPlayer,
    gamePhase,
    calledShape,
    pendingPickUp,
    isBlocked,
    winner,
    message,
    checkUpCalled,
    aiCheckUpCalled,
    moveHistory,
  };

  return {
    state,
    initGame,
    resetGame,
    playCard,
    drawCard,
    setCalledShape,
    setCurrentPlayer,
    setMessage,
    setCheckUpCalled,
    setAiCheckUpCalled,
    setIsBlocked,
    setPendingPickUp,
    setPlayerHand,
    setAiHand,
    setGamePhase,
    setWinner,
    addToHistory,
    checkWinner,
  };
}
