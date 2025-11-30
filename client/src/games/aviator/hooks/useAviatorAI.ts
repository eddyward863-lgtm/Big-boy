import { useMemo } from 'react';
import type { FakePlayer, GamePhase } from '../types';

export interface FakePlayerDisplayData extends FakePlayer {
  showCashout: boolean;
}

export function useAviatorAI(
  players: FakePlayer[],
  currentMultiplier: number,
  gamePhase: GamePhase
) {
  const visiblePlayers = useMemo((): FakePlayerDisplayData[] => {
    if (gamePhase === 'betting' || gamePhase === 'countdown') {
      return players.map(p => ({ ...p, showCashout: false }));
    }
    
    return players.map(p => ({
      ...p,
      showCashout: p.cashedOutAt !== null && p.cashedOutAt <= currentMultiplier
    }));
  }, [players, currentMultiplier, gamePhase]);

  const activePlayers = useMemo(() => {
    return players.filter(p => p.cashedOutAt === null || p.cashedOutAt > currentMultiplier);
  }, [players, currentMultiplier]);

  const cashedOutPlayers = useMemo(() => {
    return players.filter(p => p.cashedOutAt !== null && p.cashedOutAt <= currentMultiplier);
  }, [players, currentMultiplier]);

  const nextCashoutPlayer = useMemo(() => {
    const upcoming = players
      .filter(p => p.cashedOutAt !== null && p.cashedOutAt > currentMultiplier)
      .sort((a, b) => (a.cashedOutAt || 0) - (b.cashedOutAt || 0));
    return upcoming[0] || null;
  }, [players, currentMultiplier]);

  const totalCashedOut = useMemo(() => {
    return cashedOutPlayers.reduce((sum, p) => {
      return sum + Math.round(p.betAmount * (p.cashedOutAt || 1));
    }, 0);
  }, [cashedOutPlayers]);

  const totalAtRisk = useMemo(() => {
    return activePlayers.reduce((sum, p) => sum + p.betAmount, 0);
  }, [activePlayers]);

  return {
    visiblePlayers,
    activePlayers,
    cashedOutPlayers,
    nextCashoutPlayer,
    totalCashedOut,
    totalAtRisk
  };
}
