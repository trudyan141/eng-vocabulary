'use client';

import { useCallback, useContext, useEffect, useState } from 'react';
import type { TTSSettings, Voice } from '@/types';
import { SettingsContext } from '@/components/SettingsProvider';
import { watchDeviceVoices } from '@/lib/browser-voice-events';

// Normal learning screens read preferences without downloading voice catalogues.
export function useSettings(options: { voices?: boolean } = {}) {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings requires SettingsProvider');
  const { settings, loading, updateSettings } = context;
  const [voices, setVoices] = useState<Voice[]>([]);
  const [loadingVoices, setLoadingVoices] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const { provider, elevenLabsApiKey, murfApiKey } = settings.tts;
  useEffect(() => {
    if (!options.voices || loading) return;
    let active = true;
    const load = async () => {
      setLoadingVoices(true);
      try {
        const { getVoices } = await import('@/services/tts');
        const result = await getVoices(provider, { provider, elevenLabsApiKey, murfApiKey });
        if (active) setVoices(result);
      } catch {
        if (active) setVoices([]);
      } finally {
        if (active) setLoadingVoices(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [options.voices, loading, provider, elevenLabsApiKey, murfApiKey, refresh]);
  useEffect(() => {
    if (!options.voices || loading || provider !== 'browser') return;
    return watchDeviceVoices(window.speechSynthesis, document, () => setRefresh(value => value + 1));
  }, [options.voices, loading, provider]);
  const updateTTSSettings = useCallback((patch: Partial<TTSSettings>) =>
    updateSettings({ tts: patch }), [updateSettings]);
  return { settings, loading, updateSettings, updateTTSSettings, voices, loadingVoices,
    refreshVoices: () => setRefresh(value => value + 1) };
}
