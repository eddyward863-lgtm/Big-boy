import { useState, useEffect, useCallback, useRef } from 'react';
import type { TimerState } from '../types';
import { AudioManager } from '../audio/AudioManager';
import { HapticsManager } from '../haptics/HapticsManager';

interface UseGameTimerOptions {
  duration: number;
  warningThreshold?: number;
  onComplete?: () => void;
  onWarning?: () => void;
  autoStart?: boolean;
  playWarningSound?: boolean;
}

export function useGameTimer(options: UseGameTimerOptions) {
  const {
    duration,
    warningThreshold = 10,
    onComplete,
    onWarning,
    autoStart = false,
    playWarningSound = true,
  } = options;

  const [state, setState] = useState<TimerState>({
    remaining: duration,
    total: duration,
    isRunning: autoStart,
    isPaused: false,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSecondRef = useRef<number>(duration);
  const warningTriggeredRef = useRef<boolean>(false);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    clearTimer();
    warningTriggeredRef.current = false;
    
    setState(prev => ({
      ...prev,
      isRunning: true,
      isPaused: false,
    }));

    intervalRef.current = setInterval(() => {
      setState(prev => {
        const newRemaining = Math.max(0, prev.remaining - 0.1);
        const currentSecond = Math.ceil(newRemaining);
        
        if (currentSecond !== lastSecondRef.current && currentSecond > 0) {
          lastSecondRef.current = currentSecond;
          
          if (currentSecond <= warningThreshold) {
            if (playWarningSound) {
              AudioManager.playSound('countdown');
            }
            HapticsManager.trigger('light');
            
            if (!warningTriggeredRef.current) {
              warningTriggeredRef.current = true;
              onWarning?.();
            }
          }
        }

        if (newRemaining <= 0) {
          clearTimer();
          AudioManager.playSound('timeWarning');
          HapticsManager.trigger('error');
          onComplete?.();
          return {
            ...prev,
            remaining: 0,
            isRunning: false,
          };
        }

        return {
          ...prev,
          remaining: newRemaining,
        };
      });
    }, 100);
  }, [clearTimer, onComplete, onWarning, playWarningSound, warningThreshold]);

  const pause = useCallback(() => {
    clearTimer();
    setState(prev => ({
      ...prev,
      isRunning: false,
      isPaused: true,
    }));
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (!state.isPaused) return;

    setState(prev => ({
      ...prev,
      isRunning: true,
      isPaused: false,
    }));

    intervalRef.current = setInterval(() => {
      setState(prev => {
        const newRemaining = Math.max(0, prev.remaining - 0.1);
        
        if (newRemaining <= 0) {
          clearTimer();
          onComplete?.();
          return {
            ...prev,
            remaining: 0,
            isRunning: false,
          };
        }

        return {
          ...prev,
          remaining: newRemaining,
        };
      });
    }, 100);
  }, [clearTimer, onComplete, state.isPaused]);

  const reset = useCallback((newDuration?: number) => {
    clearTimer();
    const dur = newDuration ?? duration;
    lastSecondRef.current = dur;
    warningTriggeredRef.current = false;
    
    setState({
      remaining: dur,
      total: dur,
      isRunning: false,
      isPaused: false,
    });
  }, [clearTimer, duration]);

  const addTime = useCallback((seconds: number) => {
    setState(prev => ({
      ...prev,
      remaining: prev.remaining + seconds,
      total: prev.total + seconds,
    }));
  }, []);

  useEffect(() => {
    if (autoStart) {
      start();
    }
    return clearTimer;
  }, [autoStart, start, clearTimer]);

  const progress = state.remaining / state.total;
  const isWarning = state.remaining <= warningThreshold && state.remaining > 0;
  const formattedTime = formatTime(state.remaining);

  return {
    ...state,
    progress,
    isWarning,
    formattedTime,
    start,
    pause,
    resume,
    reset,
    addTime,
  };
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.ceil(seconds % 60);
  
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  return `${secs}`;
}
