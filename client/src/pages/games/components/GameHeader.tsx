import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coins, User, Bot, Zap } from "lucide-react";
import { Link } from "wouter";
import type { GameMode, SinglePlayerMode } from "../types";

interface GameHeaderProps {
  walletBalance: number | null | undefined;
  walletLoading: boolean;
  gameMode: GameMode;
  singlePlayerMode: SinglePlayerMode;
  onModeChange: (mode: GameMode) => void;
  onSinglePlayerModeChange: (mode: SinglePlayerMode) => void;
}

export function GameHeader({
  walletBalance,
  walletLoading,
  gameMode,
  singlePlayerMode,
  onModeChange,
  onSinglePlayerModeChange,
}: GameHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-games-title">Play Zone</h1>
        <p className="text-muted-foreground" data-testid="text-games-description">
          Compete, have fun & win tokens
        </p>
      </div>
      <div className="flex flex-col gap-2 items-start sm:items-end">
        <Link href="/tokens">
          <div className="flex items-center gap-2 text-sm bg-amber-500/10 px-3 py-1.5 rounded-full hover-elevate cursor-pointer" data-testid="link-token-balance">
            <Zap className="h-4 w-4 text-amber-500" />
            <span className="font-medium">Tokens:</span>
            {walletLoading ? (
              <Skeleton className="h-4 w-16" />
            ) : (
              <span className="font-bold text-amber-500">
                {(walletBalance || 0).toLocaleString()}
              </span>
            )}
          </div>
        </Link>
        <Tabs 
          value={gameMode} 
          onValueChange={(v) => onModeChange(v as GameMode)}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="single_player" className="gap-1" data-testid="tab-single-player">
              <User className="h-3 w-3" />
              Single
            </TabsTrigger>
            <TabsTrigger value="multiplayer" className="gap-1" data-testid="tab-multiplayer">
              <Bot className="h-3 w-3" />
              Multi
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}

interface SinglePlayerModeTabsProps {
  singlePlayerMode: SinglePlayerMode;
  onModeChange: (mode: SinglePlayerMode) => void;
}

export function SinglePlayerModeTabs({ singlePlayerMode, onModeChange }: SinglePlayerModeTabsProps) {
  return (
    <Tabs 
      value={singlePlayerMode} 
      onValueChange={(v) => onModeChange(v as SinglePlayerMode)}
      className="w-full"
    >
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="practice" data-testid="tab-practice">
          Practice (Free)
        </TabsTrigger>
        <TabsTrigger value="challenge" data-testid="tab-challenge">
          Challenge (Stakes)
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
