import { useCallback, useEffect, useRef } from 'react';
import { AudioManager } from '@/games/shared';
import type { LudoSoundType } from '../types';

const LUDO_SOUND_MAP: Record<LudoSoundType, Parameters<typeof AudioManager.playSound>[0]> = {
  dice: 'dice',
  move: 'move',
  capture: 'capture',
  home: 'win',
  victory: 'win',
  defeat: 'lose',
  turnStart: 'success',
  invalid: 'error',
};

export function useLudoAudio() {
  const isMutedRef = useRef(false);

  const setMuted = useCallback((muted: boolean) => {
    isMutedRef.current = muted;
    AudioManager.setSoundEnabled(!muted);
  }, []);

  const playSound = useCallback((type: LudoSoundType) => {
    if (isMutedRef.current) return;
    
    const mappedSound = LUDO_SOUND_MAP[type];
    if (mappedSound) {
      AudioManager.playSound(mappedSound);
    }
  }, []);

  const initAudio = useCallback(() => {
    AudioManager.setSoundEnabled(!isMutedRef.current);
  }, []);

  useEffect(() => {
    return () => {
      isMutedRef.current = false;
    };
  }, []);

  return {
    playSound,
    setMuted,
    initAudio,
    isMuted: isMutedRef.current,
  };
}
