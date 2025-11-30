import { useEffect, useCallback, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, RotateCcw, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import type { DraughtsGameProps, AIDifficulty, Player } from '../types';
import { useDraughtsAI, useGameState } from '../hooks';
import { countPieces } from '../engine';
import { CHAT_MESSAGES, ANIMATION_DURATIONS } from '../constants';

import { CheckersBoard } from './CheckersBoard';
import { SettingsPanel } from './SettingsPanel';
import { Confetti } from './Confetti';

import { FullscreenShell } from '../../shared/components/FullscreenShell';
import { VSScreen, type VSPlayer } from '../../shared/components/VSScreen';
import { WinScreen, type PlayerStats } from '../../shared/components/WinScreen';
import { AIThinkingOverlay } from '../../shared/components/AIThinkingOverlay';
import { PlayerAvatar } from '../../shared/components/PlayerAvatar';
import { AudioManager } from '../../shared/audio/AudioManager';
import { HapticsManager } from '../../shared/haptics/HapticsManager';

export { type DraughtsGameProps } from '../types';

interface GameHeaderProps {
  isMuted: boolean;
  onMuteToggle: () => void;
  stake: number;
  isPractice: boolean;
  difficulty: AIDifficulty;
}

function GameHeader({ isMuted, onMuteToggle, stake, isPractice, difficulty }: GameHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 p-2 bg-black/20 backdrop-blur-sm rounded-lg">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMuteToggle}
          className="text-white/80"
          data-testid="button-toggle-sound"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
      </div>
      <div className="flex items-center gap-2">
        {!isPractice && stake > 0 && (
          <Badge 
            className="bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold"
            data-testid="stake-badge"
          >
            {stake.toLocaleString()} tokens
          </Badge>
        )}
        <Badge variant="outline" className="capitalize text-white/80 border-white/30">
          {difficulty}
        </Badge>
      </div>
    </div>
  );
}

interface PlayerDisplayProps {
  name: string;
  isAI?: boolean;
  isActive: boolean;
  piecesRemaining: number;
  kingCount: number;
  capturedCount: number;
  chatMessage?: string;
  difficulty?: AIDifficulty;
}

function PlayerDisplay({ 
  name, 
  isAI = false,
  isActive, 
  piecesRemaining, 
  kingCount, 
  capturedCount,
  chatMessage,
  difficulty
}: PlayerDisplayProps) {
  return (
    <div 
      className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
        isActive ? 'bg-white/10 scale-105' : 'opacity-70'
      }`}
      data-testid={`player-display-${isAI ? 'ai' : 'player'}`}
    >
      <PlayerAvatar
        name={name}
        rank={isAI ? (difficulty === 'hard' ? 'gold' : difficulty === 'medium' ? 'silver' : 'bronze') : 'bronze'}
        isActive={isActive}
        isOnline
        chatMessage={chatMessage}
        size="md"
      />
      
      <div className="flex items-center gap-2 text-xs text-white/70">
        <span>{piecesRemaining} pieces</span>
        {kingCount > 0 && (
          <span className="text-yellow-400">{kingCount} kings</span>
        )}
      </div>
      
      {capturedCount > 0 && (
        <Badge variant="destructive" className="text-[10px]" data-testid="captured-count">
          Captured: {capturedCount}
        </Badge>
      )}
    </div>
  );
}

function VSDisplay() {
  return (
    <motion.div 
      className="flex items-center justify-center"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', damping: 15 }}
    >
      <div 
        className="px-3 py-1 rounded-full font-bold text-lg"
        style={{
          background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.3), rgba(255, 165, 0, 0.2))',
          border: '2px solid rgba(255, 215, 0, 0.5)',
          color: '#FFD700',
          textShadow: '0 0 10px rgba(255, 215, 0, 0.5)'
        }}
        data-testid="vs-badge"
      >
        VS
      </div>
    </motion.div>
  );
}

interface MustCaptureAlertProps {
  show: boolean;
}

function MustCaptureAlert({ show }: MustCaptureAlertProps) {
  if (!show) return null;
  
  return (
    <motion.div
      className="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg"
      style={{
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(185, 28, 28, 0.9))',
        boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      data-testid="must-capture-alert"
    >
      <span className="text-white font-bold text-sm">
        You MUST capture!
      </span>
    </motion.div>
  );
}

export function CheckersGame({ 
  stake, 
  onGameEnd, 
  isPractice, 
  onPlayAgain, 
  onExit 
}: DraughtsGameProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [showVSScreen, setShowVSScreen] = useState(true);
  const [showWinScreen, setShowWinScreen] = useState(false);
  const [playerChatMessage, setPlayerChatMessage] = useState<string | undefined>();
  const [aiChatMessage, setAiChatMessage] = useState<string | undefined>();
  const chatTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const playSound = useCallback((type: 'move' | 'capture' | 'win') => {
    if (!isMuted) {
      AudioManager.playSound(type);
      HapticsManager.trigger(type);
    }
  }, [isMuted]);

  const showChatMessage = useCallback((isAI: boolean, type: keyof typeof CHAT_MESSAGES) => {
    const messages = CHAT_MESSAGES[type];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    if (isAI) {
      setAiChatMessage(message);
    } else {
      setPlayerChatMessage(message);
    }
    
    if (chatTimeoutRef.current) {
      clearTimeout(chatTimeoutRef.current);
    }
    
    chatTimeoutRef.current = setTimeout(() => {
      setAiChatMessage(undefined);
      setPlayerChatMessage(undefined);
    }, 3000);
  }, []);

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
    difficulty,
    mustCapture,
    allCapturePieces,
    counts,
    setDifficulty,
    startGame,
    handleUndo,
    handleCellClick,
    handleAIMove,
    handleAINoMoves
  } = useGameState({ 
    isPractice, 
    playSound: () => {}, 
    initAudio: () => {} 
  });

  const { isThinking: isAIThinking, scheduleAIMove, cleanup } = useDraughtsAI({
    onMoveComplete: (move) => {
      handleAIMove(move);
      if (move.captures.length > 0) {
        playSound('capture');
        showChatMessage(true, 'aiCapture');
      } else {
        playSound('move');
        showChatMessage(true, 'aiMove');
      }
    },
    onNoMoves: handleAINoMoves
  });

  useEffect(() => {
    AudioManager.setSoundEnabled(!isMuted);
    HapticsManager.setEnabled(!isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (gamePhase === 'playing' && currentPlayer === 'ai' && !isAIThinking && !animatingPiece) {
      scheduleAIMove(board, difficulty);
    }
  }, [currentPlayer, gamePhase, isAIThinking, board, difficulty, scheduleAIMove, animatingPiece]);

  useEffect(() => {
    return () => {
      cleanup();
      if (chatTimeoutRef.current) {
        clearTimeout(chatTimeoutRef.current);
      }
    };
  }, [cleanup]);

  useEffect(() => {
    if (winner) {
      setShowWinScreen(true);
      playSound('win');
      showChatMessage(winner === 'ai', winner === 'player' ? 'aiWin' : 'playerWin');
    }
  }, [winner, playSound, showChatMessage]);

  const handleVSComplete = useCallback(() => {
    setShowVSScreen(false);
    showChatMessage(false, 'gameStart');
    showChatMessage(true, 'gameStart');
  }, [showChatMessage]);

  const handleGameEnd = useCallback(() => {
    onGameEnd(winner === 'player', countPieces(board).player);
  }, [winner, board, onGameEnd]);

  const onCellClick = useCallback((row: number, col: number) => {
    if (isAIThinking || currentPlayer === 'ai') return;
    
    const result = handleCellClick(row, col, isAIThinking);
    
    if (result === 'selected') {
      AudioManager.playSound('click');
      HapticsManager.trigger('selection');
    } else if (result === 'moved') {
      playSound('move');
      showChatMessage(false, 'playerMove');
    } else if (result === 'captured') {
      playSound('capture');
      showChatMessage(false, 'playerCapture');
    }
  }, [handleCellClick, isAIThinking, currentPlayer, playSound, showChatMessage]);

  const handleStartGame = useCallback(() => {
    startGame();
  }, [startGame]);

  const handlePlayAgain = useCallback(() => {
    setShowWinScreen(false);
    setShowVSScreen(true);
    startGame();
    onPlayAgain?.();
  }, [startGame, onPlayAgain]);

  const handleExit = useCallback(() => {
    handleGameEnd();
    onExit?.();
  }, [handleGameEnd, onExit]);

  if (gamePhase === 'settings') {
    return (
      <FullscreenShell orientation="portrait" showParticles>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <SettingsPanel
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              onStartGame={handleStartGame}
              stake={stake}
              isPractice={isPractice}
            />
          </div>
        </div>
      </FullscreenShell>
    );
  }

  const player1: VSPlayer = { name: 'You', isHost: true, rank: 'bronze' };
  const player2: VSPlayer = { 
    name: `AI (${difficulty})`, 
    rank: difficulty === 'hard' ? 'gold' : difficulty === 'medium' ? 'silver' : 'bronze' 
  };

  const player1Stats: PlayerStats = {
    name: 'You',
    score: counts.player,
    moves: moveHistory.filter(m => m.player === 'player').length
  };

  const player2Stats: PlayerStats = {
    name: `AI (${difficulty})`,
    score: counts.ai,
    moves: moveHistory.filter(m => m.player === 'ai').length
  };

  const winnings = winner === 'player' ? Math.round(stake * 0.95 * 2) : 0;

  return (
    <FullscreenShell orientation="portrait" showParticles>
      <div className="flex-1 flex flex-col h-full relative">
        <Confetti show={showConfetti} />

        <AnimatePresence>
          {showVSScreen && gamePhase === 'playing' && (
            <VSScreen
              player1={player1}
              player2={player2}
              stake={stake}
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
          aiName={`AI (${difficulty})`}
          isVisible={isAIThinking}
          message="Calculating best move"
        />

        <AnimatePresence>
          <MustCaptureAlert show={mustCapture && currentPlayer === 'player'} />
        </AnimatePresence>

        <div className="flex-1 flex flex-col p-2 sm:p-4 gap-2 sm:gap-3">
          <GameHeader
            isMuted={isMuted}
            onMuteToggle={() => setIsMuted(!isMuted)}
            stake={stake}
            isPractice={isPractice}
            difficulty={difficulty}
          />

          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <PlayerDisplay
              name="You"
              isActive={currentPlayer === 'player'}
              piecesRemaining={counts.player}
              kingCount={counts.playerKings}
              capturedCount={12 - counts.ai}
              chatMessage={playerChatMessage}
            />
            
            <VSDisplay />
            
            <PlayerDisplay
              name={`AI`}
              isAI
              isActive={currentPlayer === 'ai'}
              piecesRemaining={counts.ai}
              kingCount={counts.aiKings}
              capturedCount={12 - counts.player}
              chatMessage={aiChatMessage}
              difficulty={difficulty}
            />
          </div>

          <motion.div
            className="flex-1 flex items-center justify-center"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <CheckersBoard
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
          </motion.div>

          <div className="flex items-center justify-center gap-2">
            {isPractice && moveHistory.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleUndo}
                disabled={isAIThinking || !!animatingPiece}
                className="bg-white/10 border-white/30 text-white"
                data-testid="button-undo-move"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Undo
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleExit}
              className="bg-white/10 border-white/30 text-white"
              data-testid="button-exit-game"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Exit
            </Button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={message} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              className={`text-center text-sm p-2 rounded-lg ${
                mustCapture && currentPlayer === 'player' 
                  ? 'text-orange-300 bg-orange-500/20 font-medium' 
                  : 'text-white/70 bg-white/5'
              }`}
              data-testid="game-message"
            >
              {message}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </FullscreenShell>
  );
}

export default CheckersGame;
