import { useState, useCallback, useRef, useEffect } from 'react';
import type {
  Token,
  DiceCount,
  DiceResult,
  Player,
  GamePhase,
  MoveHistoryItem,
  LastMoveInfo,
  LudoGameProps,
} from '../types';
import { TOTAL_PATH_LENGTH, HOME_STRETCH_LENGTH, ANIMATION_TIMINGS } from '../constants';
import { getTokenPosition, getMovableTokens, checkWinner, isSafeZone } from '../engine/rules';
import { createInitialTokens, createInitialDiceResult, rollDiceSet } from '../engine/state';
import { useLudoAudio } from './useLudoAudio';
import { useLudoAI } from './useLudoAI';
import { useSessionKeepAlive } from '@/games/shared';
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from '@/lib/haptics';

interface CaptureAnimationState {
  x: number;
  y: number;
}

interface ExplosionState {
  x: number;
  y: number;
}

export function useGameState(props: LudoGameProps) {
  const { stake, onGameEnd, isPractice } = props;
  
  const [gamePhase, setGamePhase] = useState<GamePhase>('settings');
  const [diceCount, setDiceCount] = useState<DiceCount>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [lastMove, setLastMove] = useState<LastMoveInfo | null>(null);
  const [explosionPos, setExplosionPos] = useState<ExplosionState | null>(null);
  const [captureAnimation, setCaptureAnimation] = useState<CaptureAnimationState | null>(null);
  
  const [tokens, setTokens] = useState<Token[]>(createInitialTokens());
  const [currentPlayer, setCurrentPlayer] = useState<Player>('player');
  const [diceResult, setDiceResult] = useState<DiceResult>({ values: [1], total: 1, hasSix: false });
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolled, setHasRolled] = useState(false);
  const [message, setMessage] = useState('Roll the dice to start!');
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);
  const [movableTokens, setMovableTokens] = useState<number[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const isProcessingRef = useRef(false);
  const aiTurnRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { playSound, setMuted: setAudioMuted, initAudio } = useLudoAudio();
  
  useSessionKeepAlive({ enabled: gamePhase === 'playing' && !gameOver });
  
  const { scheduleAIMove, cancelAIMove, cleanup: cleanupAI } = useLudoAI({
    onThinkingStart: () => setIsAiThinking(true),
    onThinkingEnd: () => setIsAiThinking(false),
  });

  useEffect(() => {
    setAudioMuted(isMuted);
  }, [isMuted, setAudioMuted]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      cleanupAI();
    };
  }, [cleanupAI]);

  const endTurn = useCallback((gotSix: boolean, currentTurnPlayer: Player) => {
    const newWinner = checkWinner(tokens);
    if (newWinner) {
      setWinner(newWinner);
      setGameOver(true);
      
      if (newWinner === 'player') {
        playSound('victory');
        hapticSuccess();
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), ANIMATION_TIMINGS.confetti);
      } else {
        playSound('defeat');
        hapticError();
      }
      
      onGameEnd(newWinner === 'player', newWinner === 'player' ? 100 : 0);
      isProcessingRef.current = false;
      aiTurnRef.current = false;
      setIsAiThinking(false);
      return;
    }
    
    setHasRolled(false);
    setMovableTokens([]);
    
    if (!gotSix) {
      const nextPlayer = currentTurnPlayer === 'player' ? 'ai' : 'player';
      setCurrentPlayer(nextPlayer);
      if (nextPlayer === 'player') {
        aiTurnRef.current = false;
        setIsAiThinking(false);
        playSound('turnStart');
        hapticNotification();
      }
    } else {
      if (currentTurnPlayer === 'ai') {
        aiTurnRef.current = false;
      } else {
        playSound('turnStart');
      }
    }
    
    isProcessingRef.current = false;
  }, [tokens, onGameEnd, playSound]);

  const moveToken = useCallback((tokenId: number, total: number, hasSix: boolean, diceValues: number[]) => {
    let wasCapture = false;
    let reachedHome = false;
    let fromPos = -1;
    
    setTokens((prevTokens) => {
      const newTokens = [...prevTokens];
      const tokenIndex = newTokens.findIndex((t) => t.id === tokenId);
      if (tokenIndex === -1) return prevTokens;
      
      const token = { ...newTokens[tokenIndex] };
      fromPos = token.position;
      
      if (token.isHome && (diceCount === 1 ? total === 6 : hasSix)) {
        token.isHome = false;
        token.position = 0;
        setMessage(`${token.player === 'player' ? 'You' : 'AI'} brought a token out!`);
        setLastMove({
          player: token.player,
          tokenId: token.id,
          description: `${token.player === 'player' ? 'You' : 'AI'} brought out token ${token.id % 4 + 1}`
        });
        playSound('move');
        hapticFeedback('medium');
      } else if (!token.isHome) {
        token.position += total;
        
        const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
        if (token.position >= maxPosition) {
          token.isFinished = true;
          token.position = maxPosition;
          reachedHome = true;
          setMessage(`${token.player === 'player' ? 'Your' : "AI's"} token reached home!`);
          setLastMove({
            player: token.player,
            tokenId: token.id,
            description: `${token.player === 'player' ? 'Your' : "AI's"} token ${token.id % 4 + 1} finished!`
          });
          playSound('home');
          hapticSuccess();
        } else {
          playSound('move');
          hapticFeedback('medium');
          setLastMove({
            player: token.player,
            tokenId: token.id,
            description: `${token.player === 'player' ? 'You' : 'AI'} moved token ${token.id % 4 + 1}`
          });
        }
      }
      
      if (!token.isHome && !token.isFinished && token.position < TOTAL_PATH_LENGTH) {
        const tokenPos = getTokenPosition({ ...token });
        
        newTokens.forEach((otherToken, idx) => {
          if (otherToken.player !== token.player && !otherToken.isHome && !otherToken.isFinished) {
            const otherPos = getTokenPosition(otherToken);
            
            if (tokenPos.x === otherPos.x && tokenPos.y === otherPos.y) {
              if (!isSafeZone(otherToken.position)) {
                newTokens[idx] = { ...otherToken, isHome: true, position: -1 };
                wasCapture = true;
                setCaptureAnimation(otherPos);
                setExplosionPos({ 
                  x: (otherPos.x / 15) * 100 + 3,
                  y: (otherPos.y / 15) * 100 + 3
                });
                setTimeout(() => {
                  setCaptureAnimation(null);
                  setExplosionPos(null);
                }, ANIMATION_TIMINGS.captureEffect);
                setScreenShake(true);
                setTimeout(() => setScreenShake(false), ANIMATION_TIMINGS.screenShake);
                setMessage(`${token.player === 'player' ? 'You' : 'AI'} captured an opponent token!`);
                setLastMove({
                  player: token.player,
                  tokenId: token.id,
                  description: `${token.player === 'player' ? 'You' : 'AI'} captured a token!`
                });
                playSound('capture');
                hapticSuccess();
              }
            }
          }
        });
      }
      
      newTokens[tokenIndex] = token;
      return newTokens;
    });

    setMoveHistory(prev => [...prev, {
      player: tokens.find(t => t.id === tokenId)?.player || 'player',
      tokenId,
      from: fromPos,
      to: fromPos + total,
      wasCapture,
      reachedHome,
      diceValues,
      timestamp: Date.now()
    }]);
  }, [diceCount, playSound, tokens]);

  const handleTokenClick = useCallback((tokenId: number) => {
    if (!hasRolled || !movableTokens.includes(tokenId) || currentPlayer !== 'player' || isProcessingRef.current) {
      if (hasRolled && currentPlayer === 'player' && !movableTokens.includes(tokenId)) {
        playSound('invalid');
        hapticError();
      }
      return;
    }
    
    initAudio();
    isProcessingRef.current = true;
    moveToken(tokenId, diceResult.total, diceResult.hasSix, diceResult.values);
    
    timeoutRef.current = setTimeout(() => {
      endTurn(diceResult.hasSix, 'player');
    }, ANIMATION_TIMINGS.tokenMove);
  }, [hasRolled, movableTokens, currentPlayer, diceResult, moveToken, endTurn, playSound, initAudio]);

  const rollDice = useCallback((forPlayer: Player) => {
    if (isRolling || hasRolled || gameOver || isProcessingRef.current) return;
    if (forPlayer !== currentPlayer) return;
    
    initAudio();
    isProcessingRef.current = true;
    setIsRolling(true);
    playSound('dice');
    
    if (forPlayer === 'player') {
      hapticFeedback('heavy');
    }
    
    let rollCount = 0;
    const rollInterval = setInterval(() => {
      const tempResult = rollDiceSet(diceCount);
      setDiceResult(tempResult);
      rollCount++;
      
      if (rollCount >= ANIMATION_TIMINGS.diceRollCount) {
        clearInterval(rollInterval);
        const finalResult = rollDiceSet(diceCount);
        setDiceResult(finalResult);
        setIsRolling(false);
        setHasRolled(true);
        
        if (finalResult.hasSix) {
          setConsecutiveSixes((prev) => {
            if (prev >= 2) {
              setMessage('Three sixes in a row! Turn forfeited.');
              playSound('invalid');
              hapticError();
              timeoutRef.current = setTimeout(() => {
                setHasRolled(false);
                setMovableTokens([]);
                const nextPlayer = forPlayer === 'player' ? 'ai' : 'player';
                setCurrentPlayer(nextPlayer);
                if (nextPlayer === 'player') {
                  aiTurnRef.current = false;
                  setIsAiThinking(false);
                  playSound('turnStart');
                  hapticNotification();
                }
                isProcessingRef.current = false;
              }, ANIMATION_TIMINGS.turnTransition);
              return 0;
            }
            return prev + 1;
          });
        } else {
          setConsecutiveSixes(0);
        }
        
        const movable = getMovableTokens(tokens, forPlayer, finalResult.total, finalResult.hasSix, diceCount);
        setMovableTokens(movable);
        
        if (movable.length === 0) {
          setMessage(`No valid moves. ${forPlayer === 'player' ? "AI's" : 'Your'} turn.`);
          playSound('invalid');
          timeoutRef.current = setTimeout(() => {
            endTurn(false, forPlayer);
          }, ANIMATION_TIMINGS.turnTransition);
        } else if (forPlayer === 'player') {
          if (movable.length === 1) {
            setMessage('Moving your only available token...');
            timeoutRef.current = setTimeout(() => {
              moveToken(movable[0], finalResult.total, finalResult.hasSix, finalResult.values);
              timeoutRef.current = setTimeout(() => {
                endTurn(finalResult.hasSix, 'player');
              }, ANIMATION_TIMINGS.tokenMove);
            }, 500);
          } else {
            setMessage('Click a token to move');
            isProcessingRef.current = false;
          }
        } else {
          setMessage('AI is thinking...');
          isProcessingRef.current = false;
        }
      }
    }, ANIMATION_TIMINGS.diceRoll);
  }, [isRolling, hasRolled, gameOver, currentPlayer, diceCount, tokens, moveToken, endTurn, playSound, initAudio]);

  useEffect(() => {
    if (gamePhase !== 'playing' || gameOver) return;
    if (currentPlayer !== 'ai') return;
    if (!hasRolled || movableTokens.length === 0) return;
    if (isProcessingRef.current || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    isProcessingRef.current = true;
    setIsAiThinking(true);
    
    const savedDiceResult = { ...diceResult };
    
    scheduleAIMove(movableTokens, tokens, savedDiceResult, (selectedToken) => {
      setIsAiThinking(false);
      moveToken(selectedToken, savedDiceResult.total, savedDiceResult.hasSix, savedDiceResult.values);
      
      timeoutRef.current = setTimeout(() => {
        endTurn(savedDiceResult.hasSix, 'ai');
      }, 500);
    });
  }, [gamePhase, currentPlayer, hasRolled, movableTokens, gameOver, tokens, diceResult, moveToken, endTurn, scheduleAIMove]);

  useEffect(() => {
    if (gamePhase !== 'playing' || gameOver) return;
    if (currentPlayer !== 'ai') return;
    if (hasRolled) return;
    if (isProcessingRef.current || aiTurnRef.current) return;
    
    aiTurnRef.current = true;
    setIsAiThinking(true);
    
    timeoutRef.current = setTimeout(() => {
      rollDice('ai');
    }, ANIMATION_TIMINGS.turnTransition);
  }, [gamePhase, currentPlayer, hasRolled, gameOver, rollDice]);

  const playerFinished = tokens.filter((t) => t.player === 'player' && t.isFinished).length;
  const aiFinished = tokens.filter((t) => t.player === 'ai' && t.isFinished).length;

  const resetGame = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    cancelAIMove();
    isProcessingRef.current = false;
    aiTurnRef.current = false;
    
    setTokens(createInitialTokens());
    setCurrentPlayer('player');
    setDiceResult(createInitialDiceResult(diceCount));
    setHasRolled(false);
    setGameOver(false);
    setWinner(null);
    setConsecutiveSixes(0);
    setMovableTokens([]);
    setIsAiThinking(false);
    setMoveHistory([]);
    setLastMove(null);
    setShowConfetti(false);
    setMessage('Roll the dice to start!');
  }, [diceCount, cancelAIMove]);

  const startGame = useCallback(() => {
    initAudio();
    setDiceResult(createInitialDiceResult(diceCount));
    setGamePhase('playing');
    playSound('turnStart');
    hapticNotification();
  }, [diceCount, initAudio, playSound]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const toggleHistory = useCallback(() => {
    setHistoryOpen(prev => !prev);
  }, []);

  return {
    gamePhase,
    diceCount,
    setDiceCount,
    isMuted,
    showConfetti,
    screenShake,
    historyOpen,
    moveHistory,
    lastMove,
    explosionPos,
    captureAnimation,
    tokens,
    currentPlayer,
    diceResult,
    isRolling,
    hasRolled,
    message,
    gameOver,
    winner,
    movableTokens,
    isAiThinking,
    playerFinished,
    aiFinished,
    stake,
    isPractice,
    handleTokenClick,
    rollDice,
    resetGame,
    startGame,
    toggleMute,
    toggleHistory,
    initAudio,
    getTokenPosition,
  };
}

export type UseGameStateReturn = ReturnType<typeof useGameState>;
