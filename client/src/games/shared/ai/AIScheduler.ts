import type { Difficulty, AIMove } from '../types';
import { AI_THINKING_TIME } from '../types';

type AICallback<T> = () => T | Promise<T>;

interface ScheduledMove<T> {
  promise: Promise<AIMove<T>>;
  cancel: () => void;
}

class AISchedulerClass {
  private currentTask: AbortController | null = null;

  private getThinkingTime(difficulty: Difficulty): number {
    const { min, max } = AI_THINKING_TIME[difficulty];
    return Math.random() * (max - min) + min;
  }

  schedule<T>(
    computeMove: AICallback<T>,
    difficulty: Difficulty = 'medium',
    onThinkingStart?: () => void,
    onThinkingEnd?: () => void
  ): ScheduledMove<T> {
    if (this.currentTask) {
      this.currentTask.abort();
    }

    const controller = new AbortController();
    this.currentTask = controller;

    const thinkingTime = this.getThinkingTime(difficulty);
    const startTime = performance.now();

    onThinkingStart?.();

    const promise = new Promise<AIMove<T>>(async (resolve, reject) => {
      try {
        const movePromise = Promise.resolve(computeMove());
        
        const [move] = await Promise.all([
          movePromise,
          new Promise<void>((res) => {
            const timeoutId = setTimeout(res, thinkingTime);
            controller.signal.addEventListener('abort', () => {
              clearTimeout(timeoutId);
              reject(new Error('AI move cancelled'));
            });
          }),
        ]);

        if (controller.signal.aborted) {
          reject(new Error('AI move cancelled'));
          return;
        }

        const actualThinkingTime = performance.now() - startTime;
        
        onThinkingEnd?.();

        resolve({
          move,
          confidence: this.calculateConfidence(difficulty),
          thinkingTime: actualThinkingTime,
        });
      } catch (error) {
        onThinkingEnd?.();
        reject(error);
      }
    });

    return {
      promise,
      cancel: () => controller.abort(),
    };
  }

  private calculateConfidence(difficulty: Difficulty): number {
    switch (difficulty) {
      case 'easy':
        return 0.3 + Math.random() * 0.3;
      case 'medium':
        return 0.5 + Math.random() * 0.3;
      case 'hard':
        return 0.75 + Math.random() * 0.2;
      default:
        return 0.5;
    }
  }

  scheduleWithProgress<T>(
    computeMove: AICallback<T>,
    difficulty: Difficulty,
    onProgress: (progress: number) => void,
    onThinkingStart?: () => void,
    onThinkingEnd?: () => void
  ): ScheduledMove<T> {
    if (this.currentTask) {
      this.currentTask.abort();
    }

    const controller = new AbortController();
    this.currentTask = controller;

    const thinkingTime = this.getThinkingTime(difficulty);
    const startTime = performance.now();

    onThinkingStart?.();

    const promise = new Promise<AIMove<T>>(async (resolve, reject) => {
      const progressInterval = setInterval(() => {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / thinkingTime, 0.95);
        onProgress(progress);
      }, 50);

      controller.signal.addEventListener('abort', () => {
        clearInterval(progressInterval);
        reject(new Error('AI move cancelled'));
      });

      try {
        const movePromise = Promise.resolve(computeMove());

        const [move] = await Promise.all([
          movePromise,
          new Promise<void>((res) => {
            const timeoutId = setTimeout(res, thinkingTime);
            controller.signal.addEventListener('abort', () => {
              clearTimeout(timeoutId);
            });
          }),
        ]);

        clearInterval(progressInterval);
        onProgress(1);

        if (controller.signal.aborted) {
          reject(new Error('AI move cancelled'));
          return;
        }

        const actualThinkingTime = performance.now() - startTime;
        
        onThinkingEnd?.();

        resolve({
          move,
          confidence: this.calculateConfidence(difficulty),
          thinkingTime: actualThinkingTime,
        });
      } catch (error) {
        clearInterval(progressInterval);
        onThinkingEnd?.();
        reject(error);
      }
    });

    return {
      promise,
      cancel: () => controller.abort(),
    };
  }

  cancelCurrent(): void {
    if (this.currentTask) {
      this.currentTask.abort();
      this.currentTask = null;
    }
  }
}

export const AIScheduler = new AISchedulerClass();
