import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trophy, Loader2, Bot, Gamepad2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import type { Game, User as UserType } from "@shared/schema";
import type { GameInfoType, GameWithPlayer, SinglePlayerMode, GameType } from "../types";
import { GAME_INFO } from "../constants";

interface GameInProgressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameInfo: GameInfoType;
  currentPlayingGame: GameWithPlayer | null;
  user: UserType | undefined;
  onCompleteGame: (params: { gameId: string; winnerId: string }) => void;
  isPending: boolean;
}

export function GameInProgressDialog({
  open,
  onOpenChange,
  gameInfo,
  currentPlayingGame,
  user,
  onCompleteGame,
  isPending,
}: GameInProgressDialogProps) {
  const GameIcon = gameInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GameIcon className="h-5 w-5" />
            {gameInfo.name} in Progress
          </DialogTitle>
          <DialogDescription>
            Game simulation running...
          </DialogDescription>
        </DialogHeader>
        <div className="py-8 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-24 w-24 rounded-full border-4 border-primary/20 flex items-center justify-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
            </div>
          </div>
          <p className="text-center text-muted-foreground">
            Playing against opponent...<br />
            <span className="text-sm">Winner will be determined shortly</span>
          </p>
          {currentPlayingGame && (
            <Button
              variant="outline"
              onClick={() => {
                const winnerId = Math.random() > 0.5 ? user?.id : currentPlayingGame.player1.id;
                if (winnerId) {
                  onCompleteGame({ gameId: currentPlayingGame.id, winnerId });
                }
              }}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Simulate Result
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface SinglePlayerGameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameInfo: GameInfoType;
  singlePlayerMode: SinglePlayerMode;
  selectedStake: string;
}

export function SinglePlayerGameDialog({
  open,
  onOpenChange,
  gameInfo,
  singlePlayerMode,
  selectedStake,
}: SinglePlayerGameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            {singlePlayerMode === "practice" ? "Practice" : "Challenge"} - {gameInfo.name}
          </DialogTitle>
          <DialogDescription>
            {singlePlayerMode === "practice" 
              ? "Practice game in progress..." 
              : "Challenge game in progress..."
            }
          </DialogDescription>
        </DialogHeader>
        <div className="py-8 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-24 w-24 rounded-full border-4 border-primary/20 flex items-center justify-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
            </div>
          </div>
          <p className="text-center text-muted-foreground">
            Playing against AI...<br />
            <span className="text-sm">
              {singlePlayerMode === "practice" 
                ? "This is just practice - no stakes!" 
                : `Stakes: ${parseInt(selectedStake).toLocaleString()} tokens`
              }
            </span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface GameHistoryProps {
  games: Game[] | undefined;
  isLoading: boolean;
  userId: string | undefined;
}

export function GameHistory({ games, isLoading, userId }: GameHistoryProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Trophy className="h-4 w-4" />
        Recent Games
      </h3>
      
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : !games?.length ? (
        <Card>
          <CardContent className="p-4 text-center text-muted-foreground">
            No games played yet
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {games.slice(0, 5).map((game) => (
            <Card key={game.id} data-testid={`card-history-${game.id}`}>
              <CardContent className="p-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-md ${GAME_INFO[game.gameType as keyof typeof GAME_INFO]?.color || "bg-muted"}`}>
                    {(() => {
                      const Icon = GAME_INFO[game.gameType as keyof typeof GAME_INFO]?.icon || Gamepad2;
                      return <Icon className="h-4 w-4" />;
                    })()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium capitalize">
                        {game.gameType.replace(/_/g, " ")}
                      </span>
                      <Badge 
                        variant={game.status === "completed" ? "secondary" : "outline"}
                        className="text-xs"
                      >
                        {game.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {game.createdAt && format(new Date(game.createdAt), "MMM d, h:mm a")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {game.status === "completed" && (
                    <Badge 
                      variant={game.winnerId === userId ? "default" : "outline"}
                      className={game.winnerId === userId ? "bg-green-500" : ""}
                    >
                      {game.winnerId === userId ? (
                        <>
                          <Trophy className="h-3 w-3 mr-1" />
                          Won
                        </>
                      ) : (
                        "Lost"
                      )}
                    </Badge>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {parseInt(game.stakeAmount).toLocaleString()} tokens
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

interface ActiveGameBackButtonProps {
  onBack: () => void;
  gameInfo: GameInfoType;
  isPractice: boolean;
  stake: number;
}

export function ActiveGameBackButton({ 
  onBack, 
  gameInfo, 
  isPractice, 
  stake 
}: ActiveGameBackButtonProps) {
  const GameIcon = gameInfo.icon;

  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <Button variant="ghost" onClick={onBack} data-testid="button-back-to-games">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Games
      </Button>
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className={gameInfo.color}>
          <GameIcon className="h-3 w-3 mr-1" />
          {gameInfo.name}
        </Badge>
        <Badge variant={isPractice ? "outline" : "default"}>
          {isPractice ? "Practice" : `${stake.toLocaleString()} tokens`}
        </Badge>
      </div>
    </div>
  );
}
