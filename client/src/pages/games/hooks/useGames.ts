import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Game, User as UserType, Wallet } from "@shared/schema";
import type { GameType, GameMode, SinglePlayerMode, GameWithPlayer, ActiveGame } from "../types";
import { GAME_INFO, ALL_GAME_TYPES } from "../constants";

export function useGames() {
  const { toast } = useToast();
  const [gameMode, setGameMode] = useState<GameMode>("multiplayer");
  const [singlePlayerMode, setSinglePlayerMode] = useState<SinglePlayerMode>("practice");
  const [selectedGameType, setSelectedGameType] = useState<GameType>("ludo");
  const currentGameInfo = GAME_INFO[selectedGameType];
  const [selectedStake, setSelectedStake] = useState(currentGameInfo.stakeAmounts[0]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [practiceDialogOpen, setPracticeDialogOpen] = useState(false);
  const [challengeDialogOpen, setChallengeDialogOpen] = useState(false);
  const [currentPlayingGame, setCurrentPlayingGame] = useState<GameWithPlayer | null>(null);
  const [gameInProgress, setGameInProgress] = useState(false);
  const [singlePlayerGameInProgress, setSinglePlayerGameInProgress] = useState(false);
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);

  const { data: wallet, isLoading: walletLoading } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
  });

  const { data: availableGames, isLoading: gamesLoading } = useQuery<GameWithPlayer[]>({
    queryKey: ["/api/games", selectedGameType],
    refetchInterval: 5000,
  });

  const { data: gameHistory, isLoading: historyLoading } = useQuery<Game[]>({
    queryKey: ["/api/games/history"],
  });

  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/user"],
  });

  const createGameMutation = useMutation({
    mutationFn: async (data: { gameType: string; stakeAmount: string }) => {
      const response = await apiRequest("POST", "/api/games/create", data);
      return response.json();
    },
    onSuccess: (game) => {
      toast({
        title: "Game Created",
        description: `Waiting for opponent to join. Stake: ${game.stakeAmount} NGN`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      setCreateDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create game",
        description: error.message || "Unable to create game lobby",
        variant: "destructive",
      });
    },
  });

  const joinGameMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const response = await apiRequest("POST", `/api/games/join/${gameId}`);
      return response.json();
    },
    onSuccess: (game) => {
      toast({
        title: "Joined Game",
        description: "Game starting now!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      setCurrentPlayingGame(game);
      setGameInProgress(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to join game",
        description: error.message || "Unable to join game",
        variant: "destructive",
      });
    },
  });

  const cancelGameMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const response = await apiRequest("POST", `/api/games/${gameId}/cancel`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Game Cancelled",
        description: "Your stake has been refunded",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to cancel game",
        description: error.message || "Unable to cancel game",
        variant: "destructive",
      });
    },
  });

  const completeGameMutation = useMutation({
    mutationFn: async ({ gameId, winnerId }: { gameId: string; winnerId: string }) => {
      const response = await apiRequest("POST", `/api/games/${gameId}/complete`, { winnerId });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.game.winnerId === user?.id) {
        toast({
          title: "You Won!",
          description: `You earned ${data.winnings.toFixed(2)} NGN`,
        });
      } else {
        toast({
          title: "Game Over",
          description: "Better luck next time!",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/games/history"] });
      setGameInProgress(false);
      setCurrentPlayingGame(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to complete game",
        description: error.message || "Unable to complete game",
        variant: "destructive",
      });
    },
  });

  const handleCreateGame = () => {
    const stakeNum = parseFloat(selectedStake);
    const walletBalance = parseFloat(wallet?.balance || "0");

    if (walletBalance < stakeNum) {
      toast({
        title: "Insufficient Balance",
        description: `You need ${selectedStake} NGN but have ${wallet?.balance || 0} NGN`,
        variant: "destructive",
      });
      return;
    }

    createGameMutation.mutate({
      gameType: selectedGameType,
      stakeAmount: selectedStake,
    });
  };

  const handleGameTypeChange = (gameType: GameType) => {
    setSelectedGameType(gameType);
    setSelectedStake(GAME_INFO[gameType].stakeAmounts[0]);
  };

  const handleJoinGame = (game: GameWithPlayer) => {
    const stakeNum = parseFloat(game.stakeAmount);
    const walletBalance = parseFloat(wallet?.balance || "0");

    if (walletBalance < stakeNum) {
      toast({
        title: "Insufficient Balance",
        description: `You need ${game.stakeAmount} NGN but have ${wallet?.balance || 0} NGN`,
        variant: "destructive",
      });
      return;
    }

    joinGameMutation.mutate(game.id);
  };

  const handleStartPractice = () => {
    setPracticeDialogOpen(false);
    setActiveGame({
      type: selectedGameType,
      stake: 0,
      isPractice: true,
    });
  };

  const handleStartChallenge = () => {
    const stakeNum = parseFloat(selectedStake);
    const walletBalance = parseFloat(wallet?.balance || "0");

    if (walletBalance < stakeNum) {
      toast({
        title: "Insufficient Balance",
        description: `You need ${selectedStake} NGN but have ${wallet?.balance || 0} NGN`,
        variant: "destructive",
      });
      return;
    }

    setChallengeDialogOpen(false);
    setActiveGame({
      type: selectedGameType,
      stake: stakeNum,
      isPractice: false,
    });
  };

  const handleGameEnd = (won: boolean, score?: number) => {
    const stakeNum = activeGame?.stake || 0;
    const isPractice = activeGame?.isPractice || true;
    const gameInfo = activeGame ? GAME_INFO[activeGame.type] : currentGameInfo;
    const winMultiplier = (100 - gameInfo.platformFee) / 100;
    
    setActiveGame(null);
    
    if (isPractice) {
      toast({
        title: won ? "Practice Complete - You Won!" : "Practice Complete",
        description: won 
          ? `Great job! You beat the AI${score ? ` with a score of ${score}` : ""}. No stakes in practice mode.`
          : "Keep practicing! The AI won this round.",
      });
    } else {
      if (won) {
        const winnings = stakeNum * 2 * winMultiplier;
        toast({
          title: "Challenge Won!",
          description: `You beat the AI and earned ${winnings.toLocaleString()} NGN!`,
        });
      } else {
        toast({
          title: "Challenge Lost",
          description: `The AI won this round. You lost ${stakeNum.toLocaleString()} NGN.`,
          variant: "destructive",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/games/history"] });
    }
  };

  const handleModeChange = (mode: GameMode) => {
    setGameMode(mode);
    const currentGame = GAME_INFO[selectedGameType];
    if (mode === "single_player" && !currentGame.supportsSinglePlayer) {
      const singlePlayerGame = ALL_GAME_TYPES.find(g => GAME_INFO[g].supportsSinglePlayer);
      if (singlePlayerGame) {
        setSelectedGameType(singlePlayerGame);
        setSelectedStake(GAME_INFO[singlePlayerGame].stakeAmounts[0]);
      }
    } else if (mode === "multiplayer" && !currentGame.supportsMultiplayer) {
      const multiplayerGame = ALL_GAME_TYPES.find(g => GAME_INFO[g].supportsMultiplayer);
      if (multiplayerGame) {
        setSelectedGameType(multiplayerGame);
        setSelectedStake(GAME_INFO[multiplayerGame].stakeAmounts[0]);
      }
    }
  };

  const filteredGameTypes = ALL_GAME_TYPES.filter(gameType => {
    const info = GAME_INFO[gameType];
    return gameMode === "single_player" ? info.supportsSinglePlayer : info.supportsMultiplayer;
  });

  const filteredGames = availableGames?.filter(g => g.gameType === selectedGameType) || [];
  const userWaitingGames = filteredGames.filter(g => g.player1Id === user?.id);
  const otherGames = filteredGames.filter(g => g.player1Id !== user?.id);

  const winMultiplier = (100 - currentGameInfo.platformFee) / 100;

  return {
    gameMode,
    setGameMode,
    singlePlayerMode,
    setSinglePlayerMode,
    selectedGameType,
    setSelectedGameType,
    currentGameInfo,
    selectedStake,
    setSelectedStake,
    createDialogOpen,
    setCreateDialogOpen,
    practiceDialogOpen,
    setPracticeDialogOpen,
    challengeDialogOpen,
    setChallengeDialogOpen,
    currentPlayingGame,
    setCurrentPlayingGame,
    gameInProgress,
    setGameInProgress,
    singlePlayerGameInProgress,
    setSinglePlayerGameInProgress,
    activeGame,
    setActiveGame,
    wallet,
    walletLoading,
    availableGames,
    gamesLoading,
    gameHistory,
    historyLoading,
    user,
    createGameMutation,
    joinGameMutation,
    cancelGameMutation,
    completeGameMutation,
    handleCreateGame,
    handleGameTypeChange,
    handleJoinGame,
    handleStartPractice,
    handleStartChallenge,
    handleGameEnd,
    handleModeChange,
    filteredGameTypes,
    filteredGames,
    userWaitingGames,
    otherGames,
    winMultiplier,
  };
}
