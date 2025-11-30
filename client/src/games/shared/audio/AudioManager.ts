type SoundType = 
  | 'dice' 
  | 'move' 
  | 'capture' 
  | 'win' 
  | 'lose' 
  | 'turnStart' 
  | 'turnEnd'
  | 'click' 
  | 'error' 
  | 'success'
  | 'cardPlay'
  | 'cardDraw'
  | 'cardFlip'
  | 'countdown'
  | 'timeWarning'
  | 'crash'
  | 'cashout'
  | 'spin'
  | 'spinStop'
  | 'correct'
  | 'wrong'
  | 'levelUp'
  | 'bonus';

interface AudioManagerConfig {
  volume: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

class AudioManagerClass {
  private audioContext: AudioContext | null = null;
  private config: AudioManagerConfig = {
    volume: 0.7,
    soundEnabled: true,
    musicEnabled: true,
  };
  private musicGain: GainNode | null = null;
  private soundGain: GainNode | null = null;

  private initContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.musicGain = this.audioContext.createGain();
      this.soundGain = this.audioContext.createGain();
      this.musicGain.connect(this.audioContext.destination);
      this.soundGain.connect(this.audioContext.destination);
      this.updateVolumes();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  private updateVolumes(): void {
    if (this.soundGain) {
      this.soundGain.gain.value = this.config.soundEnabled ? this.config.volume : 0;
    }
    if (this.musicGain) {
      this.musicGain.gain.value = this.config.musicEnabled ? this.config.volume * 0.5 : 0;
    }
  }

  setConfig(config: Partial<AudioManagerConfig>): void {
    this.config = { ...this.config, ...config };
    this.updateVolumes();
  }

  getConfig(): AudioManagerConfig {
    return { ...this.config };
  }

  setSoundEnabled(enabled: boolean): void {
    this.config.soundEnabled = enabled;
    this.updateVolumes();
  }

  setMusicEnabled(enabled: boolean): void {
    this.config.musicEnabled = enabled;
    this.updateVolumes();
  }

  setVolume(volume: number): void {
    this.config.volume = Math.max(0, Math.min(1, volume));
    this.updateVolumes();
  }

  playSound(type: SoundType): void {
    if (!this.config.soundEnabled) return;

    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      switch (type) {
        case 'dice':
          this.playDiceSound(ctx, now);
          break;
        case 'move':
          this.playMoveSound(ctx, now);
          break;
        case 'capture':
          this.playCaptureSound(ctx, now);
          break;
        case 'win':
          this.playWinSound(ctx, now);
          break;
        case 'lose':
          this.playLoseSound(ctx, now);
          break;
        case 'click':
          this.playClickSound(ctx, now);
          break;
        case 'error':
          this.playErrorSound(ctx, now);
          break;
        case 'success':
          this.playSuccessSound(ctx, now);
          break;
        case 'cardPlay':
        case 'cardFlip':
          this.playCardSound(ctx, now);
          break;
        case 'countdown':
          this.playCountdownSound(ctx, now);
          break;
        case 'timeWarning':
          this.playTimeWarningSound(ctx, now);
          break;
        case 'crash':
          this.playCrashSound(ctx, now);
          break;
        case 'cashout':
          this.playCashoutSound(ctx, now);
          break;
        case 'spin':
          this.playSpinSound(ctx, now);
          break;
        case 'correct':
          this.playCorrectSound(ctx, now);
          break;
        case 'wrong':
          this.playWrongSound(ctx, now);
          break;
        case 'bonus':
        case 'levelUp':
          this.playBonusSound(ctx, now);
          break;
        default:
          this.playClickSound(ctx, now);
      }
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }

  private createOscillator(ctx: AudioContext, type: OscillatorType = 'sine'): OscillatorNode {
    const osc = ctx.createOscillator();
    osc.type = type;
    return osc;
  }

  private createGain(ctx: AudioContext, value: number = 0.3): GainNode {
    const gain = ctx.createGain();
    gain.gain.value = value * this.config.volume;
    return gain;
  }

  private playDiceSound(ctx: AudioContext, now: number): void {
    const bufferSize = ctx.sampleRate * 0.4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.5);
      data[i] = (Math.random() * 2 - 1) * envelope * 0.4;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.4);
    
    const gain = this.createGain(ctx, 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    
    noise.connect(filter).connect(gain).connect(this.soundGain!);
    noise.start(now);
    noise.stop(now + 0.4);
  }

  private playMoveSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sine');
    const gain = this.createGain(ctx, 0.2);
    
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  private playCaptureSound(ctx: AudioContext, now: number): void {
    [0, 0.08, 0.16].forEach((delay, i) => {
      const osc = this.createOscillator(ctx, 'sawtooth');
      const gain = this.createGain(ctx, 0.25);
      
      osc.frequency.setValueAtTime([400, 500, 600][i], now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.15);
    });
  }

  private playWinSound(ctx: AudioContext, now: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = this.createOscillator(ctx, 'sine');
      const gain = this.createGain(ctx, 0.3);
      const delay = i * 0.12;
      
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.3 * this.config.volume, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.4);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.4);
    });
  }

  private playLoseSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sawtooth');
    const gain = this.createGain(ctx, 0.25);
    
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  private playClickSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sine');
    const gain = this.createGain(ctx, 0.15);
    
    osc.frequency.setValueAtTime(1000, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  private playErrorSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'square');
    const gain = this.createGain(ctx, 0.2);
    
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.setValueAtTime(150, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private playSuccessSound(ctx: AudioContext, now: number): void {
    [523.25, 659.25].forEach((freq, i) => {
      const osc = this.createOscillator(ctx, 'sine');
      const gain = this.createGain(ctx, 0.25);
      const delay = i * 0.1;
      
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.15);
    });
  }

  private playCardSound(ctx: AudioContext, now: number): void {
    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      const envelope = Math.exp(-progress * 10) * 0.6;
      data[i] = (Math.random() * 2 - 1) * envelope;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    
    const gain = this.createGain(ctx, 0.4);
    
    noise.connect(filter).connect(gain).connect(this.soundGain!);
    noise.start(now);
    noise.stop(now + 0.12);
  }

  private playCountdownSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sine');
    const gain = this.createGain(ctx, 0.2);
    
    osc.frequency.setValueAtTime(880, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private playTimeWarningSound(ctx: AudioContext, now: number): void {
    [0, 0.15].forEach((delay) => {
      const osc = this.createOscillator(ctx, 'square');
      const gain = this.createGain(ctx, 0.3);
      
      osc.frequency.setValueAtTime(800, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.1);
    });
  }

  private playCrashSound(ctx: AudioContext, now: number): void {
    const bufferSize = ctx.sampleRate * 0.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      const envelope = Math.exp(-progress * 3) * (1 - progress);
      data[i] = (Math.random() * 2 - 1) * envelope;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const gain = this.createGain(ctx, 0.6);
    
    noise.connect(gain).connect(this.soundGain!);
    noise.start(now);
    noise.stop(now + 0.8);
  }

  private playCashoutSound(ctx: AudioContext, now: number): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const osc = this.createOscillator(ctx, 'sine');
      const gain = this.createGain(ctx, 0.25);
      const delay = i * 0.08;
      
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.2);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    });
  }

  private playSpinSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sine');
    const gain = this.createGain(ctx, 0.15);
    
    osc.frequency.setValueAtTime(300, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  private playCorrectSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sine');
    const gain = this.createGain(ctx, 0.25);
    
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(783.99, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  private playWrongSound(ctx: AudioContext, now: number): void {
    const osc = this.createOscillator(ctx, 'sawtooth');
    const gain = this.createGain(ctx, 0.2);
    
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.setValueAtTime(150, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    
    osc.connect(gain).connect(this.soundGain!);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playBonusSound(ctx: AudioContext, now: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, i) => {
      const osc = this.createOscillator(ctx, 'sine');
      const gain = this.createGain(ctx, 0.2);
      const delay = i * 0.1;
      
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.3);
      
      osc.connect(gain).connect(this.soundGain!);
      osc.start(now + delay);
      osc.stop(now + delay + 0.3);
    });
  }

  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.musicGain = null;
      this.soundGain = null;
    }
  }
}

export const AudioManager = new AudioManagerClass();
export type { SoundType };
