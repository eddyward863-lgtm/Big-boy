import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { GameType, ActiveGame } from "../types";
import { GAME_INFO } from "../constants";

export type SessionPhase = "playing" | "results" | "idle";

export interface GameResult {
  won: boolean;
  score?: number;
  playerScore?: number;
  aiScore?: number;
  turns?: number;
  captures?: number;
  timeElapsed?: number;
  stats?: Record<string, number | string>;
}

export interface GameSession extends ActiveGame {
  phase: SessionPhase;
  result: GameResult | null;
  gameId?: string;
}

interface UseGameSessionOptions {
  onSessionEnd?: () => void;
}

export function useGameSession(options: UseGameSessionOptions = {}) {
  const { toast } = useToast();
  const [session, setSession] = useState<GameSession | null>(null);

  const startSession = useCallback((gameType: GameType, stake: number, isPractice: boolean, gameId?: string) => {
    setSession({
      type: gameType,
      stake,
      isPractice,
      phase: "playing",
      result: null,
      gameId,
    });
  }, []);

  const endGame = useCallback((result: GameResult) => {
    setSession(prev => {
      if (!prev) return null;
      return {
        ...prev,
        phase: "results",
        result,
      };
    });
  }, []);

  const handleGameEnd = useCallback((won: boolean, score?: number, additionalStats?: Partial<GameResult>) => {
    if (!session) return;

    const result: GameResult = {
      won,
      score,
      ...additionalStats,
    };

    endGame(result);

    if (!session.isPractice) {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/games/history"] });
    }
  }, [session, endGame]);

  const playAgain = useCallback(() => {
    setSession(prev => {
      if (!prev) return null;
      return {
        ...prev,
        phase: "playing",
        result: null,
      };
    });
  }, []);

  const exitSession = useCallback(() => {
    if (session?.result) {
      const gameInfo = GAME_INFO[session.type];
      const winMultiplier = (100 - gameInfo.platformFee) / 100;
      const { won } = session.result;
      const score = session.result.score;

      if (session.isPractice) {
        toast({
          title: won ? "Practice Complete - You Won!" : "Practice Complete",
          description: won 
            ? `Great job! You beat the AI${score ? ` with a score of ${score}` : ""}. No tokens at stake in practice mode.`
            : "Keep practicing! The AI won this round.",
        });
      } else {
        if (won) {
          const winnings = session.stake * 2 * winMultiplier;
          toast({
            title: "Challenge Won!",
            description: `You beat the AI and earned ${Math.round(winnings).toLocaleString()} tokens!`,
          });
        } else {
          toast({
            title: "Challenge Lost",
            description: `The AI won this round. You lost ${session.stake.toLocaleString()} tokens.`,
            variant: "destructive",
          });
        }
      }
    }
    setSession(null);
    options.onSessionEnd?.();
  }, [session, toast, options]);

  return {
    session,
    isPlaying: session?.phase === "playing",
    isShowingResults: session?.phase === "results",
    hasActiveSession: session !== null,
    startSession,
    handleGameEnd,
    playAgain,
    exitSession,
  };
}
