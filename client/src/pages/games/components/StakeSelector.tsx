import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Play, Coins, Target, Sparkles, Loader2, Bot, User } from "lucide-react";
import type { GameInfoType, SinglePlayerMode } from "../types";

interface SelectedGameCardProps {
  gameInfo: GameInfoType;
  gameMode: "single_player" | "multiplayer";
  singlePlayerMode: SinglePlayerMode;
  selectedStake: string;
  winMultiplier: number;
  onCreateDialogOpen: () => void;
  onPracticeDialogOpen: () => void;
  onChallengeDialogOpen: () => void;
}

export function SelectedGameCard({
  gameInfo,
  gameMode,
  singlePlayerMode,
  selectedStake,
  winMultiplier,
  onCreateDialogOpen,
  onPracticeDialogOpen,
  onChallengeDialogOpen,
}: SelectedGameCardProps) {
  const GameIcon = gameInfo.icon;

  return (
    <Card className="overflow-hidden" data-testid="card-selected-game">
      <CardHeader className={`${gameInfo.color} pb-2`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-background/80 flex items-center justify-center">
              <GameIcon className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-lg">{gameInfo.name}</CardTitle>
              <CardDescription className="text-foreground/70">
                {gameInfo.description}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {gameMode === "single_player" ? (
          singlePlayerMode === "practice" ? (
            <Button onClick={onPracticeDialogOpen} className="gap-2" data-testid="button-start-practice">
              <Play className="h-4 w-4" />
              Start Practice
            </Button>
          ) : (
            <Button onClick={onChallengeDialogOpen} className="gap-2" data-testid="button-start-challenge">
              <Target className="h-4 w-4" />
              Start Challenge
            </Button>
          )
        ) : (
          <Button onClick={onCreateDialogOpen} className="gap-2" data-testid="button-create-lobby">
            <Sparkles className="h-4 w-4" />
            Create Lobby
          </Button>
        )}
        <span className="text-sm text-muted-foreground">
          {gameMode === "single_player" && singlePlayerMode === "practice" 
            ? "Free to play - no stakes" 
            : `Stakes: ${gameInfo.stakeAmounts.slice(0, 5).map(s => `${parseInt(s).toLocaleString()}`).join(', ')}${gameInfo.stakeAmounts.length > 5 ? '...' : ''} tokens`
          }
        </span>
      </CardContent>
    </Card>
  );
}

interface PracticeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameInfo: GameInfoType;
  onStartPractice: () => void;
}

export function PracticeDialog({
  open,
  onOpenChange,
  gameInfo,
  onStartPractice,
}: PracticeDialogProps) {
  const GameIcon = gameInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GameIcon className="h-5 w-5" />
            Practice {gameInfo.name}
          </DialogTitle>
          <DialogDescription>
            Play against AI for free to improve your skills
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
            <Bot className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="font-medium">AI Opponent</p>
              <p className="text-sm text-muted-foreground">Practice with no risk</p>
            </div>
          </div>
          <div className="text-center p-4 border rounded-md border-dashed">
            <p className="text-lg font-bold text-green-600">FREE</p>
            <p className="text-sm text-muted-foreground">No stakes - just practice!</p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onStartPractice} className="w-full gap-2" data-testid="button-confirm-practice">
            <Play className="h-4 w-4" />
            Start Practice Game
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ChallengeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameInfo: GameInfoType;
  selectedStake: string;
  onStakeChange: (stake: string) => void;
  winMultiplier: number;
  onStartChallenge: () => void;
}

export function ChallengeDialog({
  open,
  onOpenChange,
  gameInfo,
  selectedStake,
  onStakeChange,
  winMultiplier,
  onStartChallenge,
}: ChallengeDialogProps) {
  const GameIcon = gameInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GameIcon className="h-5 w-5" />
            Challenge AI - {gameInfo.name}
          </DialogTitle>
          <DialogDescription>
            Beat the AI to win real rewards!
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
            <Target className="h-8 w-8 text-orange-500" />
            <div>
              <p className="font-medium">AI Challenge</p>
              <p className="text-sm text-muted-foreground">Win 2x your stake!</p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Stake Amount</label>
            <Select value={selectedStake} onValueChange={onStakeChange}>
              <SelectTrigger data-testid="select-challenge-stake">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gameInfo.stakeAmounts.map((amount) => (
                  <SelectItem key={amount} value={amount}>
                    {parseInt(amount).toLocaleString()} tokens
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Potential Win:</span>
            <span className="font-bold text-green-600">
              {Math.round(parseFloat(selectedStake) * 2 * winMultiplier).toLocaleString()} tokens
            </span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Platform Fee:</span>
            <span>{gameInfo.platformFee}%</span>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onStartChallenge} className="w-full gap-2" data-testid="button-confirm-challenge">
            <Coins className="h-4 w-4" />
            Stake {parseInt(selectedStake).toLocaleString()} tokens
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface CreateLobbyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameInfo: GameInfoType;
  selectedStake: string;
  onStakeChange: (stake: string) => void;
  winMultiplier: number;
  onCreateGame: () => void;
  isPending: boolean;
}

export function CreateLobbyDialog({
  open,
  onOpenChange,
  gameInfo,
  selectedStake,
  onStakeChange,
  winMultiplier,
  onCreateGame,
  isPending,
}: CreateLobbyDialogProps) {
  const GameIcon = gameInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GameIcon className="h-5 w-5" />
            Create {gameInfo.name} Lobby
          </DialogTitle>
          <DialogDescription>
            Set your stake and wait for an opponent
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Stake Amount</label>
            <Select value={selectedStake} onValueChange={onStakeChange}>
              <SelectTrigger data-testid="select-stake">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gameInfo.stakeAmounts.map((amount) => (
                  <SelectItem key={amount} value={amount}>
                    {parseInt(amount).toLocaleString()} tokens
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Potential Win:</span>
            <span className="font-bold text-green-600">
              {Math.round(parseFloat(selectedStake) * 2 * winMultiplier).toLocaleString()} tokens
            </span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Platform Fee:</span>
            <span>{gameInfo.platformFee}%</span>
          </div>
        </div>
        <DialogFooter>
          <Button 
            onClick={onCreateGame} 
            disabled={isPending}
            data-testid="button-confirm-create"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Coins className="h-4 w-4 mr-2" />
            )}
            Stake {parseInt(selectedStake).toLocaleString()} tokens
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
