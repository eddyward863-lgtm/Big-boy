import { useCallback, useRef, useEffect } from 'react';
import type { WhotCard, Shape, Player } from '../types';
import { 
  selectAICard, 
  selectAIShape, 
  getAIThinkingTime, 
  determineComplexity,
  getAICounterCard 
} from '../engine/ai';
import { canPlayCard, getSpecialCardEffect } from '../engine/rules';
import { SPECIAL_CARDS } from '../constants';

interface UseWhotAIProps {
  gamePhase: 'ready' | 'playing' | 'finished';
  currentPlayer: Player;
  aiHand: WhotCard[];
  playerHand: WhotCard[];
  topCard: WhotCard | undefined;
  calledShape: Shape | null;
  pendingPickUp: number;
  isBlocked: boolean;
  aiCheckUpCalled: boolean;
  onPlayCard: (card: WhotCard) => void;
  onDraw: (count: number) => WhotCard[];
  onCallShape: (shape: Shape) => void;
  onCheckUp: () => void;
  onTurnEnd: (nextPlayer: Player) => void;
  onAiHandUpdate: (cards: WhotCard[]) => void;
  onCheckWinner: (player: Player, hand: WhotCard[]) => boolean;
  onSetAiCheckUpCalled: (value: boolean) => void;
  playSound: (type: 'cardPlay' | 'cardDraw' | 'specialCard' | 'whotCard' | 'checkUp' | 'lastCard') => void;
  addToHistory: (player: Player, card: WhotCard | null, action: 'play' | 'draw' | 'checkup') => void;
  onMessage: (message: string) => void;
  onShowLastCardAnnouncement: (player: Player | null) => void;
  onShowCheckUpAnnouncement: (player: Player | null) => void;
}

export function useWhotAI({
  gamePhase,
  currentPlayer,
  aiHand,
  playerHand,
  topCard,
  calledShape,
  pendingPickUp,
  isBlocked,
  aiCheckUpCalled,
  onPlayCard,
  onDraw,
  onCallShape,
  onTurnEnd,
  onAiHandUpdate,
  onCheckWinner,
  onSetAiCheckUpCalled,
  playSound,
  addToHistory,
  onMessage,
  onShowLastCardAnnouncement,
  onShowCheckUpAnnouncement,
}: UseWhotAIProps) {
  const isThinkingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAITimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const executeAITurn = useCallback(() => {
    if (gamePhase !== 'playing' || currentPlayer !== 'ai' || !topCard) return;
    if (isThinkingRef.current) return;

    isThinkingRef.current = true;

    if (pendingPickUp > 0) {
      const counterCard = getAICounterCard(aiHand, pendingPickUp);
      
      if (counterCard) {
        const thinkingTime = getAIThinkingTime('complex');
        
        timeoutRef.current = setTimeout(() => {
          onPlayCard(counterCard);
          const updatedHand = aiHand.filter(c => c.id !== counterCard.id);
          onAiHandUpdate(updatedHand);
          
          if (onCheckWinner('ai', updatedHand)) {
            isThinkingRef.current = false;
            return;
          }
          
          onTurnEnd('player');
          onMessage('Your turn!');
          isThinkingRef.current = false;
        }, thinkingTime);
      } else {
        const thinkingTime = getAIThinkingTime('simple');
        
        timeoutRef.current = setTimeout(() => {
          const drawnCards = onDraw(pendingPickUp);
          onAiHandUpdate([...aiHand, ...drawnCards]);
          playSound('cardDraw');
          addToHistory('ai', drawnCards[0], 'draw');
          onMessage(`AI picked ${drawnCards.length} cards. Your turn!`);
          onTurnEnd('player');
          isThinkingRef.current = false;
        }, thinkingTime);
      }
      return;
    }

    const playableCards = aiHand.filter(c => canPlayCard(c, topCard, calledShape));
    const complexity = determineComplexity(playableCards, pendingPickUp);
    const thinkingTime = getAIThinkingTime(complexity);

    if (playableCards.length > 0) {
      const { card: cardToPlay } = selectAICard(
        playableCards, 
        aiHand, 
        topCard, 
        calledShape, 
        playerHand.length
      );
      
      const updatedHand = aiHand.filter(c => c.id !== cardToPlay.id);

      if (updatedHand.length === 1 && !aiCheckUpCalled) {
        onSetAiCheckUpCalled(true);
        playSound('checkUp');
        addToHistory('ai', null, 'checkup');
        onShowCheckUpAnnouncement('ai');
        
        timeoutRef.current = setTimeout(() => {
          onShowCheckUpAnnouncement(null);
          executeCardPlay(cardToPlay, updatedHand);
        }, 1200);
        return;
      }

      timeoutRef.current = setTimeout(() => {
        executeCardPlay(cardToPlay, updatedHand);
      }, thinkingTime);
    } else {
      timeoutRef.current = setTimeout(() => {
        const drawnCards = onDraw(1);
        if (drawnCards.length > 0) {
          onAiHandUpdate([...aiHand, ...drawnCards]);
          playSound('cardDraw');
          addToHistory('ai', drawnCards[0], 'draw');
          onMessage('AI picked a card. Your turn!');
        }
        onTurnEnd('player');
        isThinkingRef.current = false;
      }, thinkingTime);
    }

    function executeCardPlay(card: WhotCard, updatedHand: WhotCard[]) {
      onPlayCard(card);
      onAiHandUpdate(updatedHand);

      if (onCheckWinner('ai', updatedHand)) {
        isThinkingRef.current = false;
        return;
      }

      if (updatedHand.length === 1) {
        playSound('lastCard');
        onShowLastCardAnnouncement('ai');
        setTimeout(() => onShowLastCardAnnouncement(null), 1500);
      }

      if (card.shape === 'whot') {
        const selectedShape = selectAIShape(updatedHand);
        playSound('whotCard');
        
        setTimeout(() => {
          onCallShape(selectedShape);
          onMessage(`AI called ${selectedShape}!`);
          
          if (!isBlocked) {
            onTurnEnd('player');
            onMessage('Your turn!');
          }
          isThinkingRef.current = false;
        }, 500);
        return;
      }

      const effect = getSpecialCardEffect(card);
      
      if (SPECIAL_CARDS[card.number]) {
        playSound('specialCard');
      } else {
        playSound('cardPlay');
      }

      if (!isBlocked && !effect.blocksPlayer && !effect.skipsPlayer) {
        onTurnEnd('player');
        onMessage('Your turn!');
      } else if (isBlocked || effect.blocksPlayer || effect.skipsPlayer) {
        onMessage('AI plays again!');
        isThinkingRef.current = false;
        setTimeout(() => {
          executeAITurn();
        }, 500);
        return;
      }

      isThinkingRef.current = false;
    }
  }, [
    gamePhase,
    currentPlayer,
    aiHand,
    playerHand.length,
    topCard,
    calledShape,
    pendingPickUp,
    isBlocked,
    aiCheckUpCalled,
    onPlayCard,
    onDraw,
    onCallShape,
    onTurnEnd,
    onAiHandUpdate,
    onCheckWinner,
    onSetAiCheckUpCalled,
    playSound,
    addToHistory,
    onMessage,
    onShowLastCardAnnouncement,
    onShowCheckUpAnnouncement,
  ]);

  useEffect(() => {
    if (gamePhase === 'playing' && currentPlayer === 'ai' && !isThinkingRef.current) {
      executeAITurn();
    }
  }, [gamePhase, currentPlayer, executeAITurn]);

  useEffect(() => {
    return () => clearAITimeout();
  }, [clearAITimeout]);

  return {
    isThinking: isThinkingRef.current,
    clearAITimeout,
  };
}
