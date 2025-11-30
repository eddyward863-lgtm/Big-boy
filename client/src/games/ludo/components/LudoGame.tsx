import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, History, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

import type { LudoGameProps, DiceCount, Token, Player, Position } from '../types';
import { useGameState } from '../hooks/useGameState';
import { getTokenPosition as getTokenPositionFromRules } from '../engine/rules';
import { getPlayerPath, getAIPath } from '../engine/paths';
import { TOTAL_PATH_LENGTH, HOME_STRETCH_LENGTH } from '../constants';

import { LudoBoard } from './LudoBoard';
import { LudoDice } from './LudoDice';
import { LudoTokenLayer, CaptureTrail } from './LudoToken';
import { LudoPlayersPanel } from './LudoPlayer';
import { ConfettiOverlay, ExplosionOverlay } from './Feedback';
import { SettingsPanel } from './SettingsPanel';

import { VSScreen, VSPlayer } from '@/games/shared/components/VSScreen';
import { WinScreen, PlayerStats } from '@/games/shared/components/WinScreen';
import { AIThinkingOverlay } from '@/games/shared/components/AIThinkingOverlay';
import { FullscreenShell } from '@/games/shared/components/FullscreenShell';

type GamePhaseExtended = 'settings' | 'vs' | 'playing' | 'finished';

function RollButton({ onRoll, disabled }: { onRoll: () => void; disabled: boolean }) {
  return (
    <motion.div whileHover={!disabled ? { scale: 1.05 } : {}} whileTap={!disabled ? { scale: 0.95 } : {}}>
      <Button
        onClick={onRoll}
        disabled={disabled}
        className="shadow-lg min-w-[80px] min-h-[48px] text-base font-bold"
        style={{
          background: disabled 
            ? undefined 
            : 'linear-gradient(135deg, #f97316 0%, #ea580c 50%, #c2410c 100%)',
          boxShadow: disabled ? undefined : '0 4px 15px rgba(249, 115, 22, 0.4)',
        }}
        size="lg"
        data-testid="button-roll-dice"
      >
        ROLL
      </Button>
    </motion.div>
  );
}

function MoveHistoryPanel({ 
  history, 
  isOpen, 
  onToggle 
}: { 
  history: { player: Player; tokenId: number; wasCapture: boolean; reachedHome: boolean; diceValues: number[]; timestamp: number }[];
  isOpen: boolean;
  onToggle: () => void;
}) {
  const recentHistory = history.slice(-10).reverse();
  
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-between px-3 py-2 h-auto"
          data-testid="button-toggle-history"
        >
          <span className="flex items-center gap-2 text-xs">
            <History className="h-3 w-3" />
            Move History ({history.length})
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-3 w-3" />
          </motion.div>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="max-h-32 overflow-y-auto mt-2 space-y-1 px-2">
          {recentHistory.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No moves yet</p>
          ) : (
            recentHistory.map((move) => (
              <div 
                key={move.timestamp}
                className={`text-xs p-2 rounded-md ${
                  move.player === 'player' 
                    ? 'bg-red-50 dark:bg-red-950/30 border-l-2 border-red-400' 
                    : 'bg-blue-50 dark:bg-blue-950/30 border-l-2 border-blue-400'
                }`}
              >
                <span className="font-medium">
                  {move.player === 'player' ? 'You' : 'AI'}
                </span>
                {' '}moved token {move.tokenId % 4 + 1}
                {move.wasCapture && <span className="text-orange-500 font-medium"> (Captured!)</span>}
                {move.reachedHome && <span className="text-green-500 font-medium"> (Home!)</span>}
                <span className="text-muted-foreground ml-1">
                  [{move.diceValues.join('+')}]
                </span>
              </div>
            ))
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function LudoGame(props: LudoGameProps) {
  const {
    gamePhase,
    diceCount,
    setDiceCount,
    isMuted,
    showConfetti,
    screenShake,
    historyOpen,
    moveHistory,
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

  const [showVS, setShowVS] = useState(false);
  const [showWinScreen, setShowWinScreen] = useState(false);

  const handleStartGame = useCallback(() => {
    setShowVS(true);
  }, []);

  const handleVSComplete = useCallback(() => {
    setShowVS(false);
    startGame();
  }, [startGame]);

  const handleGameEnd = useCallback(() => {
    setShowWinScreen(true);
  }, []);

  const handlePlayAgain = useCallback(() => {
    setShowWinScreen(false);
    resetGame();
    if (props.onPlayAgain) {
      props.onPlayAgain();
    }
  }, [resetGame, props]);

  const handleExit = useCallback(() => {
    setShowWinScreen(false);
    if (props.onExit) {
      props.onExit();
    }
  }, [props]);

  const getGhostPosition = useCallback((token: Token, diceTotal: number): Position | null => {
    if (token.isHome || token.isFinished) return null;
    
    const newPosition = token.position + diceTotal;
    const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - 1;
    
    if (newPosition > maxPosition) return null;
    
    const path = token.player === 'player' ? getPlayerPath() : getAIPath();
    if (newPosition < path.length) {
      return path[newPosition];
    }
    
    return null;
  }, []);

  const player1: VSPlayer = {
    name: 'You',
    isHost: true,
    rank: 'bronze',
  };

  const player2: VSPlayer = {
    name: 'AI',
    rank: 'silver',
  };

  const player1Stats: PlayerStats = {
    name: 'You',
    score: playerFinished,
  };

  const player2Stats: PlayerStats = {
    name: 'AI',
    score: aiFinished,
  };

  const winnings = Math.round(stake * 2 * 0.95);

  if (gamePhase === 'settings') {
    return (
      <div className="w-full max-w-lg mx-auto space-y-4 p-4">
        <div className="flex items-center justify-center gap-2 mb-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
            Ludo
          </h1>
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
        </div>
        
        <SettingsPanel
          diceCount={diceCount}
          onDiceCountChange={setDiceCount}
          onStartGame={handleStartGame}
        />
      </div>
    );
  }

  return (
    <>
      <div className="w-full max-w-lg mx-auto space-y-4 p-2" data-testid="ludo-game-container">
        <div className="flex items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              Ludo
            </h1>
            {!isPractice && (
              <Badge variant="secondary" className="text-xs">
                {stake} tokens
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {diceCount} {diceCount === 1 ? 'Die' : 'Dice'}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            data-testid="button-toggle-sound"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        </div>

        <LudoPlayersPanel
          tokens={tokens}
          currentPlayer={currentPlayer}
          isAiThinking={isAiThinking}
          showTimer={true}
          turnTimeLimit={30}
        />

        <LudoBoard screenShake={screenShake}>
          <LudoTokenLayer
            tokens={tokens}
            movableTokens={movableTokens}
            currentPlayer={currentPlayer}
            isAiThinking={isAiThinking}
            getTokenPosition={getTokenPosition}
            onTokenClick={handleTokenClick}
            getGhostPosition={hasRolled && !isAiThinking ? getGhostPosition : undefined}
            diceTotal={diceResult.total}
          />
          
          <AnimatePresence>
            {captureAnimation && (
              <CaptureTrail
                startPosition={captureAnimation}
                endPosition={
                  currentPlayer === 'player' 
                    ? { x: 11, y: 2 }
                    : { x: 2, y: 11 }
                }
                player={currentPlayer === 'player' ? 'ai' : 'player'}
                isActive={true}
              />
            )}
          </AnimatePresence>
          
          <ExplosionOverlay position={explosionPos} />
          <ConfettiOverlay show={showConfetti} />
        </LudoBoard>

        <div 
          className="flex items-center justify-between gap-4 p-4 rounded-xl"
          style={{
            background: currentPlayer === 'player' 
              ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.2) 100%)'
              : 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.2) 100%)',
            border: `2px solid ${currentPlayer === 'player' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`,
          }}
          data-testid="dice-panel"
        >
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold ${currentPlayer === 'player' ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
              {currentPlayer === 'player' ? 'Your Turn' : "AI's Turn"}
            </p>
            <p className="text-xs text-muted-foreground truncate">{message}</p>
          </div>
          
          <div className="shrink-0">
            <LudoDice 
              values={diceResult.values} 
              isRolling={isRolling}
              diceCount={diceCount}
              size={40}
            />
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

        {gameOver && winner && !showWinScreen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4"
          >
            <Button 
              onClick={handleGameEnd}
              className="w-full min-h-[48px]"
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              }}
              data-testid="button-show-results"
            >
              View Results
            </Button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showVS && (
          <VSScreen
            player1={player1}
            player2={player2}
            stake={isPractice ? 0 : stake}
            onComplete={handleVSComplete}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWinScreen && winner && (
          <WinScreen
            won={winner === 'player'}
            player1Stats={player1Stats}
            player2Stats={player2Stats}
            stake={stake}
            winnings={winnings}
            onPlayAgain={handlePlayAgain}
            onExit={handleExit}
          />
        )}
      </AnimatePresence>

      <AIThinkingOverlay
        aiName="AI"
        isVisible={isAiThinking}
        message="AI is thinking"
      />
    </>
  );
}

export default LudoGame;
