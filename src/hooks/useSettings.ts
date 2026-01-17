'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppSettings, TTSSettings, Voice, TTSProvider } from '@/types';
import { getSettings, saveSettings } from '@/services/storage';
import { getVoices } from '@/services/tts';

const DEFAULT_SETTINGS: AppSettings = {
  tts: {
    provider: 'edge', // Default to Edge Neural (best quality, free)
    selectedVoice: 'en-US-AvaNeural', // Default to Ava - best natural voice
    speed: 1.0,
  },
  roleplay: {
    autoSubmit: false,
    silenceDuration: 2000,
  },
  theme: 'system',
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingVoices, setLoadingVoices] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const savedSettings = await getSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadVoices = useCallback(async (provider: TTSProvider, ttsSettings: TTSSettings) => {
    setLoadingVoices(true);
    try {
      const providerVoices = await getVoices(provider, ttsSettings);
      setVoices(providerVoices);
    } catch (error) {
      console.error('Failed to load voices:', error);
      setVoices([]);
    } finally {
      setLoadingVoices(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!loading) {
      loadVoices(settings.tts.provider, settings.tts);
    }
    // Only depend on provider string, not the whole tts object to avoid infinite loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, settings.tts.provider]);

  const updateSettings = async (newSettings: Partial<AppSettings>): Promise<void> => {
    try {
      const updated = { ...settings, ...newSettings };
      await saveSettings(updated);
      setSettings(updated);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const updateTTSSettings = async (newTTSSettings: Partial<TTSSettings>): Promise<void> => {
    const updatedTTS = { ...settings.tts, ...newTTSSettings };
    await updateSettings({ tts: updatedTTS });
    
    // Reload voices if provider changed
    if (newTTSSettings.provider && newTTSSettings.provider !== settings.tts.provider) {
      loadVoices(newTTSSettings.provider, updatedTTS);
    }
  };

  return {
    settings,
    voices,
    loading,
    loadingVoices,
    updateSettings,
    updateTTSSettings,
    refreshVoices: () => loadVoices(settings.tts.provider, settings.tts),
  };
}
