import LudoGame from "@/components/games/LudoGame";
import WordBattleGame from "@/components/games/WordBattleGame";
import TriviaGame from "@/components/games/TriviaGame";
import SpeedTypingGame from "@/components/games/SpeedTypingGame";
import WhotGame from "@/components/games/WhotGame";
import TruthOrDareGame from "@/components/games/TruthOrDareGame";
import GuessThePriceGame from "@/components/games/GuessThePriceGame";
import CampusBingoGame from "@/components/games/CampusBingoGame";
import AyoOloponGame from "@/components/games/AyoOloponGame";
import AviatorGame from "@/components/games/AviatorGame";
import ColourColourGame from "@/components/games/ColourColourGame";
import SpinWheelGame from "@/components/games/SpinWheelGame";
import QuickDrawGame from "@/components/games/QuickDrawGame";
import DiceDuelGame from "@/components/games/DiceDuelGame";
import DraughtsGame from "@/components/games/DraughtsGame";
import ChessBlitzGame from "@/components/games/ChessBlitzGame";

import { useGames } from "./hooks";
import { GAME_INFO } from "./constants";
import type { ActiveGame, GameResult } from "./types";
import {
  GameHeader,
  SinglePlayerModeTabs,
  GameTypeSelector,
  SelectedGameCard,
  PracticeDialog,
  ChallengeDialog,
  CreateLobbyDialog,
  UserWaitingGames,
  AvailableLobbies,
  LeaderboardCard,
  GameInProgressDialog,
  SinglePlayerGameDialog,
  GameHistory,
  ActiveGameBackButton,
} from "./components";

interface GameRenderProps {
  activeGame: ActiveGame;
  handleGameEnd: (won: boolean, score?: number, stats?: Partial<GameResult>) => void;
  onPlayAgain: () => void;
  onExit: () => void;
}

function renderActiveGame({ activeGame, handleGameEnd, onPlayAgain, onExit }: GameRenderProps) {
  const commonProps = {
    stake: activeGame.stake,
    onGameEnd: handleGameEnd,
    isPractice: activeGame.isPractice,
    onPlayAgain,
    onExit,
  };
  
  switch (activeGame.type) {
    case "ludo":
      return <LudoGame {...commonProps} />;
    case "word_battle":
      return <WordBattleGame {...commonProps} />;
    case "trivia":
      return <TriviaGame {...commonProps} />;
    case "speed_typing":
      return <SpeedTypingGame {...commonProps} />;
    case "whot":
      return <WhotGame {...commonProps} />;
    case "truth_or_dare":
      return <TruthOrDareGame {...commonProps} />;
    case "guess_the_price":
      return <GuessThePriceGame {...commonProps} />;
    case "campus_bingo":
      return <CampusBingoGame {...commonProps} />;
    case "ayo_olopon":
      return <AyoOloponGame {...commonProps} />;
    case "aviator":
      return <AviatorGame {...commonProps} />;
    case "colour_colour":
      return <ColourColourGame {...commonProps} />;
    case "spin_wheel":
      return <SpinWheelGame {...commonProps} />;
    case "quick_draw":
      return <QuickDrawGame {...commonProps} />;
    case "dice_duel":
      return <DiceDuelGame {...commonProps} />;
    case "draughts":
      return <DraughtsGame {...commonProps} />;
    case "chess_blitz":
      return <ChessBlitzGame {...commonProps} />;
  }
}

export default function GamesPage() {
  const {
    gameMode,
    singlePlayerMode,
    setSinglePlayerMode,
    selectedGameType,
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
    gameInProgress,
    setGameInProgress,
    singlePlayerGameInProgress,
    setSinglePlayerGameInProgress,
    activeGame,
    wallet,
    walletLoading,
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
    userWaitingGames,
    otherGames,
    winMultiplier,
    playAgain,
    exitGame,
  } = useGames();

  if (activeGame) {
    return (
      <div className="container max-w-4xl mx-auto p-4 pb-20">
        <ActiveGameBackButton
          onBack={exitGame}
          gameInfo={GAME_INFO[activeGame.type]}
          isPractice={activeGame.isPractice}
          stake={activeGame.stake}
        />
        {renderActiveGame({ 
          activeGame, 
          handleGameEnd, 
          onPlayAgain: playAgain,
          onExit: exitGame 
        })}
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      <GameHeader
        walletBalance={wallet?.balance}
        walletLoading={walletLoading}
        gameMode={gameMode}
        singlePlayerMode={singlePlayerMode}
        onModeChange={handleModeChange}
        onSinglePlayerModeChange={setSinglePlayerMode}
      />

      {gameMode === "single_player" && (
        <SinglePlayerModeTabs
          singlePlayerMode={singlePlayerMode}
          onModeChange={setSinglePlayerMode}
        />
      )}

      <GameTypeSelector
        gameTypes={filteredGameTypes}
        selectedGameType={selectedGameType}
        onSelectGameType={handleGameTypeChange}
        gameMode={gameMode}
      />

      <SelectedGameCard
        gameInfo={currentGameInfo}
        gameMode={gameMode}
        singlePlayerMode={singlePlayerMode}
        selectedStake={selectedStake}
        winMultiplier={winMultiplier}
        onCreateDialogOpen={() => setCreateDialogOpen(true)}
        onPracticeDialogOpen={() => setPracticeDialogOpen(true)}
        onChallengeDialogOpen={() => setChallengeDialogOpen(true)}
      />

      <PracticeDialog
        open={practiceDialogOpen}
        onOpenChange={setPracticeDialogOpen}
        gameInfo={currentGameInfo}
        onStartPractice={handleStartPractice}
      />

      <ChallengeDialog
        open={challengeDialogOpen}
        onOpenChange={setChallengeDialogOpen}
        gameInfo={currentGameInfo}
        selectedStake={selectedStake}
        onStakeChange={setSelectedStake}
        winMultiplier={winMultiplier}
        onStartChallenge={handleStartChallenge}
      />

      <CreateLobbyDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        gameInfo={currentGameInfo}
        selectedStake={selectedStake}
        onStakeChange={setSelectedStake}
        winMultiplier={winMultiplier}
        onCreateGame={handleCreateGame}
        isPending={createGameMutation.isPending}
      />

      {gameMode === "single_player" && (
        <LeaderboardCard gameInfo={currentGameInfo} />
      )}

      {gameMode === "multiplayer" && (
        <>
          <UserWaitingGames
            games={userWaitingGames}
            onCancelGame={(gameId) => cancelGameMutation.mutate(gameId)}
            cancelPending={cancelGameMutation.isPending}
          />
          <AvailableLobbies
            games={otherGames}
            gameInfo={currentGameInfo}
            isLoading={gamesLoading}
            winMultiplier={winMultiplier}
            onJoinGame={handleJoinGame}
            joinPending={joinGameMutation.isPending}
          />
        </>
      )}

      <GameHistory
        games={gameHistory}
        isLoading={historyLoading}
        userId={user?.id}
      />

      <GameInProgressDialog
        open={gameInProgress}
        onOpenChange={setGameInProgress}
        gameInfo={currentGameInfo}
        currentPlayingGame={currentPlayingGame}
        user={user}
        onCompleteGame={(params) => completeGameMutation.mutate(params)}
        isPending={completeGameMutation.isPending}
      />

      <SinglePlayerGameDialog
        open={singlePlayerGameInProgress}
        onOpenChange={setSinglePlayerGameInProgress}
        gameInfo={currentGameInfo}
        singlePlayerMode={singlePlayerMode}
        selectedStake={selectedStake}
      />
    </div>
  );
}
