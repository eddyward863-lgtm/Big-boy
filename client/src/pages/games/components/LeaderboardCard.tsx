import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Crown, Medal } from "lucide-react";
import type { LeaderboardEntry, GameInfoType } from "../types";
import { MOCK_LEADERBOARD } from "../constants";

interface LeaderboardCardProps {
  gameInfo: GameInfoType;
}

function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
      return <Crown className="h-4 w-4 text-yellow-500" />;
    case 2:
      return <Medal className="h-4 w-4 text-gray-400" />;
    case 3:
      return <Medal className="h-4 w-4 text-amber-600" />;
    default:
      return <span className="text-xs font-medium text-muted-foreground">#{rank}</span>;
  }
}

export function LeaderboardCard({ gameInfo }: LeaderboardCardProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Trophy className="h-4 w-4" />
        {gameInfo.name} Leaderboard
      </h3>
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {MOCK_LEADERBOARD.slice(0, 5).map((entry) => (
              <div 
                key={entry.rank} 
                className={`flex items-center justify-between gap-4 p-3 ${
                  entry.rank <= 3 ? 'bg-yellow-500/5' : ''
                }`}
                data-testid={`leaderboard-entry-${entry.rank}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center">
                    {getRankIcon(entry.rank)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{entry.username}</p>
                    <p className="text-xs text-muted-foreground">
                      {entry.gamesPlayed} games | {entry.winRate}% win rate
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">{entry.score.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">points</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Button variant="outline" size="sm" className="w-full" data-testid="button-view-full-leaderboard">
        View Full Leaderboard
      </Button>
    </div>
  );
}
