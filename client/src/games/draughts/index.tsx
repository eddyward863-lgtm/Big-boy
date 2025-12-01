import { useEffect, useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Target, Volume2, VolumeX, Undo2 } from 'lucide-react';

import type { DraughtsGameProps } from './types';
import { useDraughtsAudio, useDraughtsAI, useGameState } from './hooks';
import { countPieces } from './engine';
import {
  Board,
  CapturedPieces,
  PlayerPanel,
  MoveHistoryPanel,
  SettingsPanel,
  GameOverPanel,
  Confetti
} from './components';

export { type DraughtsGameProps } from './types';

export function DraughtsGame({ stake, onGameEnd, isPractice, onPlayAgain, onExit }: DraughtsGameProps) {
  const [isMuted, setIsMuted] = useState(false);
  
  const { playSound, initAudio, setMuted } = useDraughtsAudio();

  useEffect(() => {
    setMuted(isMuted);
  }, [isMuted, setMuted]);

  const {
    board,
    currentPlayer,
    selectedPiece,
    validMoves,
    winner,
    gamePhase,
    message,
    moveHistory,
    lastMove,
    animatingPiece,
    capturingPieces,
    promotingPosition,
    showConfetti,
    isHistoryOpen,
    difficulty,
    mustCapture,
    allCapturePieces,
    counts,
    setDifficulty,
    setIsHistoryOpen,
    startGame,
    handleUndo,
    handleCellClick,
    handleAIMove,
    handleAINoMoves
  } = useGameState({ isPractice, playSound, initAudio });

  const { isThinking: isAIThinking, scheduleAIMove, cleanup } = useDraughtsAI({
    onMoveComplete: handleAIMove,
    onNoMoves: handleAINoMoves
  });

  useEffect(() => {
    if (gamePhase === 'playing' && currentPlayer === 'ai' && !isAIThinking && !animatingPiece) {
      scheduleAIMove(board, difficulty);
    }
  }, [currentPlayer, gamePhase, isAIThinking, board, difficulty, scheduleAIMove, animatingPiece]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  useEffect(() => {
    if (gamePhase === 'finished' && winner) {
      onGameEnd(winner === 'player', countPieces(board).player);
    }
  }, [gamePhase, winner, board, onGameEnd]);

  const onCellClick = useCallback((row: number, col: number) => {
    handleCellClick(row, col, isAIThinking);
  }, [handleCellClick, isAIThinking]);

  if (gamePhase === 'settings') {
    return (
      <SettingsPanel
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        onStartGame={startGame}
        stake={stake}
        isPractice={isPractice}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Confetti show={showConfetti} />
      
      <Card className="border-2">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5" />
              Nigerian Draughts
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                data-testid="button-toggle-sound"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              {!isPractice && <Badge variant="secondary">{stake.toLocaleString()} tokens</Badge>}
              <Badge variant="outline" className="capitalize">{difficulty}</Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <CapturedPieces counts={counts} />
          
          <PlayerPanel
            currentPlayer={currentPlayer}
            mustCapture={mustCapture}
            isAIThinking={isAIThinking}
            difficulty={difficulty}
            message={message}
          />
          
          <Board
            board={board}
            selectedPiece={selectedPiece}
            validMoves={validMoves}
            lastMove={lastMove}
            animatingPiece={animatingPiece}
            capturingPieces={capturingPieces}
            promotingPosition={promotingPosition}
            allCapturePieces={allCapturePieces}
            onCellClick={onCellClick}
          />
          
          <div className="space-y-2">
            <MoveHistoryPanel 
              history={moveHistory}
              isOpen={isHistoryOpen}
              onToggle={() => setIsHistoryOpen(!isHistoryOpen)}
            />
            
            {isPractice && moveHistory.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleUndo}
                className="w-full"
                disabled={isAIThinking || !!animatingPiece}
                data-testid="button-undo-move"
              >
                <Undo2 className="h-4 w-4 mr-2" />
                Undo Last Move
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {gamePhase === 'finished' && winner && (
          <GameOverPanel
            winner={winner}
            counts={counts}
            stake={stake}
            isPractice={isPractice}
            onPlayAgain={() => {
              startGame();
              onPlayAgain?.();
            }}
            onExit={onExit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default DraughtsGame;
