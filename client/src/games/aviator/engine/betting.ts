export function calculatePotentialWinnings(stake: number, multiplier: number): number {
  return Math.round(stake * multiplier);
}

export function validateBetAmount(amount: number, minBet: number = 10, maxBet: number = 100000): {
  isValid: boolean;
  error?: string;
} {
  if (isNaN(amount) || amount <= 0) {
    return { isValid: false, error: 'Bet amount must be greater than 0' };
  }
  if (amount < minBet) {
    return { isValid: false, error: `Minimum bet is ${minBet}` };
  }
  if (amount > maxBet) {
    return { isValid: false, error: `Maximum bet is ${maxBet}` };
  }
  return { isValid: true };
}

export function validateAutoCashoutTarget(target: string): {
  isValid: boolean;
  value: number;
  error?: string;
} {
  const value = parseFloat(target);
  
  if (isNaN(value)) {
    return { isValid: false, value: 0, error: 'Invalid multiplier value' };
  }
  if (value < 1.01) {
    return { isValid: false, value, error: 'Minimum auto cashout is 1.01x' };
  }
  if (value > 100) {
    return { isValid: false, value, error: 'Maximum auto cashout is 100x' };
  }
  return { isValid: true, value };
}

export function shouldAutoCashout(
  currentMultiplier: number,
  targetMultiplier: number,
  enabled: boolean
): boolean {
  if (!enabled) return false;
  return currentMultiplier >= targetMultiplier;
}

export function isNearAutoCashout(
  currentMultiplier: number,
  targetMultiplier: number,
  enabled: boolean,
  threshold: number = 0.85
): boolean {
  if (!enabled) return false;
  return currentMultiplier >= targetMultiplier * threshold && currentMultiplier < targetMultiplier;
}

export function calculateMultiplierGrowth(
  elapsedTime: number,
  growthRate: number = 0.06
): number {
  return 1.0 + Math.pow(elapsedTime / 1000, 1.5) * growthRate;
}
