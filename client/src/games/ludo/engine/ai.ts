/**
 * PROFESSIONAL LUDO GAME - AI ENGINE
 * Nigerian Gaming Platform - Premium Ludo Implementation
 * 
 * This file contains the AI decision-making logic with multiple difficulty levels:
 * - Easy: Random moves with basic awareness
 * - Medium: Strategic play with capture focus
 * - Hard: Advanced tactics with defensive and offensive balance
 * - Expert: Optimal play with lookahead analysis
 */

import type { 
  Token, 
  DiceResult, 
  Position, 
  Move, 
  MoveEvaluation,
  MoveEvaluationFactors,
  AIDifficulty,
  AIContext,
  PlayerType,
  PlayerColor
} from '../types';
import { 
  AI_CONFIG, 
  ANIMATION_TIMINGS, 
  TOTAL_PATH_LENGTH, 
  HOME_STRETCH_LENGTH,
  SAFE_ZONES,
  GAME_RULES
} from '../constants';
import { 
  getPathForColor, 
  getTokenVisualPosition, 
  getColorForPlayer,
  isSafeZonePosition,
  getStepsToFinish,
  isInHomeStretch
} from './paths';
import { 
  getAllPossibleMoves, 
  checkCaptureOpportunity, 
  isSafeZone,
  getActiveTokens,
  getHomeTokens,
  getFinishedTokens
} from './rules';
import { secureRandom } from '@/games/shared';

export interface AIDecision {
  tokenId: number;
  move: Move;
  priority: string;
  reasoning: string;
  score: number;
  evaluations: MoveEvaluation[];
}

const createEmptyFactors = (): MoveEvaluationFactors => ({
  captureValue: 0,
  progressValue: 0,
  safetyValue: 0,
  blockingValue: 0,
  finishValue: 0,
  enterPlayValue: 0,
  riskValue: 0,
  strategicValue: 0,
  defensiveValue: 0,
  offensiveValue: 0,
  positionValue: 0,
  endgameValue: 0,
});

export const evaluateMove = (
  move: Move,
  token: Token,
  allTokens: Token[],
  difficulty: AIDifficulty
): MoveEvaluation => {
  const config = AI_CONFIG[difficulty];
  const weights = config.weights;
  const factors = createEmptyFactors();
  
  if (move.isCapture) {
    factors.captureValue = 100;
  }
  
  if (move.isFinish) {
    factors.finishValue = 200;
  } else {
    const stepsToFinish = getStepsToFinish(token);
    factors.progressValue = (TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH - stepsToFinish) / 
                            (TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH) * 50;
  }
  
  if (move.isSafeZone) {
    factors.safetyValue = 30;
  }
  
  if (move.isEnterPlay) {
    factors.enterPlayValue = 40;
    
    if (token.isHome) {
      const tokensAtHome = allTokens.filter(t => 
        t.player === token.player && t.isHome
      ).length;
      factors.enterPlayValue += tokensAtHome * 5;
    }
  }
  
  if (move.isEnterHomeStretch) {
    factors.safetyValue += 40;
  }
  
  if (!move.isSafeZone && !isInHomeStretch(move.to)) {
    const enemyTokens = allTokens.filter(t => 
      t.player !== token.player && 
      !t.isHome && 
      !t.isFinished &&
      !isInHomeStretch(t.position)
    );
    
    for (const enemy of enemyTokens) {
      const myPath = getPathForColor(token.color);
      const enemyPath = getPathForColor(enemy.color);
      
      if (move.to < myPath.length) {
        const myPos = myPath[move.to];
        
        for (let dice = 1; dice <= 6; dice++) {
          const enemyNewPos = enemy.position + dice;
          if (enemyNewPos < enemyPath.length && enemyNewPos < TOTAL_PATH_LENGTH) {
            const enemyTargetPos = enemyPath[enemyNewPos];
            if (myPos.x === enemyTargetPos.x && myPos.y === enemyTargetPos.y) {
              factors.riskValue -= 15 * (7 - dice) / 6;
            }
          }
        }
      }
    }
  }
  
  const myActiveTokens = allTokens.filter(t => 
    t.player === token.player && !t.isHome && !t.isFinished
  );
  const finishedTokens = allTokens.filter(t => 
    t.player === token.player && t.isFinished
  );
  
  if (finishedTokens.length >= 2) {
    factors.endgameValue = 30;
    if (move.isFinish) {
      factors.endgameValue += 50;
    }
  }
  
  const enemyTokens = allTokens.filter(t => 
    t.player !== token.player && !t.isHome && !t.isFinished
  );
  
  if (move.to < TOTAL_PATH_LENGTH) {
    const myPath = getPathForColor(token.color);
    const myPos = myPath[move.to];
    
    for (const enemy of enemyTokens) {
      const stepsAhead = getDistanceAhead(token, enemy, move.to);
      if (stepsAhead > 0 && stepsAhead <= 6) {
        factors.blockingValue += 10;
      }
    }
  }
  
  factors.positionValue = calculatePositionValue(move.to, token);
  
  factors.offensiveValue = factors.captureValue * 0.5 + factors.blockingValue * 0.3;
  factors.defensiveValue = factors.safetyValue * 0.5 + Math.abs(factors.riskValue) * 0.3;
  
  const totalScore = 
    factors.captureValue * weights.capture +
    factors.progressValue * weights.progress +
    factors.safetyValue * weights.safety +
    factors.blockingValue * weights.blocking +
    factors.finishValue * weights.finish +
    factors.enterPlayValue * weights.enterPlay +
    factors.riskValue * weights.risk +
    factors.strategicValue * weights.strategic +
    factors.defensiveValue * weights.defensive +
    factors.offensiveValue * weights.offensive +
    factors.positionValue * weights.position +
    factors.endgameValue * weights.endgame;
  
  const randomness = config.randomnessFactor;
  const adjustedScore = totalScore * (1 + (secureRandom() - 0.5) * randomness * 2);
  
  return {
    move,
    score: adjustedScore,
    factors,
    reasoning: generateReasoning(move, factors),
  };
};

const getDistanceAhead = (
  myToken: Token, 
  enemyToken: Token, 
  myNewPosition: number
): number => {
  const myPath = getPathForColor(myToken.color);
  const enemyPath = getPathForColor(enemyToken.color);
  
  if (myNewPosition >= myPath.length || enemyToken.position >= enemyPath.length) {
    return -1;
  }
  
  const myPos = myPath[myNewPosition];
  const enemyPos = enemyPath[enemyToken.position];
  
  for (let i = 1; i <= 6; i++) {
    const enemyFuturePos = enemyToken.position + i;
    if (enemyFuturePos < TOTAL_PATH_LENGTH && enemyFuturePos < enemyPath.length) {
      const futurePos = enemyPath[enemyFuturePos];
      if (myPos.x === futurePos.x && myPos.y === futurePos.y) {
        return i;
      }
    }
  }
  
  return -1;
};

const calculatePositionValue = (position: number, token: Token): number => {
  if (position < 0) return 0;
  
  if (position >= TOTAL_PATH_LENGTH) {
    return 30 + (position - TOTAL_PATH_LENGTH) * 5;
  }
  
  const progress = position / TOTAL_PATH_LENGTH;
  let value = progress * 20;
  
  if (isSafeZone(position)) {
    value += 10;
  }
  
  return value;
};

const generateReasoning = (move: Move, factors: MoveEvaluationFactors): string => {
  const reasons: string[] = [];
  
  if (move.isFinish) {
    reasons.push('Token reaches home');
  }
  
  if (move.isCapture) {
    reasons.push('Captures opponent');
  }
  
  if (move.isEnterPlay) {
    reasons.push('Brings token into play');
  }
  
  if (move.isSafeZone) {
    reasons.push('Lands on safe zone');
  }
  
  if (move.isEnterHomeStretch) {
    reasons.push('Enters home stretch');
  }
  
  if (factors.riskValue < -10) {
    reasons.push('Warning: Position may be vulnerable');
  }
  
  if (factors.blockingValue > 5) {
    reasons.push('Blocks opponent');
  }
  
  if (reasons.length === 0) {
    reasons.push('Standard move');
  }
  
  return reasons.join('; ');
};

export const selectBestMove = (
  moves: Move[],
  tokens: Token[],
  difficulty: AIDifficulty
): AIDecision | null => {
  if (moves.length === 0) return null;
  
  const evaluations: MoveEvaluation[] = [];
  
  for (const move of moves) {
    const token = tokens.find(t => t.id === move.tokenId);
    if (!token) continue;
    
    const evaluation = evaluateMove(move, token, tokens, difficulty);
    evaluations.push(evaluation);
  }
  
  evaluations.sort((a, b) => b.score - a.score);
  
  const config = AI_CONFIG[difficulty];
  let selectedIndex = 0;
  
  if (config.randomnessFactor > 0 && evaluations.length > 1) {
    const topCount = Math.min(3, evaluations.length);
    const weights = evaluations.slice(0, topCount).map((e, i) => 
      Math.max(0.1, e.score) * Math.pow(0.7, i)
    );
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    
    let roll = secureRandom() * totalWeight;
    for (let i = 0; i < weights.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        selectedIndex = i;
        break;
      }
    }
  }
  
  const selected = evaluations[selectedIndex];
  
  let priority = 'default';
  if (selected.move.isFinish) priority = 'finish';
  else if (selected.move.isCapture) priority = 'capture';
  else if (selected.move.isEnterHomeStretch) priority = 'home_stretch';
  else if (selected.move.isEnterPlay) priority = 'exit_home';
  else if (selected.move.isSafeZone) priority = 'safety';
  else priority = 'advance';
  
  return {
    tokenId: selected.move.tokenId,
    move: selected.move,
    priority,
    reasoning: selected.reasoning || 'AI selected move',
    score: selected.score,
    evaluations: evaluations.slice(0, 5),
  };
};

export const findCaptureOpportunity = (
  aiTokensOnBoard: number[],
  tokens: Token[],
  diceTotal: number,
  aiPlayer: PlayerType
): number | null => {
  const color = getColorForPlayer(aiPlayer);
  const path = getPathForColor(color);
  
  const playerTokens = tokens.filter(t => 
    t.player !== aiPlayer && !t.isHome && !t.isFinished
  );
  
  for (const tokenId of aiTokensOnBoard) {
    const token = tokens.find(t => t.id === tokenId);
    if (!token || token.isHome || token.isFinished) continue;
    
    const newPos = token.position + diceTotal;
    if (newPos >= path.length || newPos >= TOTAL_PATH_LENGTH) continue;
    
    if (isSafeZone(newPos)) continue;
    
    const targetPos = path[newPos];
    
    for (const playerToken of playerTokens) {
      const playerPos = getTokenVisualPosition(playerToken);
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
  let closestId = tokenIds[0];
  let maxPosition = -2;
  
  for (const id of tokenIds) {
    const token = tokens.find(t => t.id === id);
    if (!token) continue;
    
    const position = token.isHome ? -1 : token.position;
    if (position > maxPosition) {
      maxPosition = position;
      closestId = id;
    }
  }
  
  return closestId;
};

export const findFarthestFromFinish = (
  tokenIds: number[],
  tokens: Token[]
): number => {
  let farthestId = tokenIds[0];
  let minPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
  
  for (const id of tokenIds) {
    const token = tokens.find(t => t.id === id);
    if (!token) continue;
    
    const position = token.isHome ? -1 : token.position;
    if (position < minPosition) {
      minPosition = position;
      farthestId = id;
    }
  }
  
  return farthestId;
};

export const findTokenInDanger = (
  tokenIds: number[],
  tokens: Token[],
  aiPlayer: PlayerType
): number | null => {
  const color = getColorForPlayer(aiPlayer);
  const path = getPathForColor(color);
  
  const enemyTokens = tokens.filter(t => 
    t.player !== aiPlayer && !t.isHome && !t.isFinished
  );
  
  for (const tokenId of tokenIds) {
    const token = tokens.find(t => t.id === tokenId);
    if (!token || token.isHome || token.isFinished) continue;
    if (isSafeZone(token.position)) continue;
    if (isInHomeStretch(token.position)) continue;
    
    const tokenPos = path[token.position];
    
    for (const enemy of enemyTokens) {
      const enemyPath = getPathForColor(enemy.color);
      
      for (let dice = 1; dice <= 6; dice++) {
        const enemyNewPos = enemy.position + dice;
        if (enemyNewPos < TOTAL_PATH_LENGTH && enemyNewPos < enemyPath.length) {
          const enemyTargetPos = enemyPath[enemyNewPos];
          if (tokenPos.x === enemyTargetPos.x && tokenPos.y === enemyTargetPos.y) {
            return tokenId;
          }
        }
      }
    }
  }
  
  return null;
};

export const calculateAiDelay = (
  movableTokens: number[],
  tokens: Token[],
  diceResult: DiceResult,
  difficulty: AIDifficulty
): number => {
  const config = AI_CONFIG[difficulty];
  const { min, max } = config.thinkingTime;
  
  let delay = min;
  
  if (movableTokens.length > 1) {
    delay += (max - min) * 0.3;
  }
  
  const aiTokensOnBoard = movableTokens.filter(id => {
    const token = tokens.find(t => t.id === id);
    return token && !token.isHome;
  });
  
  if (aiTokensOnBoard.length > 0) {
    const hasCaptureOpportunity = findCaptureOpportunity(
      aiTokensOnBoard,
      tokens,
      diceResult.total,
      'ai'
    ) !== null;
    
    if (hasCaptureOpportunity) {
      delay += (max - min) * 0.4;
    }
  }
  
  if (diceResult.hasSix) {
    delay += (max - min) * 0.2;
  }
  
  delay += secureRandom() * (max - min) * 0.3;
  
  return Math.min(max, Math.max(min, delay));
};

export const getAIMove = (
  tokens: Token[],
  aiPlayer: PlayerType,
  diceResult: DiceResult,
  diceCount: number,
  difficulty: AIDifficulty
): AIDecision | null => {
  const moves = getAllPossibleMoves(
    tokens,
    aiPlayer,
    diceResult,
    diceCount as 1 | 2 | 3
  );
  
  if (moves.length === 0) return null;
  
  return selectBestMove(moves, tokens, difficulty);
};

export const analyzeGameState = (
  tokens: Token[],
  aiPlayer: PlayerType
): {
  tokensAtHome: number;
  tokensInPlay: number;
  tokensInHomeStretch: number;
  tokensFinished: number;
  captureOpportunities: number;
  tokensInDanger: number;
  progress: number;
} => {
  const aiTokens = tokens.filter(t => t.player === aiPlayer);
  const enemyTokens = tokens.filter(t => t.player !== aiPlayer && !t.isHome && !t.isFinished);
  
  const tokensAtHome = aiTokens.filter(t => t.isHome).length;
  const tokensInPlay = aiTokens.filter(t => !t.isHome && !t.isFinished && !isInHomeStretch(t.position)).length;
  const tokensInHomeStretch = aiTokens.filter(t => isInHomeStretch(t.position)).length;
  const tokensFinished = aiTokens.filter(t => t.isFinished).length;
  
  const maxPosition = TOTAL_PATH_LENGTH + HOME_STRETCH_LENGTH;
  const totalProgress = aiTokens.reduce((sum, t) => {
    if (t.isFinished) return sum + maxPosition;
    if (t.isHome) return sum;
    return sum + t.position;
  }, 0);
  const progress = (totalProgress / (aiTokens.length * maxPosition)) * 100;
  
  let captureOpportunities = 0;
  for (const token of aiTokens.filter(t => !t.isHome && !t.isFinished)) {
    for (let dice = 1; dice <= 6; dice++) {
      if (findCaptureOpportunity([token.id], tokens, dice, aiPlayer)) {
        captureOpportunities++;
        break;
      }
    }
  }
  
  const tokensInDanger = aiTokens.filter(t => 
    !t.isHome && !t.isFinished && findTokenInDanger([t.id], tokens, aiPlayer) !== null
  ).length;
  
  return {
    tokensAtHome,
    tokensInPlay,
    tokensInHomeStretch,
    tokensFinished,
    captureOpportunities,
    tokensInDanger,
    progress,
  };
};

export const getDifficultyLabel = (difficulty: AIDifficulty): string => {
  return AI_CONFIG[difficulty].name;
};

export const getDifficultyDescription = (difficulty: AIDifficulty): string => {
  return AI_CONFIG[difficulty].description;
};
