import { useState, useEffect, useCallback } from 'react';
import type { GameSettings, Difficulty } from '../types';
import { DEFAULT_SETTINGS } from '../types';

const STORAGE_KEY = 'eksu_game_settings';

function loadSettings(): GameSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.warn('Failed to load game settings:', e);
  }
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save game settings:', e);
  }
}

export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleSound = useCallback(() => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleMusic = useCallback(() => {
    setSettings(prev => ({ ...prev, musicEnabled: !prev.musicEnabled }));
  }, []);

  const toggleHaptics = useCallback(() => {
    setSettings(prev => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setSettings(prev => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    setSettings(prev => ({ ...prev, difficulty }));
  }, []);

  const toggleHints = useCallback(() => {
    setSettings(prev => ({ ...prev, showHints: !prev.showHints }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    updateSetting,
    toggleSound,
    toggleMusic,
    toggleHaptics,
    setVolume,
    setDifficulty,
    toggleHints,
    resetSettings,
  };
}
