import { useCallback, useRef, useState } from 'react';
import type { Board, Move, AIDifficulty } from '../types';
import { AI_THINK_TIMES } from '../constants';
import { getAIMove } from '../engine';

interface UseDraughtsAIProps {
  onMoveComplete: (move: Move) => void;
  onNoMoves: () => void;
}

export const useDraughtsAI = ({ onMoveComplete, onNoMoves }: UseDraughtsAIProps) => {
  const [isThinking, setIsThinking] = useState(false);
  const thinkingTimeout = useRef<NodeJS.Timeout | null>(null);

  const cancelThinking = useCallback(() => {
    if (thinkingTimeout.current) {
      clearTimeout(thinkingTimeout.current);
      thinkingTimeout.current = null;
    }
    setIsThinking(false);
  }, []);

  const scheduleAIMove = useCallback((board: Board, difficulty: AIDifficulty) => {
    setIsThinking(true);
    
    const [minTime, maxTime] = AI_THINK_TIMES[difficulty];
    const thinkTime = minTime + Math.random() * (maxTime - minTime);
    
    thinkingTimeout.current = setTimeout(() => {
      const aiMove = getAIMove(board, difficulty);
      if (aiMove) {
        onMoveComplete(aiMove);
      } else {
        onNoMoves();
      }
      setIsThinking(false);
    }, thinkTime);
  }, [onMoveComplete, onNoMoves]);

  const cleanup = useCallback(() => {
    cancelThinking();
  }, [cancelThinking]);

  return {
    isThinking,
    scheduleAIMove,
    cancelThinking,
    cleanup
  };
};
