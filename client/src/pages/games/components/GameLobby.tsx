import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Users, Coins, Clock, X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import type { GameWithPlayer, GameInfoType } from "../types";

interface UserWaitingGamesProps {
  games: GameWithPlayer[];
  onCancelGame: (gameId: string) => void;
  cancelPending: boolean;
}

export function UserWaitingGames({ games, onCancelGame, cancelPending }: UserWaitingGamesProps) {
  if (games.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Clock className="h-4 w-4" />
        Your Waiting Games
      </h3>
      {games.map((game) => (
        <Card key={game.id} className="border-dashed">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={game.player1.profileImageUrl || undefined} />
                <AvatarFallback>
                  {game.player1.firstName?.[0] || "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">Waiting for opponent...</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {parseInt(game.stakeAmount).toLocaleString()} tokens
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Users className="h-3 w-3 mr-1" />
                    Multi
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(game.createdAt || new Date()), "MMM d, h:mm a")}
                  </span>
                </div>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" data-testid={`button-cancel-game-${game.id}`}>
                  <X className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Game?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your stake of {parseInt(game.stakeAmount).toLocaleString()} tokens will be refunded to your wallet.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Waiting</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onCancelGame(game.id)}
                    disabled={cancelPending}
                  >
                    Cancel Game
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface AvailableLobbiesProps {
  games: GameWithPlayer[];
  gameInfo: GameInfoType;
  isLoading: boolean;
  winMultiplier: number;
  onJoinGame: (game: GameWithPlayer) => void;
  joinPending: boolean;
}

export function AvailableLobbies({
  games,
  gameInfo,
  isLoading,
  winMultiplier,
  onJoinGame,
  joinPending,
}: AvailableLobbiesProps) {
  const GameIcon = gameInfo.icon;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Users className="h-4 w-4" />
        Available Lobbies
      </h3>
      
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-9 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : games.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <GameIcon className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">No games available</p>
            <p className="text-sm text-muted-foreground mt-1">
              Be the first to create a {gameInfo.name} game!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <Card key={game.id} data-testid={`card-game-${game.id}`}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={game.player1.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {game.player1.firstName?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {game.player1.firstName} {game.player1.lastName?.[0]}.
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        <Coins className="h-3 w-3 mr-1" />
                        {parseInt(game.stakeAmount).toLocaleString()} tokens
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        Multi
                      </Badge>
                      <span className="text-xs text-green-600 font-medium">
                        Win: {Math.round(parseFloat(game.stakeAmount) * 2 * winMultiplier).toLocaleString()} tokens
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => onJoinGame(game)}
                  disabled={joinPending}
                  data-testid={`button-join-game-${game.id}`}
                >
                  {joinPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Join"
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
