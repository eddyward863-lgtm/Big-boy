import { HOUSE_EDGE, MAX_CRASH_POINT, MIN_CRASH_POINT } from '../constants';
import type { CrashResult } from '../types';

export function generateSecureCrashPoint(): CrashResult {
  const array = new Uint32Array(4);
  crypto.getRandomValues(array);
  const seed = Array.from(array).map(n => n.toString(16).padStart(8, '0')).join('');
  const randomValue = array[0] / 0x100000000;
  
  const crashPoint = (1 - HOUSE_EDGE) / (1 - randomValue);
  
  return {
    crashPoint: Math.max(MIN_CRASH_POINT, Math.min(crashPoint, MAX_CRASH_POINT)),
    seed
  };
}

export function verifyCrashPoint(seed: string): number {
  const parts = seed.match(/.{8}/g);
  if (!parts || parts.length !== 4) {
    throw new Error('Invalid seed format');
  }
  
  const firstValue = parseInt(parts[0], 16) / 0x100000000;
  const crashPoint = (1 - HOUSE_EDGE) / (1 - firstValue);
  
  return Math.max(MIN_CRASH_POINT, Math.min(crashPoint, MAX_CRASH_POINT));
}

export function calculateCrashProbability(targetMultiplier: number): number {
  if (targetMultiplier <= 1) return 1;
  return (1 - HOUSE_EDGE) / targetMultiplier;
}

export function calculateExpectedValue(targetMultiplier: number, stake: number): number {
  const probability = calculateCrashProbability(targetMultiplier);
  const winAmount = stake * targetMultiplier;
  const loseAmount = stake;
  
  return (probability * winAmount) - ((1 - probability) * loseAmount);
}
