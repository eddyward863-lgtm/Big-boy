import { useState, useCallback, useMemo, useEffect } from 'react';
import type { 
  Board, 
  Player, 
  Position, 
  Move, 
  MoveHistoryItem, 
  LastMoveInfo, 
  AnimatingPiece, 
  CapturingPiece, 
  GamePhase, 
  AIDifficulty,
  DraughtsSoundType
} from '../types';
import { 
  createInitialBoard, 
  getValidMoves, 
  getPiecesWithCaptures,
  applyMove, 
  countPieces, 
  checkWinner,
  isMandatoryCapture
} from '../engine';
import { hapticFeedback, hapticSuccess, hapticError, hapticNotification } from '@/lib/haptics';

interface UseGameStateProps {
  isPractice: boolean;
  playSound: (type: DraughtsSoundType) => void;
  initAudio: () => AudioContext;
}

export const useGameState = ({ isPractice, playSound, initAudio }: UseGameStateProps) => {
  const [board, setBoard] = useState<Board>(createInitialBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('player');
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [gamePhase, setGamePhase] = useState<GamePhase>('settings');
  const [message, setMessage] = useState<string>('Select difficulty to start');
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [lastMove, setLastMove] = useState<LastMoveInfo | null>(null);
  const [animatingPiece, setAnimatingPiece] = useState<AnimatingPiece | null>(null);
  const [capturingPieces, setCapturingPieces] = useState<CapturingPiece[]>([]);
  const [promotingPosition, setPromotingPosition] = useState<Position | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');

  const mustCapture = useMemo(() => 
    isMandatoryCapture(board, currentPlayer), 
    [board, currentPlayer]
  );
  
  const allCapturePieces = useMemo(() => {
    if (!mustCapture || currentPlayer !== 'player') return [];
    return getPiecesWithCaptures(board, 'player');
  }, [board, mustCapture, currentPlayer]);

  const counts = useMemo(() => countPieces(board), [board]);

  const checkGameEnd = useCallback((newBoard: Board, nextPlayer: Player): Player | null => {
    return checkWinner(newBoard, nextPlayer);
  }, []);

  const executeMove = useCallback((move: Move, player: Player, currentBoard: Board) => {
    const piece = currentBoard[move.from.row][move.from.col];
    if (!piece) return;

    setMoveHistory(prev => [...prev, {
      board: currentBoard.map(row => row.map(cell => cell ? { ...cell } : null)),
      from: move.from,
      to: move.to,
      player,
      captures: move.captures.length,
      wasKinging: move.promotesToKing || false,
      timestamp: Date.now()
    }]);

    setAnimatingPiece({ from: move.from, to: move.to, piece });

    if (move.captures.length > 0) {
      setCapturingPieces(move.captures.map(pos => ({ position: pos })));
      if (move.captures.length > 1) {
        playSound('multiCapture');
        hapticNotification();
      } else {
        playSound('pieceCapture');
        hapticFeedback('medium');
      }
    } else {
      playSound('pieceMove');
      hapticFeedback('light');
    }

    setTimeout(() => {
      const newBoard = applyMove(currentBoard, move);
      setBoard(newBoard);
      setLastMove({ from: move.from, to: move.to });
      setCapturingPieces([]);
      setAnimatingPiece(null);

      if (move.promotesToKing) {
        setPromotingPosition(move.to);
        playSound('kingPromotion');
        hapticSuccess();
        setTimeout(() => setPromotingPosition(null), 800);
      }

      const gameWinner = checkGameEnd(newBoard, player === 'player' ? 'ai' : 'player');
      if (gameWinner) {
        setWinner(gameWinner);
        setGamePhase('finished');
        if (gameWinner === 'player') {
          setMessage('Victory! You won!');
          setShowConfetti(true);
          playSound('victory');
          hapticSuccess();
        } else {
          setMessage('Defeat! The AI won.');
          playSound('defeat');
          hapticError();
        }
        return;
      }

      const nextPlayer: Player = player === 'player' ? 'ai' : 'player';
      setCurrentPlayer(nextPlayer);
      hapticNotification();
      setMessage(nextPlayer === 'player' ? 'Your turn - select a piece to move' : 'AI is thinking...');
    }, 300);
  }, [checkGameEnd, playSound]);

  const startGame = useCallback(() => {
    initAudio();
    setBoard(createInitialBoard());
    setCurrentPlayer('player');
    setSelectedPiece(null);
    setValidMoves([]);
    setWinner(null);
    setGamePhase('playing');
    setMessage('Your turn - select a piece to move');
    setMoveHistory([]);
    setLastMove(null);
    setShowConfetti(false);
    playSound('turnStart');
    hapticNotification();
  }, [initAudio, playSound]);

  const handleUndo = useCallback(() => {
    if (!isPractice || moveHistory.length < 2) return;
    
    const lastPlayerMoveIndex = moveHistory.length - 2;
    if (lastPlayerMoveIndex < 0) return;
    
    const prevState = moveHistory[lastPlayerMoveIndex];
    setBoard(prevState.board);
    setMoveHistory(prev => prev.slice(0, lastPlayerMoveIndex));
    setCurrentPlayer('player');
    setSelectedPiece(null);
    setValidMoves([]);
    setLastMove(null);
    setMessage('Move undone - your turn');
    hapticFeedback('light');
  }, [isPractice, moveHistory]);

  const handleCellClick = useCallback((row: number, col: number, isAIThinking: boolean): 'selected' | 'moved' | 'captured' | null => {
    if (gamePhase !== 'playing' || currentPlayer !== 'player' || isAIThinking || animatingPiece) return null;
    
    const piece = board[row][col];
    
    if (selectedPiece) {
      const move = validMoves.find(m => m.to.row === row && m.to.col === col);
      if (move) {
        executeMove(move, 'player', board);
        setSelectedPiece(null);
        setValidMoves([]);
        return move.captures.length > 0 ? 'captured' : 'moved';
      }
      
      if (piece && piece.owner === 'player') {
        const allMoves = getValidMoves(board, 'player');
        const pieceMoves = allMoves.filter(m => m.from.row === row && m.from.col === col);
        if (pieceMoves.length > 0) {
          setSelectedPiece({ row, col });
          setValidMoves(pieceMoves);
          return 'selected';
        } else {
          setMessage(mustCapture ? 'You must capture with a highlighted piece!' : 'This piece has no valid moves');
          playSound('invalidMove');
          hapticError();
        }
        return null;
      }
      
      setSelectedPiece(null);
      setValidMoves([]);
      return null;
    }
    
    if (piece && piece.owner === 'player') {
      const allMoves = getValidMoves(board, 'player');
      const pieceMoves = allMoves.filter(m => m.from.row === row && m.from.col === col);
      
      if (pieceMoves.length > 0) {
        setSelectedPiece({ row, col });
        setValidMoves(pieceMoves);
        return 'selected';
      } else {
        const hasAnyMoves = allMoves.length > 0;
        if (hasAnyMoves && mustCapture) {
          setMessage('You MUST capture - select a highlighted piece!');
          playSound('invalidMove');
          hapticError();
        } else if (hasAnyMoves) {
          setMessage('This piece has no valid moves');
          playSound('invalidMove');
          hapticError();
        } else {
          setMessage('No moves available');
        }
      }
    }
    return null;
  }, [gamePhase, currentPlayer, board, selectedPiece, validMoves, animatingPiece, mustCapture, executeMove, playSound]);

  const handleAIMove = useCallback((move: Move) => {
    executeMove(move, 'ai', board);
  }, [board, executeMove]);

  const handleAINoMoves = useCallback(() => {
    setWinner('player');
    setGamePhase('finished');
    setMessage('Victory! AI has no valid moves!');
    setShowConfetti(true);
    playSound('victory');
    hapticSuccess();
  }, [playSound]);

  return {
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
    setMessage,
    startGame,
    handleUndo,
    handleCellClick,
    handleAIMove,
    handleAINoMoves,
    executeMove
  };
};
