export type GameState =
  | 'lobby'
  | 'matchmaking'
  | 'vs_screen'
  | 'player_turn'
  | 'ai_turn'
  | 'animating'
  | 'game_over'
  | 'paused';

export interface StateTransition {
  from: GameState;
  to: GameState;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface TimerConfig {
  duration: number;
  onTick?: (remaining: number) => void;
  onExpire?: () => void;
}

export type StateChangeCallback = (
  newState: GameState,
  previousState: GameState,
  metadata?: Record<string, unknown>
) => void;

export interface GameStateMachineConfig {
  initialState?: GameState;
  onStateChange?: StateChangeCallback;
  onPause?: () => void;
  onResume?: () => void;
  onGameOver?: (winner: 'player' | 'ai' | 'draw') => void;
  maxHistorySize?: number;
}

const VALID_TRANSITIONS: Record<GameState, GameState[]> = {
  lobby: ['matchmaking', 'vs_screen', 'player_turn', 'practice' as GameState].filter(
    (s): s is GameState => true
  ),
  matchmaking: ['vs_screen', 'lobby'],
  vs_screen: ['player_turn', 'ai_turn'],
  player_turn: ['animating', 'ai_turn', 'game_over', 'paused'],
  ai_turn: ['animating', 'player_turn', 'game_over', 'paused'],
  animating: ['player_turn', 'ai_turn', 'game_over', 'paused'],
  game_over: ['lobby', 'vs_screen'],
  paused: ['player_turn', 'ai_turn', 'animating', 'lobby'],
};

export class GameStateMachine {
  private currentState: GameState;
  private stateBeforePause: GameState | null = null;
  private history: StateTransition[] = [];
  private maxHistorySize: number;
  private callbacks: Set<StateChangeCallback> = new Set();
  private pauseCallback?: () => void;
  private resumeCallback?: () => void;
  private gameOverCallback?: (winner: 'player' | 'ai' | 'draw') => void;
  
  private timer: ReturnType<typeof setInterval> | null = null;
  private timerRemaining: number = 0;
  private timerConfig: TimerConfig | null = null;
  private isPaused: boolean = false;

  constructor(config: GameStateMachineConfig = {}) {
    this.currentState = config.initialState ?? 'lobby';
    this.maxHistorySize = config.maxHistorySize ?? 100;
    
    if (config.onStateChange) {
      this.callbacks.add(config.onStateChange);
    }
    
    this.pauseCallback = config.onPause;
    this.resumeCallback = config.onResume;
    this.gameOverCallback = config.onGameOver;
  }

  getState(): GameState {
    return this.currentState;
  }

  getHistory(): StateTransition[] {
    return [...this.history];
  }

  getLastTransition(): StateTransition | null {
    return this.history.length > 0 ? this.history[this.history.length - 1] : null;
  }

  isPausedState(): boolean {
    return this.isPaused;
  }

  canTransition(targetState: GameState): boolean {
    if (this.isPaused && targetState !== 'lobby') {
      return targetState === this.stateBeforePause;
    }

    const validTargets = VALID_TRANSITIONS[this.currentState];
    return validTargets?.includes(targetState) ?? false;
  }

  getValidTransitions(): GameState[] {
    if (this.isPaused) {
      return this.stateBeforePause ? [this.stateBeforePause, 'lobby'] : ['lobby'];
    }
    return VALID_TRANSITIONS[this.currentState] ?? [];
  }

  transition(
    targetState: GameState,
    metadata?: Record<string, unknown>
  ): boolean {
    if (!this.canTransition(targetState)) {
      console.warn(
        `Invalid transition from "${this.currentState}" to "${targetState}". Valid transitions: ${this.getValidTransitions().join(', ')}`
      );
      return false;
    }

    const previousState = this.currentState;
    
    const transition: StateTransition = {
      from: previousState,
      to: targetState,
      timestamp: Date.now(),
      metadata,
    };
    
    this.history.push(transition);
    
    if (this.history.length > this.maxHistorySize) {
      this.history = this.history.slice(-this.maxHistorySize);
    }

    this.currentState = targetState;

    if (this.isPaused && targetState !== 'paused') {
      this.isPaused = false;
      this.stateBeforePause = null;
    }

    this.notifyCallbacks(targetState, previousState, metadata);

    if (targetState === 'game_over' && this.gameOverCallback) {
      const winner = (metadata?.winner as 'player' | 'ai' | 'draw') ?? 'draw';
      this.gameOverCallback(winner);
    }

    return true;
  }

  pause(): boolean {
    if (this.isPaused || this.currentState === 'lobby' || this.currentState === 'game_over') {
      return false;
    }

    this.stateBeforePause = this.currentState;
    this.isPaused = true;

    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    const previousState = this.currentState;
    this.currentState = 'paused';
    
    const transition: StateTransition = {
      from: previousState,
      to: 'paused',
      timestamp: Date.now(),
      metadata: { stateBeforePause: this.stateBeforePause },
    };
    this.history.push(transition);

    this.pauseCallback?.();
    this.notifyCallbacks('paused', previousState, { stateBeforePause: this.stateBeforePause });

    return true;
  }

  resume(): boolean {
    if (!this.isPaused || !this.stateBeforePause) {
      return false;
    }

    const targetState = this.stateBeforePause;
    this.isPaused = false;
    this.stateBeforePause = null;

    const previousState = this.currentState;
    this.currentState = targetState;

    const transition: StateTransition = {
      from: previousState,
      to: targetState,
      timestamp: Date.now(),
      metadata: { resumedFrom: 'paused' },
    };
    this.history.push(transition);

    if (this.timerConfig && this.timerRemaining > 0) {
      this.startInternalTimer();
    }

    this.resumeCallback?.();
    this.notifyCallbacks(targetState, previousState, { resumedFrom: 'paused' });

    return true;
  }

  undo(): boolean {
    if (this.history.length < 2) {
      return false;
    }

    const lastTransition = this.history[this.history.length - 1];
    
    if (lastTransition.to === 'game_over') {
      return false;
    }

    this.history.pop();

    const previousTransition = this.history[this.history.length - 1];
    const targetState = previousTransition?.to ?? 'lobby';

    const currentState = this.currentState;
    this.currentState = targetState;

    this.notifyCallbacks(targetState, currentState, { undone: true });

    return true;
  }

  reset(initialState: GameState = 'lobby'): void {
    this.stopTimer();
    this.history = [];
    this.stateBeforePause = null;
    this.isPaused = false;
    
    const previousState = this.currentState;
    this.currentState = initialState;
    
    this.notifyCallbacks(initialState, previousState, { reset: true });
  }

  startTimer(config: TimerConfig): void {
    this.stopTimer();
    
    this.timerConfig = config;
    this.timerRemaining = config.duration;
    
    this.startInternalTimer();
  }

  private startInternalTimer(): void {
    if (!this.timerConfig) return;

    this.timer = setInterval(() => {
      if (this.isPaused) return;

      this.timerRemaining -= 1000;
      this.timerConfig?.onTick?.(this.timerRemaining);

      if (this.timerRemaining <= 0) {
        this.stopTimer();
        this.timerConfig?.onExpire?.();
      }
    }, 1000);
  }

  stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.timerRemaining = 0;
    this.timerConfig = null;
  }

  getTimerRemaining(): number {
    return this.timerRemaining;
  }

  isTimerRunning(): boolean {
    return this.timer !== null && !this.isPaused;
  }

  onStateChange(callback: StateChangeCallback): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private notifyCallbacks(
    newState: GameState,
    previousState: GameState,
    metadata?: Record<string, unknown>
  ): void {
    this.callbacks.forEach((callback) => {
      try {
        callback(newState, previousState, metadata);
      } catch (error) {
        console.error('State change callback error:', error);
      }
    });
  }

  getTransitionCount(): number {
    return this.history.length;
  }

  getTimeInCurrentState(): number {
    const lastTransition = this.getLastTransition();
    if (!lastTransition) return 0;
    return Date.now() - lastTransition.timestamp;
  }

  serialize(): string {
    return JSON.stringify({
      currentState: this.currentState,
      history: this.history,
      isPaused: this.isPaused,
      stateBeforePause: this.stateBeforePause,
      timerRemaining: this.timerRemaining,
    });
  }

  static deserialize(
    data: string,
    config?: GameStateMachineConfig
  ): GameStateMachine {
    const parsed = JSON.parse(data);
    const machine = new GameStateMachine({
      ...config,
      initialState: parsed.currentState,
    });
    
    machine.history = parsed.history;
    machine.isPaused = parsed.isPaused;
    machine.stateBeforePause = parsed.stateBeforePause;
    machine.timerRemaining = parsed.timerRemaining;
    
    return machine;
  }

  destroy(): void {
    this.stopTimer();
    this.callbacks.clear();
    this.history = [];
  }
}

export function createGameStateMachine(
  config?: GameStateMachineConfig
): GameStateMachine {
  return new GameStateMachine(config);
}
