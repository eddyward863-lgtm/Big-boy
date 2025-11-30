import { useState, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from '@/lib/haptics';
import type { WhotGameProps, WhotCard as WhotCardType, Shape, Player, WhotSoundType } from './types';
import { SPECIAL_CARDS } from './constants';
import { canPlayCard, canCounterPickUp, getSpecialCardEffect, isWhotCard } from './engine/rules';
import { selectAIShape, getAIThinkingTime, determineComplexity, selectAICard, getAICounterCard } from './engine/ai';
import { useWhotAudio } from './hooks/useWhotAudio';
import { useGameState } from './hooks/useGameState';
import {
  SettingsPanel,
  GameOver,
  GameBoard,
  PlayerHand,
  GameStatus,
  HistoryPanel,
  ShapeSelector,
  LastCardAnnouncement,
  CheckUpAnnouncement,
} from './components';

export function WhotGame({ stake, onGameEnd, isPractice, onPlayAgain, onExit }: WhotGameProps) {
  const {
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
  } = useGameState();

  const {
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
  } = state;

  const { playSound, initAudio, setMuted } = useWhotAudio();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showShapeSelector, setShowShapeSelector] = useState(false);
  const [pendingWhotCard, setPendingWhotCard] = useState<WhotCardType | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [showLastCardAnnouncement, setShowLastCardAnnouncement] = useState<Player | null>(null);
  const [showCheckUpAnnouncement, setShowCheckUpAnnouncement] = useState<Player | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const aiTurnRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMuted(!soundEnabled);
  }, [soundEnabled, setMuted]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleInitGame = useCallback(() => {
    initAudio();
    initGame();
    playSound('shuffle');
    hapticFeedback('medium');
  }, [initAudio, initGame, playSound]);

  const handleCheckWinner = useCallback((player: Player, hand: WhotCardType[]): boolean => {
    if (hand.length === 0) {
      setWinner(player);
      setGamePhase('finished');
      
      if (player === 'player') {
        playSound('victory');
        hapticSuccess();
        setShowConfetti(true);
        onGameEnd(true);
      } else {
        playSound('defeat');
        hapticError();
        onGameEnd(false);
      }
      return true;
    }
    return false;
  }, [playSound, onGameEnd, setWinner, setGamePhase]);

  const handlePlayCard = useCallback((card: WhotCardType, player: Player) => {
    if (player === 'player') {
      setPlayerHand(prev => prev.filter(c => c.id !== card.id));
    } else {
      setAiHand(prev => prev.filter(c => c.id !== card.id));
    }

    addToHistory(player, card, 'play');

    if (isWhotCard(card)) {
      playSound('whotCard');
      if (player === 'player') {
        setPendingWhotCard(card);
        setShowShapeSelector(true);
      } else {
        const selectedShape = selectAIShape(aiHand);
        setCalledShape(selectedShape);
        setMessage(`AI called ${selectedShape}!`);
      }
    } else if (SPECIAL_CARDS[card.number]) {
      playSound('specialCard');
      hapticNotification();
    } else {
      playSound('cardPlay');
      hapticFeedback('light');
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
  }, [playSound, drawCard, addToHistory, setPlayerHand, setAiHand, setCalledShape, setMessage, setIsBlocked, setPendingPickUp, aiHand]);

  const handleShapeSelection = useCallback((shape: Shape) => {
    setShowShapeSelector(false);
    playSound('whotCard');
    hapticSuccess();
    setCalledShape(shape);
    setPendingWhotCard(null);
    setMessage(`You called ${shape}!`);
    
    const updatedHand = playerHand.filter(c => c.id !== pendingWhotCard?.id);
    if (handleCheckWinner('player', updatedHand)) return;
    
    if (!isBlocked) {
      setCurrentPlayer('ai');
    } else {
      setIsBlocked(false);
    }
  }, [playerHand, pendingWhotCard, isBlocked, handleCheckWinner, playSound, setCalledShape, setMessage, setCurrentPlayer, setIsBlocked]);

  const handlePlayerCardClick = useCallback((card: WhotCardType) => {
    if (gamePhase !== 'playing' || currentPlayer !== 'player' || isAiThinking) return;
    
    const topCard = discardPile[discardPile.length - 1];
    
    if (pendingPickUp > 0) {
      if (canCounterPickUp(card, pendingPickUp)) {
        handlePlayCard(card, 'player');
        const updatedHand = playerHand.filter(c => c.id !== card.id);
        if (handleCheckWinner('player', updatedHand)) return;
        setCurrentPlayer('ai');
        return;
      } else {
        playSound('invalidMove');
        hapticError();
        setMessage('You must play a matching pick card or draw!');
        return;
      }
    }
    
    if (!canPlayCard(card, topCard, calledShape)) {
      playSound('invalidMove');
      hapticError();
      setMessage('Invalid move! Match by shape or number.');
      return;
    }
    
    if (playerHand.length === 2 && !checkUpCalled) {
      playSound('invalidMove');
      hapticError();
      setMessage("You must call 'Check Up' before playing second-to-last card!");
      
      const drawnCards = drawCard(2);
      if (drawnCards.length > 0) {
        setPlayerHand(prev => [...prev, ...drawnCards]);
        playSound('cardDraw');
      }
      return;
    }
    
    handlePlayCard(card, 'player');
    
    if (card.shape === 'whot') return;
    
    const updatedHand = playerHand.filter(c => c.id !== card.id);
    
    if (updatedHand.length === 1 && !showLastCardAnnouncement) {
      playSound('lastCard');
      setShowLastCardAnnouncement('player');
      setTimeout(() => setShowLastCardAnnouncement(null), 1500);
    }
    
    if (handleCheckWinner('player', updatedHand)) return;
    
    setCheckUpCalled(false);
    
    if (!isBlocked && !SPECIAL_CARDS[card.number]) {
      setCurrentPlayer('ai');
      setMessage("AI's turn...");
    } else if (isBlocked) {
      setIsBlocked(false);
      setMessage('Your turn again!');
    }
  }, [
    gamePhase, currentPlayer, isAiThinking, discardPile, pendingPickUp, 
    calledShape, playerHand, checkUpCalled, handlePlayCard, handleCheckWinner, 
    isBlocked, playSound, drawCard, showLastCardAnnouncement,
    setCurrentPlayer, setMessage, setCheckUpCalled, setIsBlocked, setPlayerHand
  ]);

  const handlePlayerDraw = useCallback(() => {
    if (gamePhase !== 'playing' || currentPlayer !== 'player' || isAiThinking) return;
    
    const count = pendingPickUp > 0 ? pendingPickUp : 1;
    const drawnCards = drawCard(count);
    
    if (drawnCards.length > 0) {
      setPlayerHand(prev => [...prev, ...drawnCards]);
      playSound('cardDraw');
      hapticFeedback('light');
      setMessage(`You picked ${drawnCards.length} card(s).`);
      setPendingPickUp(0);
      addToHistory('player', drawnCards[0], 'draw');
      
      if (!isBlocked) {
        setCurrentPlayer('ai');
      } else {
        setIsBlocked(false);
      }
    }
  }, [gamePhase, currentPlayer, isAiThinking, pendingPickUp, drawCard, isBlocked, playSound, addToHistory, setPlayerHand, setMessage, setPendingPickUp, setCurrentPlayer, setIsBlocked]);

  const handleCheckUp = useCallback(() => {
    if (playerHand.length === 2 && !checkUpCalled) {
      setCheckUpCalled(true);
      playSound('checkUp');
      hapticNotification();
      setMessage('Check Up! One card left after this!');
      addToHistory('player', null, 'checkup');
      
      setShowCheckUpAnnouncement('player');
      setTimeout(() => setShowCheckUpAnnouncement(null), 1200);
    }
  }, [playerHand.length, checkUpCalled, playSound, addToHistory, setCheckUpCalled, setMessage]);

  useEffect(() => {
    if (gamePhase !== 'playing' || currentPlayer !== 'ai' || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    setIsAiThinking(true);
    
    const topCard = discardPile[discardPile.length - 1];
    const playableCards = aiHand.filter(c => canPlayCard(c, topCard, calledShape));
    const complexity = determineComplexity(playableCards, pendingPickUp);
    let thinkingTime = getAIThinkingTime(complexity);
    
    timeoutRef.current = setTimeout(() => {
      if (pendingPickUp > 0) {
        const counterCard = getAICounterCard(aiHand, pendingPickUp);
        
        if (counterCard) {
          handlePlayCard(counterCard, 'ai');
          const updatedHand = aiHand.filter(c => c.id !== counterCard.id);
          if (handleCheckWinner('ai', updatedHand)) {
            setIsAiThinking(false);
            aiTurnRef.current = false;
            return;
          }
          setCurrentPlayer('player');
          setMessage('Your turn!');
        } else {
          const drawnCards = drawCard(pendingPickUp);
          setAiHand(prev => [...prev, ...drawnCards]);
          playSound('cardDraw');
          setPendingPickUp(0);
          addToHistory('ai', drawnCards[0], 'draw');
          setMessage(`AI picked ${drawnCards.length} cards. Your turn!`);
          setCurrentPlayer('player');
        }
        setIsAiThinking(false);
        aiTurnRef.current = false;
        return;
      }
      
      if (playableCards.length > 0) {
        const { card: cardToPlay } = selectAICard(playableCards, aiHand, topCard, calledShape, playerHand.length);
        const updatedHand = aiHand.filter(c => c.id !== cardToPlay.id);
        
        if (updatedHand.length === 1 && !aiCheckUpCalled) {
          setAiCheckUpCalled(true);
          playSound('checkUp');
          addToHistory('ai', null, 'checkup');
          setShowCheckUpAnnouncement('ai');
          
          setTimeout(() => {
            setShowCheckUpAnnouncement(null);
            handlePlayCard(cardToPlay, 'ai');
            
            if (handleCheckWinner('ai', updatedHand)) {
              setIsAiThinking(false);
              aiTurnRef.current = false;
              return;
            }
            
            if (updatedHand.length === 1) {
              playSound('lastCard');
              setShowLastCardAnnouncement('ai');
              setTimeout(() => setShowLastCardAnnouncement(null), 1500);
            }
            
            if (cardToPlay.shape === 'whot') {
              const selectedShape = selectAIShape(updatedHand);
              setCalledShape(selectedShape);
              setMessage(`AI called ${selectedShape}!`);
              
              setTimeout(() => {
                if (!isBlocked) {
                  setCurrentPlayer('player');
                  setMessage('Your turn!');
                } else {
                  setIsBlocked(false);
                }
                setIsAiThinking(false);
                aiTurnRef.current = false;
              }, 500);
              return;
            }
            
            if (!isBlocked && !SPECIAL_CARDS[cardToPlay.number]) {
              setCurrentPlayer('player');
              setMessage('Your turn!');
            } else if (isBlocked) {
              setIsBlocked(false);
              setMessage('AI plays again!');
              aiTurnRef.current = false;
              setTimeout(() => {
                setCurrentPlayer('ai');
              }, 500);
              setIsAiThinking(false);
              return;
            }
            
            setIsAiThinking(false);
            aiTurnRef.current = false;
          }, 1200);
          return;
        }
        
        handlePlayCard(cardToPlay, 'ai');
        
        if (handleCheckWinner('ai', updatedHand)) {
          setIsAiThinking(false);
          aiTurnRef.current = false;
          return;
        }
        
        if (updatedHand.length === 1) {
          playSound('lastCard');
          setShowLastCardAnnouncement('ai');
          setTimeout(() => setShowLastCardAnnouncement(null), 1500);
        }
        
        if (cardToPlay.shape === 'whot') {
          const selectedShape = selectAIShape(updatedHand);
          setCalledShape(selectedShape);
          setMessage(`AI called ${selectedShape}!`);
          
          setTimeout(() => {
            if (!isBlocked) {
              setCurrentPlayer('player');
              setMessage('Your turn!');
            } else {
              setIsBlocked(false);
            }
            setIsAiThinking(false);
            aiTurnRef.current = false;
          }, 500);
          return;
        }
        
        if (!isBlocked && !SPECIAL_CARDS[cardToPlay.number]) {
          setCurrentPlayer('player');
          setMessage('Your turn!');
        } else if (isBlocked) {
          setIsBlocked(false);
          setMessage('AI plays again!');
          aiTurnRef.current = false;
          setTimeout(() => {
            setCurrentPlayer('ai');
          }, 500);
          setIsAiThinking(false);
          return;
        }
      } else {
        const drawnCards = drawCard(1);
        if (drawnCards.length > 0) {
          setAiHand(prev => [...prev, ...drawnCards]);
          playSound('cardDraw');
          addToHistory('ai', drawnCards[0], 'draw');
          setMessage('AI picked a card. Your turn!');
        }
        setCurrentPlayer('player');
      }
      
      setIsAiThinking(false);
      aiTurnRef.current = false;
    }, thinkingTime);
  }, [
    gamePhase, currentPlayer, discardPile, aiHand, calledShape, pendingPickUp, 
    isBlocked, playerHand.length, aiCheckUpCalled, handlePlayCard, handleCheckWinner, 
    playSound, drawCard, addToHistory, setCurrentPlayer, setMessage, setAiHand,
    setPendingPickUp, setAiCheckUpCalled, setCalledShape, setIsBlocked
  ]);

  const handleResetGame = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    aiTurnRef.current = false;
    resetGame();
    setShowConfetti(false);
    onPlayAgain?.();
  }, [resetGame, onPlayAgain]);

  const topCard = discardPile[discardPile.length - 1];

  if (gamePhase === 'ready') {
    return (
      <SettingsPanel
        stake={stake}
        isPractice={isPractice}
        onStartGame={handleInitGame}
      />
    );
  }

  if (gamePhase === 'finished' && winner) {
    return (
      <GameOver
        winner={winner}
        stake={stake}
        isPractice={isPractice}
        showConfetti={showConfetti}
        onPlayAgain={handleResetGame}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {showLastCardAnnouncement && (
          <LastCardAnnouncement player={showLastCardAnnouncement} />
        )}
        {showCheckUpAnnouncement && (
          <CheckUpAnnouncement player={showCheckUpAnnouncement} />
        )}
      </AnimatePresence>
      
      {showShapeSelector && (
        <ShapeSelector 
          onSelect={handleShapeSelection}
          onCancel={() => setShowShapeSelector(false)}
        />
      )}
      
      <GameStatus
        currentPlayer={currentPlayer}
        playerCardCount={playerHand.length}
        aiCardCount={aiHand.length}
        message={message}
        isAiThinking={isAiThinking}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        calledShape={calledShape}
        pendingPickUp={pendingPickUp}
      />

      <GameBoard
        topCard={topCard}
        deckCount={deck.length}
        aiCardCount={aiHand.length}
        calledShape={calledShape}
        pendingPickUp={pendingPickUp}
        onDrawCard={handlePlayerDraw}
        canDraw={gamePhase === 'playing' && currentPlayer === 'player' && !isAiThinking}
      />

      <PlayerHand
        hand={playerHand}
        topCard={topCard}
        calledShape={calledShape}
        pendingPickUp={pendingPickUp}
        isPlayerTurn={currentPlayer === 'player' && gamePhase === 'playing' && !isAiThinking}
        checkUpCalled={checkUpCalled}
        onCardClick={handlePlayerCardClick}
        onCheckUp={handleCheckUp}
      />

      <HistoryPanel
        history={moveHistory}
        isOpen={historyOpen}
        onToggle={() => setHistoryOpen(!historyOpen)}
      />
    </div>
  );
}

export default WhotGame;
export type { WhotGameProps };
