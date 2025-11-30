import { FAKE_PLAYER_NAMES, PLAYER_AVATARS, FAKE_PLAYERS_COUNT_MIN, FAKE_PLAYERS_COUNT_MAX } from '../constants';
import type { FakePlayer } from '../types';

export function generateFakePlayers(count: number, crashPoint: number): FakePlayer[] {
  const players: FakePlayer[] = [];
  
  for (let i = 0; i < count; i++) {
    const name = FAKE_PLAYER_NAMES[Math.floor(Math.random() * FAKE_PLAYER_NAMES.length)];
    const betAmount = Math.floor(Math.random() * 5000 + 100);
    
    const willCashOut = Math.random() > 0.3;
    let cashedOutAt: number | null = null;
    
    if (willCashOut) {
      const maxCashout = Math.min(crashPoint * 0.9, crashPoint - 0.1);
      cashedOutAt = 1.0 + Math.random() * (maxCashout - 1.0);
      cashedOutAt = Math.round(cashedOutAt * 100) / 100;
    }
    
    players.push({
      id: i,
      name: `${name}${Math.floor(Math.random() * 100)}`,
      betAmount,
      cashedOutAt,
      avatar: PLAYER_AVATARS[Math.floor(Math.random() * PLAYER_AVATARS.length)]
    });
  }
  
  return players.sort((a, b) => {
    if (a.cashedOutAt === null) return 1;
    if (b.cashedOutAt === null) return -1;
    return a.cashedOutAt - b.cashedOutAt;
  });
}

export function generateRandomPlayerCount(): number {
  return Math.floor(Math.random() * (FAKE_PLAYERS_COUNT_MAX - FAKE_PLAYERS_COUNT_MIN + 1)) + FAKE_PLAYERS_COUNT_MIN;
}

export function calculateTotalPool(players: FakePlayer[], playerStake: number): number {
  const playerBets = players.reduce((sum, player) => sum + player.betAmount, 0);
  return playerBets + playerStake;
}

export function getVisiblePlayers(
  players: FakePlayer[],
  currentMultiplier: number,
  gamePhase: string,
  maxVisible: number = 8
): Array<FakePlayer & { showCashout: boolean }> {
  const visible = players.map(p => ({
    ...p,
    showCashout: gamePhase !== 'betting' && 
                 gamePhase !== 'countdown' && 
                 p.cashedOutAt !== null && 
                 p.cashedOutAt <= currentMultiplier
  }));
  
  return visible.slice(0, maxVisible);
}

export function getPlayerWinnings(player: FakePlayer): number | null {
  if (player.cashedOutAt === null) return null;
  return Math.round(player.betAmount * player.cashedOutAt);
}
