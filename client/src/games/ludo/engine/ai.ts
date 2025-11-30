import type { Token, DiceResult, Position } from '../types';
import { ANIMATION_TIMINGS } from '../constants';
import { getTokenPosition, isSafeZone } from './rules';
import { getAIPath } from './paths';

export interface AIDecision {
  tokenId: number;
  priority: 'capture' | 'advance' | 'exit' | 'default';
  reasoning: string;
}

export const findCaptureOpportunity = (
  aiTokensOnBoard: number[],
  tokens: Token[],
  diceTotal: number
): number | null => {
  const playerTokens = tokens.filter(
    (t) => t.player === 'player' && !t.isHome && !t.isFinished
  );
  
  const aiPath = getAIPath();
  
  for (const tokenId of aiTokensOnBoard) {
    const token = tokens.find((t) => t.id === tokenId);
    if (!token) continue;
    
    const newPos = token.position + diceTotal;
    if (newPos >= aiPath.length) continue;
    
    const targetPos = aiPath[newPos];
    
    for (const playerToken of playerTokens) {
      const playerPos = getTokenPosition(playerToken);
      if (
        playerPos.x === targetPos.x &&
        playerPos.y === targetPos.y &&
        !isSafeZone(playerToken.position)
      ) {
        return tokenId;
      }
    }
  }
  
  return null;
};

export const findClosestToFinish = (
  tokenIds: number[],
  tokens: Token[]
): number => {
  return tokenIds.reduce((closest, id) => {
    const token = tokens.find((t) => t.id === id);
    const closestToken = tokens.find((t) => t.id === closest);
    if (!token || !closestToken) return closest;
    return token.position > closestToken.position ? id : closest;
  }, tokenIds[0]);
};

export const selectBestMove = (
  movableTokens: number[],
  tokens: Token[],
  diceResult: DiceResult
): AIDecision => {
  const aiTokensOnBoard = movableTokens.filter((id) => {
    const token = tokens.find((t) => t.id === id);
    return token && !token.isHome;
  });
  
  const aiTokensAtHome = movableTokens.filter((id) => {
    const token = tokens.find((t) => t.id === id);
    return token && token.isHome;
  });
  
  if (aiTokensOnBoard.length > 0) {
    const captureToken = findCaptureOpportunity(aiTokensOnBoard, tokens, diceResult.total);
    
    if (captureToken !== null) {
      return {
        tokenId: captureToken,
        priority: 'capture',
        reasoning: 'Capturing opponent token',
      };
    }
    
    const closestToFinish = findClosestToFinish(aiTokensOnBoard, tokens);
    return {
      tokenId: closestToFinish,
      priority: 'advance',
      reasoning: 'Advancing closest token to finish',
    };
  }
  
  if (aiTokensAtHome.length > 0) {
    return {
      tokenId: aiTokensAtHome[0],
      priority: 'exit',
      reasoning: 'Exiting home base',
    };
  }
  
  return {
    tokenId: movableTokens[0],
    priority: 'default',
    reasoning: 'Default move selection',
  };
};

export const calculateAiDelay = (
  movableTokens: number[],
  tokens: Token[],
  diceResult: DiceResult
): number => {
  const hasMultipleOptions = movableTokens.length > 1;
  
  const aiTokensOnBoard = movableTokens.filter((id) => {
    const token = tokens.find((t) => t.id === id);
    return token && !token.isHome;
  });
  
  const hasCaptureOpportunity = findCaptureOpportunity(
    aiTokensOnBoard,
    tokens,
    diceResult.total
  ) !== null;

  if (hasCaptureOpportunity) {
    return 1500 + Math.random() * 500;
  } else if (hasMultipleOptions) {
    return 1200 + Math.random() * 600;
  }
  
  return ANIMATION_TIMINGS.aiMinDelay + Math.random() * 400;
};
