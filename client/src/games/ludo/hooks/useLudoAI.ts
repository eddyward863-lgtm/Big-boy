import { useCallback, useRef } from 'react';
import type { Token, DiceResult } from '../types';
import { selectBestMove, calculateAiDelay } from '../engine/ai';

interface UseLudoAIOptions {
  onThinkingStart?: () => void;
  onThinkingEnd?: () => void;
}

export function useLudoAI(options: UseLudoAIOptions = {}) {
  const { onThinkingStart, onThinkingEnd } = options;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortRef = useRef(false);

  const scheduleAIMove = useCallback((
    movableTokens: number[],
    tokens: Token[],
    diceResult: DiceResult,
    onMoveSelected: (tokenId: number) => void
  ) => {
    if (movableTokens.length === 0) return;

    abortRef.current = false;
    onThinkingStart?.();

    const delay = calculateAiDelay(movableTokens, tokens, diceResult);

    timeoutRef.current = setTimeout(() => {
      if (abortRef.current) {
        onThinkingEnd?.();
        return;
      }

      const decision = selectBestMove(movableTokens, tokens, diceResult);
      
      onThinkingEnd?.();
      onMoveSelected(decision.tokenId);
    }, delay);
  }, [onThinkingStart, onThinkingEnd]);

  const cancelAIMove = useCallback(() => {
    abortRef.current = true;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    onThinkingEnd?.();
  }, [onThinkingEnd]);

  const cleanup = useCallback(() => {
    cancelAIMove();
  }, [cancelAIMove]);

  return {
    scheduleAIMove,
    cancelAIMove,
    cleanup,
  };
}
