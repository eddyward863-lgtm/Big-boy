import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign } from 'lucide-react';
import type { FakePlayer, GamePhase } from '../types';
import { useAviatorAI } from '../hooks/useAviatorAI';
import { formatMultiplier } from '../constants';

interface FakePlayersListProps {
  players: FakePlayer[];
  currentMultiplier: number;
  gamePhase: GamePhase;
  maxVisible?: number;
}

export function FakePlayersList({ 
  players, 
  currentMultiplier, 
  gamePhase,
  maxVisible = 8
}: FakePlayersListProps) {
  const { visiblePlayers } = useAviatorAI(players, currentMultiplier, gamePhase);
  
  return (
    <div className="max-h-32 overflow-y-auto space-y-1 text-xs">
      {visiblePlayers.slice(0, maxVisible).map((player) => (
        <motion.div
          key={player.id}
          className={`flex items-center justify-between gap-2 px-2 py-1 rounded ${
            player.showCashout 
              ? 'bg-green-500/20' 
              : gamePhase === 'crashed' && player.cashedOutAt === null
                ? 'bg-red-500/20'
                : 'bg-muted/50'
          }`}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: player.id * 0.05 }}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold">{player.avatar}</span>
            <span className="text-muted-foreground truncate max-w-20">{player.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{player.betAmount}</span>
            {player.showCashout && player.cashedOutAt && (
              <Badge variant="secondary" className="text-[10px] px-1 py-0 bg-green-500/30 text-green-600 dark:text-green-400">
                {formatMultiplier(player.cashedOutAt)}
              </Badge>
            )}
            {gamePhase === 'crashed' && player.cashedOutAt === null && (
              <Badge variant="secondary" className="text-[10px] px-1 py-0 bg-red-500/30 text-red-600 dark:text-red-400">
                Lost
              </Badge>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

interface PlayersInfoProps {
  playerCount: number;
  totalPool: number;
}

export function PlayersInfo({ playerCount, totalPool }: PlayersInfoProps) {
  return (
    <div className="p-4 bg-muted/30 rounded-md">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Players</span>
        </div>
        <Badge variant="outline">{playerCount}</Badge>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Total Pool</span>
        </div>
        <Badge variant="secondary">{totalPool.toLocaleString()}</Badge>
      </div>
    </div>
  );
}

interface PlayersCompactProps {
  players: FakePlayer[];
  currentMultiplier: number;
  gamePhase: GamePhase;
}

export function PlayersCompact({ players, currentMultiplier, gamePhase }: PlayersCompactProps) {
  return (
    <div className="p-4 bg-muted/30 rounded-md">
      <div className="flex items-center gap-2 mb-2">
        <Users className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-medium">Players</span>
      </div>
      <FakePlayersList 
        players={players} 
        currentMultiplier={currentMultiplier}
        gamePhase={gamePhase}
      />
    </div>
  );
}
