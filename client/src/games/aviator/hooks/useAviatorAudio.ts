import { useRef, useCallback } from 'react';
import type { AviatorSoundType } from '../types';

export function useAviatorAudio() {
  const audioContext = useRef<AudioContext | null>(null);
  const flyingOsc = useRef<OscillatorNode | null>(null);
  const flyingGain = useRef<GainNode | null>(null);
  const noiseSource = useRef<AudioBufferSourceNode | null>(null);
  const isMuted = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContext.current;
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    isMuted.current = muted;
    if (muted && flyingGain.current) {
      flyingGain.current.gain.setValueAtTime(0, audioContext.current?.currentTime || 0);
    }
  }, []);

  const stopFlyingSound = useCallback(() => {
    if (flyingOsc.current) {
      try {
        flyingOsc.current.stop();
        flyingOsc.current.disconnect();
      } catch (e) {}
      flyingOsc.current = null;
    }
    if (flyingGain.current) {
      flyingGain.current.disconnect();
      flyingGain.current = null;
    }
    if (noiseSource.current) {
      try {
        noiseSource.current.stop();
        noiseSource.current.disconnect();
      } catch (e) {}
      noiseSource.current = null;
    }
  }, []);

  const updateFlyingPitch = useCallback((multiplier: number) => {
    if (flyingOsc.current && audioContext.current) {
      const basePitch = 100;
      const pitchMultiplier = Math.min(multiplier, 10);
      const newPitch = basePitch + (pitchMultiplier - 1) * 30;
      flyingOsc.current.frequency.setValueAtTime(newPitch, audioContext.current.currentTime);
    }
  }, []);

  const playSound = useCallback((type: AviatorSoundType) => {
    if (isMuted.current) return;
    
    try {
      const ctx = initAudio();
      if (!ctx || ctx.state === 'closed') return;
      
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      switch (type) {
        case 'takeoff': {
          const bufferSize = ctx.sampleRate * 0.8;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.3);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.4;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(200, now);
          filter.frequency.exponentialRampToValueAtTime(2000, now + 0.4);
          filter.frequency.exponentialRampToValueAtTime(500, now + 0.8);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.exponentialRampToValueAtTime(0.5, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.8);
          
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(80, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.5);
          oscGain.gain.setValueAtTime(0.1, now);
          oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          osc.connect(oscGain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.5);
          break;
        }
        
        case 'flying': {
          stopFlyingSound();
          
          flyingOsc.current = ctx.createOscillator();
          flyingGain.current = ctx.createGain();
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const noiseData = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseData.length; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * 0.1;
          }
          noiseSource.current = ctx.createBufferSource();
          noiseSource.current.buffer = noiseBuffer;
          noiseSource.current.loop = true;
          
          const noiseGain = ctx.createGain();
          noiseGain.gain.setValueAtTime(0.05, now);
          noiseSource.current.connect(noiseGain).connect(ctx.destination);
          noiseSource.current.start(now);
          
          flyingOsc.current.type = 'sine';
          flyingOsc.current.frequency.setValueAtTime(100, now);
          flyingGain.current.gain.setValueAtTime(0.08, now);
          
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.setValueAtTime(5, now);
          lfoGain.gain.setValueAtTime(5, now);
          lfo.connect(lfoGain).connect(flyingOsc.current.frequency);
          lfo.start(now);
          
          flyingOsc.current.connect(flyingGain.current).connect(ctx.destination);
          flyingOsc.current.start(now);
          break;
        }
        
        case 'crash': {
          stopFlyingSound();
          
          const bufferSize = ctx.sampleRate * 0.6;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const envelope = Math.exp(-progress * 4);
            data[i] = (Math.random() * 2 - 1) * envelope;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(3000, now);
          filter.frequency.exponentialRampToValueAtTime(100, now + 0.6);
          
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.7, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
          
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.6);
          
          [100, 150, 80].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const oscGain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.3, now + 0.4);
            oscGain.gain.setValueAtTime(0.3, now);
            oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            osc.connect(oscGain).connect(ctx.destination);
            osc.start(now + i * 0.05);
            osc.stop(now + 0.4 + i * 0.05);
          });
          break;
        }
        
        case 'cashout': {
          stopFlyingSound();
          
          const notes = [523.25, 659.25, 783.99, 1046.50];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.25, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.2);
          });
          
          const coinNoise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const coinData = coinNoise.getChannelData(0);
          for (let i = 0; i < coinData.length; i++) {
            coinData[i] = (Math.random() * 2 - 1) * 0.2 * Math.exp(-i / coinData.length * 5);
          }
          const coinSource = ctx.createBufferSource();
          coinSource.buffer = coinNoise;
          const coinFilter = ctx.createBiquadFilter();
          coinFilter.type = 'highpass';
          coinFilter.frequency.setValueAtTime(4000, now);
          const coinGain = ctx.createGain();
          coinGain.gain.setValueAtTime(0.3, now);
          coinSource.connect(coinFilter).connect(coinGain).connect(ctx.destination);
          coinSource.start(now + 0.1);
          break;
        }
        
        case 'autoCashout': {
          stopFlyingSound();
          
          [0, 0.1, 0.2].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime([800, 1000, 1200][i], now + delay);
            gain.gain.setValueAtTime(0.2, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.15);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.15);
          });
          break;
        }
        
        case 'countdown': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        }
        
        case 'countdownGo': {
          [0, 0.05, 0.1].forEach((delay, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime([800, 1000, 1200][i], now + delay);
            gain.gain.setValueAtTime(0.25, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.2);
          });
          break;
        }
        
        case 'nearMiss': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(550, now + 0.1);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
        
        case 'bigWin': {
          const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.50, 1318.51];
          melody.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.12);
            gain.gain.setValueAtTime(0.3, now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.12 + 0.2);
            osc.connect(gain).connect(ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + i * 0.12 + 0.2);
          });
          break;
        }
      }
    } catch (e) {}
  }, [initAudio, stopFlyingSound]);

  return { playSound, initAudio, setMuted, stopFlyingSound, updateFlyingPitch };
}
