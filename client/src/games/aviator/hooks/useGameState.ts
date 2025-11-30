import { useState, useEffect, useCallback, useRef } from 'react';
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from '@/lib/haptics';
import type { 
  GamePhase, 
  CrashHistoryItem, 
  FakePlayer, 
  GameStats, 
  FlightPathPoint, 
  ExhaustParticle,
  AviatorGameProps 
} from '../types';
import { DEFAULT_GAME_STATS } from '../types';
import { generateSecureCrashPoint } from '../engine/crash';
import { calculatePotentialWinnings, shouldAutoCashout, calculateMultiplierGrowth } from '../engine/betting';
import { generateFakePlayers, generateRandomPlayerCount, calculateTotalPool } from '../engine/fakePlayers';
import { useAviatorAudio } from './useAviatorAudio';
import { COUNTDOWN_DURATION, MULTIPLIER_UPDATE_INTERVAL, MULTIPLIER_THRESHOLDS } from '../constants';

export function useGameState(props: AviatorGameProps) {
  const { stake, onGameEnd, isPractice } = props;
  
  const [gamePhase, setGamePhase] = useState<GamePhase>("betting");
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState<number | null>(null);
  const [crashSeed, setCrashSeed] = useState<string>("");
  const [cashedOutAt, setCashedOutAt] = useState<number | null>(null);
  const [countdownValue, setCountdownValue] = useState(3);
  const [bettingTimer, setBettingTimer] = useState(5);
  
  const [autoCashoutEnabled, setAutoCashoutEnabled] = useState(false);
  const [autoCashoutTarget, setAutoCashoutTarget] = useState("2.0");
  
  const [isMuted, setIsMuted] = useState(false);
  const [showExplosion, setShowExplosion] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [nearMissWarning, setNearMissWarning] = useState(false);
  
  const [flightPath, setFlightPath] = useState<FlightPathPoint[]>([]);
  const [exhaustParticles, setExhaustParticles] = useState<ExhaustParticle[]>([]);
  
  const [crashHistory, setCrashHistory] = useState<CrashHistoryItem[]>([]);
  const [fakePlayers, setFakePlayers] = useState<FakePlayer[]>([]);
  const [gameStats, setGameStats] = useState<GameStats>(DEFAULT_GAME_STATS);
  const [statsOpen, setStatsOpen] = useState(false);
  
  const crashPointRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const hapticIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const particleIdRef = useRef(0);
  
  const { playSound, initAudio, setMuted, stopFlyingSound, updateFlyingPitch } = useAviatorAudio();
  
  useEffect(() => {
    setMuted(isMuted);
  }, [isMuted, setMuted]);

  const totalPool = calculateTotalPool(fakePlayers, stake);

  const startCountdown = useCallback(() => {
    initAudio();
    hapticFeedback();
    
    const { crashPoint: newCrashPoint, seed } = generateSecureCrashPoint();
    setCrashPoint(newCrashPoint);
    crashPointRef.current = newCrashPoint;
    setCrashSeed(seed);
    
    const playerCount = generateRandomPlayerCount();
    const players = generateFakePlayers(playerCount, newCrashPoint);
    setFakePlayers(players);
    
    setGamePhase("countdown");
    setCountdownValue(3);
    
    let count = 3;
    const countdownInterval = setInterval(() => {
      if (count > 0) {
        playSound('countdown');
        hapticFeedback();
      }
      count--;
      setCountdownValue(count);
      
      if (count < 0) {
        clearInterval(countdownInterval);
        playSound('countdownGo');
        startFlight();
      }
    }, 1000);
    
    gameLoopRef.current = countdownInterval;
  }, [initAudio, playSound]);

  const startFlight = useCallback(() => {
    setGamePhase("flying");
    setCurrentMultiplier(1.0);
    setFlightPath([{ x: 0, y: 0 }]);
    startTimeRef.current = performance.now();
    
    playSound('takeoff');
    hapticNotification();
    
    setTimeout(() => {
      playSound('flying');
    }, 500);
    
    hapticIntervalRef.current = setInterval(() => {
      if (gamePhase === 'flying') {
        hapticFeedback();
      }
    }, 500);
    
    const updateMultiplier = () => {
      if (!startTimeRef.current || crashPointRef.current === null) return;
      
      const elapsed = performance.now() - startTimeRef.current;
      const newMultiplier = calculateMultiplierGrowth(elapsed);
      
      if (newMultiplier >= crashPointRef.current) {
        if (hapticIntervalRef.current) {
          clearInterval(hapticIntervalRef.current);
        }
        
        setCurrentMultiplier(crashPointRef.current);
        setGamePhase("crashed");
        setShowExplosion(true);
        setScreenShake(true);
        stopFlyingSound();
        playSound('crash');
        hapticError();
        
        setTimeout(() => {
          setShowExplosion(false);
          setScreenShake(false);
        }, 1000);
        
        setCrashHistory(prev => [{
          id: Date.now(),
          crashPoint: crashPointRef.current!,
          timestamp: Date.now(),
          seed: crashSeed
        }, ...prev.slice(0, 19)]);
        
        setGameStats(prev => ({
          totalRounds: prev.totalRounds + 1,
          averageCrash: ((prev.averageCrash * prev.totalRounds) + (crashPointRef.current || 1)) / (prev.totalRounds + 1),
          highestCrash: Math.max(prev.highestCrash, crashPointRef.current || 1),
          lowestCrash: Math.min(prev.lowestCrash, crashPointRef.current || 1),
          totalWins: prev.totalWins,
          totalLosses: prev.totalLosses + 1
        }));
        
        onGameEnd(false);
        return;
      }
      
      setCurrentMultiplier(newMultiplier);
      updateFlyingPitch(newMultiplier);
      
      const progress = Math.min(100, (newMultiplier - 1) * 15);
      const height = Math.min(100, (newMultiplier - 1) * 20);
      setFlightPath(prev => [...prev, { x: progress, y: height }]);
      
      const autoCashoutValue = parseFloat(autoCashoutTarget);
      if (autoCashoutEnabled && !isNaN(autoCashoutValue) && newMultiplier >= autoCashoutValue) {
        handleCashOut(autoCashoutValue, true);
        return;
      }
      
      if (crashPointRef.current && newMultiplier >= crashPointRef.current * 0.85 && !nearMissWarning) {
        setNearMissWarning(true);
        playSound('nearMiss');
        hapticNotification();
      }
      
      if (Math.random() < 0.3) {
        const lastPoint = flightPath[flightPath.length - 1] || { x: 0, y: 0 };
        setExhaustParticles(prev => [
          ...prev.slice(-5),
          { id: particleIdRef.current++, x: lastPoint.x, y: 100 - lastPoint.y }
        ]);
      }
      
      animationFrameRef.current = requestAnimationFrame(updateMultiplier);
    };
    
    animationFrameRef.current = requestAnimationFrame(updateMultiplier);
  }, [autoCashoutEnabled, autoCashoutTarget, crashSeed, flightPath, gamePhase, nearMissWarning, onGameEnd, playSound, stopFlyingSound, updateFlyingPitch]);

  const handleCashOut = useCallback((multiplierAtCashout?: number, isAuto = false) => {
    if (gamePhase !== "flying") return;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (hapticIntervalRef.current) {
      clearInterval(hapticIntervalRef.current);
    }
    
    const finalMultiplier = multiplierAtCashout || currentMultiplier;
    setCashedOutAt(finalMultiplier);
    setGamePhase("cashed_out");
    setNearMissWarning(false);
    
    if (finalMultiplier >= MULTIPLIER_THRESHOLDS.VERY_HIGH) {
      playSound('bigWin');
    } else if (isAuto) {
      playSound('autoCashout');
    } else {
      playSound('cashout');
    }
    
    hapticSuccess();
    
    setGameStats(prev => ({
      totalRounds: prev.totalRounds + 1,
      averageCrash: ((prev.averageCrash * prev.totalRounds) + (crashPointRef.current || 1)) / (prev.totalRounds + 1),
      highestCrash: Math.max(prev.highestCrash, crashPointRef.current || 1),
      lowestCrash: Math.min(prev.lowestCrash, crashPointRef.current || 1),
      totalWins: prev.totalWins + 1,
      totalLosses: prev.totalLosses
    }));
    
    const winnings = calculatePotentialWinnings(stake, finalMultiplier);
    onGameEnd(true, winnings);
  }, [gamePhase, currentMultiplier, stake, onGameEnd, playSound]);

  const resetGame = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (gameLoopRef.current) {
      clearTimeout(gameLoopRef.current);
    }
    if (hapticIntervalRef.current) {
      clearInterval(hapticIntervalRef.current);
    }
    stopFlyingSound();
    
    setGamePhase("betting");
    setCurrentMultiplier(1.0);
    setCrashPoint(null);
    crashPointRef.current = null;
    setCashedOutAt(null);
    setShowExplosion(false);
    setFlightPath([]);
    setNearMissWarning(false);
    setScreenShake(false);
    setExhaustParticles([]);
    setBettingTimer(5);
    startTimeRef.current = null;
  }, [stopFlyingSound]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current);
      }
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
      }
      stopFlyingSound();
    };
  }, [stopFlyingSound]);

  const potentialWinnings = calculatePotentialWinnings(stake, currentMultiplier);
  const autoCashoutValue = parseFloat(autoCashoutTarget);
  const isNearAutoCashout = autoCashoutEnabled && !isNaN(autoCashoutValue) && 
    currentMultiplier >= autoCashoutValue * 0.85 && currentMultiplier < autoCashoutValue;

  return {
    gamePhase,
    currentMultiplier,
    crashPoint,
    crashSeed,
    cashedOutAt,
    countdownValue,
    bettingTimer,
    autoCashoutEnabled,
    autoCashoutTarget,
    isMuted,
    showExplosion,
    screenShake,
    nearMissWarning,
    flightPath,
    exhaustParticles,
    crashHistory,
    fakePlayers,
    gameStats,
    statsOpen,
    totalPool,
    potentialWinnings,
    isNearAutoCashout,
    setAutoCashoutEnabled,
    setAutoCashoutTarget,
    setIsMuted,
    setStatsOpen,
    startCountdown,
    handleCashOut,
    resetGame,
    initAudio
  };
}
