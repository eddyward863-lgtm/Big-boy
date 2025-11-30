import { AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Bot } from 'lucide-react';

import type { LudoGameProps } from './types';
import { BOARD_SIZE } from './constants';
import { useGameState } from './hooks/useGameState';

import { Board } from './components/Board';
import { TokenLayer } from './components/Token';
import { DiceDisplay } from './components/Dice';
import { ProgressBar, MoveHistoryPanel, TurnIndicator } from './components/PlayerPanel';
import { SoundToggle, RollButton, GameOverPanel } from './components/Controls';
import { SettingsPanel } from './components/SettingsPanel';
import { AIThinkingIndicator, ConfettiOverlay, CaptureAnimation, ExplosionOverlay } from './components/Feedback';

export default function LudoGame(props: LudoGameProps) {
  const {
    gamePhase,
    diceCount,
    setDiceCount,
    isMuted,
    showConfetti,
    screenShake,
    historyOpen,
    moveHistory,
    lastMove,
    explosionPos,
    captureAnimation,
    tokens,
    currentPlayer,
    diceResult,
    isRolling,
    hasRolled,
    message,
    gameOver,
    winner,
    movableTokens,
    isAiThinking,
    playerFinished,
    aiFinished,
    stake,
    isPractice,
    handleTokenClick,
    rollDice,
    resetGame,
    startGame,
    toggleMute,
    toggleHistory,
    initAudio,
    getTokenPosition,
  } = useGameState(props);

  if (gamePhase === 'settings') {
    return (
      <div className="w-full max-w-lg mx-auto space-y-4">
        <Card className="border-0 shadow-none bg-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg flex items-center gap-2">
                Ludo
                {!isPractice && (
                  <Badge variant="secondary" className="text-xs">
                    Stake: {stake} tokens
                  </Badge>
                )}
                {isPractice && (
                  <Badge variant="outline" className="text-xs">
                    Practice
                  </Badge>
                )}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        
        <SettingsPanel
          diceCount={diceCount}
          onDiceCountChange={setDiceCount}
          onStartGame={startGame}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      <Card className="overflow-hidden border-2">
        <CardHeader className="pb-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
              Ludo
              {!isPractice && (
                <Badge variant="secondary" className="text-xs">
                  Stake: {stake} tokens
                </Badge>
              )}
              {isPractice && (
                <Badge variant="outline" className="text-xs">
                  Practice
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">
                {diceCount} {diceCount === 1 ? 'Die' : 'Dice'}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <SoundToggle isMuted={isMuted} onToggle={toggleMute} />
              <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-md">
                <User className="h-3 w-3 mr-1" /> {playerFinished}/4
              </Badge>
              <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-md">
                <Bot className="h-3 w-3 mr-1" /> {aiFinished}/4
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <Board screenShake={screenShake}>
            <TokenLayer
              tokens={tokens}
              movableTokens={movableTokens}
              currentPlayer={currentPlayer}
              isAiThinking={isAiThinking}
              getTokenPosition={getTokenPosition}
              onTokenClick={handleTokenClick}
            />
            
            <CaptureAnimation position={captureAnimation} />
            <ExplosionOverlay position={explosionPos} />
            <ConfettiOverlay show={showConfetti} />
          </Board>

          <ProgressBar playerFinished={playerFinished} aiFinished={aiFinished} />

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-gradient-to-r from-muted/50 to-muted">
            <TurnIndicator
              currentPlayer={currentPlayer}
              message={message}
              lastMove={lastMove}
              isAiThinking={isAiThinking}
            >
              <AnimatePresence>
                {isAiThinking && <AIThinkingIndicator isThinking={isAiThinking} />}
              </AnimatePresence>
            </TurnIndicator>
            
            <div className={`p-3 rounded-lg shadow-inner shrink-0 ${currentPlayer === 'player' ? 'bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/50' : 'bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/50'}`}>
              <DiceDisplay values={diceResult.values} isRolling={isRolling} />
            </div>
            
            <RollButton
              onRoll={() => {
                initAudio();
                rollDice('player');
              }}
              disabled={isRolling || hasRolled || currentPlayer !== 'player' || gameOver}
            />
          </div>

          <MoveHistoryPanel 
            history={moveHistory} 
            isOpen={historyOpen}
            onToggle={toggleHistory}
          />

          {gameOver && winner && (
            <GameOverPanel
              winner={winner}
              isPractice={isPractice}
              stake={stake}
              onPlayAgain={() => {
                resetGame();
                if (props.onPlayAgain) {
                  props.onPlayAgain();
                }
              }}
              onExit={props.onExit}
              playerScore={playerFinished}
              aiScore={aiFinished}
              captures={moveHistory.filter(m => m.wasCapture).length}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { LudoGame };
export type { LudoGameProps };
