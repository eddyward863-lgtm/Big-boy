type HapticPattern = 
  | 'light'
  | 'medium' 
  | 'heavy'
  | 'success'
  | 'warning'
  | 'error'
  | 'selection'
  | 'impact'
  | 'dice'
  | 'move'
  | 'capture'
  | 'win'
  | 'lose';

interface HapticsConfig {
  enabled: boolean;
  intensity: number;
}

class HapticsManagerClass {
  private config: HapticsConfig = {
    enabled: true,
    intensity: 1.0,
  };

  private isSupported(): boolean {
    return 'vibrate' in navigator;
  }

  setConfig(config: Partial<HapticsConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): HapticsConfig {
    return { ...this.config };
  }

  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  setIntensity(intensity: number): void {
    this.config.intensity = Math.max(0, Math.min(1, intensity));
  }

  private vibrate(pattern: number | number[]): void {
    if (!this.config.enabled || !this.isSupported()) return;

    try {
      if (typeof pattern === 'number') {
        navigator.vibrate(Math.round(pattern * this.config.intensity));
      } else {
        const scaledPattern = pattern.map((v, i) => 
          i % 2 === 0 ? Math.round(v * this.config.intensity) : v
        );
        navigator.vibrate(scaledPattern);
      }
    } catch (e) {
      console.warn('Haptic feedback failed:', e);
    }
  }

  trigger(pattern: HapticPattern): void {
    if (!this.config.enabled) return;

    switch (pattern) {
      case 'light':
        this.vibrate(10);
        break;
      case 'medium':
        this.vibrate(25);
        break;
      case 'heavy':
        this.vibrate(50);
        break;
      case 'success':
        this.vibrate([30, 50, 30]);
        break;
      case 'warning':
        this.vibrate([50, 30, 50]);
        break;
      case 'error':
        this.vibrate([100, 30, 100]);
        break;
      case 'selection':
        this.vibrate(5);
        break;
      case 'impact':
        this.vibrate(40);
        break;
      case 'dice':
        this.vibrate([20, 30, 20, 30, 40, 30, 60]);
        break;
      case 'move':
        this.vibrate(15);
        break;
      case 'capture':
        this.vibrate([40, 20, 60]);
        break;
      case 'win':
        this.vibrate([50, 50, 50, 50, 100, 50, 150]);
        break;
      case 'lose':
        this.vibrate([150, 50, 150]);
        break;
      default:
        this.vibrate(20);
    }
  }

  stop(): void {
    if (this.isSupported()) {
      navigator.vibrate(0);
    }
  }
}

export const HapticsManager = new HapticsManagerClass();
export type { HapticPattern };
