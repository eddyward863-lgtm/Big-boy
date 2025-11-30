import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { User, Users } from "lucide-react";
import type { GameType, GameMode } from "../types";
import { GAME_INFO } from "../constants";

interface GameCardProps {
  gameType: GameType;
  isSelected: boolean;
  onSelect: (gameType: GameType) => void;
}

export function GameCard({ gameType, isSelected, onSelect }: GameCardProps) {
  const info = GAME_INFO[gameType];
  const GameIcon = info.icon;

  return (
    <div
      onClick={() => onSelect(gameType)}
      className={`flex-none w-28 p-3 rounded-md cursor-pointer transition-all border-2 ${
        isSelected
          ? "border-primary bg-primary/5"
          : "border-transparent bg-card hover:bg-accent/50"
      }`}
      data-testid={`card-game-type-${gameType}`}
    >
      <div className={`w-10 h-10 rounded-md flex items-center justify-center mb-2 ${info.color}`}>
        <GameIcon className="h-5 w-5" />
      </div>
      <p className="font-medium text-sm truncate">{info.name}</p>
      <p className="text-xs text-muted-foreground truncate">{info.playerType}</p>
    </div>
  );
}

interface GameTypeSelectorProps {
  gameTypes: GameType[];
  selectedGameType: GameType;
  onSelectGameType: (gameType: GameType) => void;
  gameMode: GameMode;
}

export function GameTypeSelector({ 
  gameTypes, 
  selectedGameType, 
  onSelectGameType,
  gameMode,
}: GameTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          {gameMode === "single_player" ? "Single Player Games" : "Multiplayer Games"}
        </h3>
        <Badge variant="outline" className="text-xs">
          {gameMode === "single_player" ? (
            <>
              <User className="h-3 w-3 mr-1" />
              vs AI
            </>
          ) : (
            <>
              <Users className="h-3 w-3 mr-1" />
              PvP
            </>
          )}
        </Badge>
      </div>
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-2 pb-2">
          {gameTypes.map((gameType) => (
            <GameCard
              key={gameType}
              gameType={gameType}
              isSelected={selectedGameType === gameType}
              onSelect={onSelectGameType}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
