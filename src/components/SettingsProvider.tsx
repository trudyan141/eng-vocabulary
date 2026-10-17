'use client';

import { createContext, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/constants/settings';
import { getSettings, saveSettings } from '@/services/storage';
import { toast } from 'sonner';
import {kawaiiSound} from './manga/KawaiiSound';

export type SettingsPatch = Omit<Partial<AppSettings>, 'tts' | 'roleplay'> & { tts?: Partial<AppSettings['tts']>; roleplay?: Partial<AppSettings['roleplay']> };

interface SettingsContextValue {
  settings: AppSettings;
  loading: boolean;
  updateSettings: (patch: SettingsPatch) => Promise<void>;
}
export const SettingsContext = createContext<SettingsContextValue | null>(null);

export default function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const current = useRef(DEFAULT_SETTINGS);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    getSettings().then(saved => {
      if (active) { current.current = saved; setSettings(saved); }
    }).catch(() => toast.error('Could not load your preferences. Please reload.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(()=>{const refresh=()=>{void getSettings().then(saved=>{current.current=saved;setSettings(saved)}).catch(()=>{})};window.addEventListener('cloud-remote-change',refresh);return()=>window.removeEventListener('cloud-remote-change',refresh)},[]);
  const updateSettings = useCallback((patch: SettingsPatch) => {
    const write = queue.current.catch(() => {}).then(async () => {
      const previous = await getSettings();
      const updated = { ...previous, ...patch,
        tts: { ...previous.tts, ...patch.tts }, roleplay: { ...previous.roleplay, ...patch.roleplay } };
      await saveSettings(updated);
      current.current = updated;
      setSettings(updated);
    });
    queue.current = write;
    return write;
  }, []);
  useEffect(() => {
    if (loading) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      document.documentElement.dataset.palette = settings.palette || 'sunshine';
      try { localStorage.setItem('coach-palette', settings.palette || 'sunshine'); } catch {}
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', dark);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      try { localStorage.setItem('coach-theme', settings.theme); } catch { /* Still works without storage. */ }
    };
    window.dispatchEvent(new Event('learning-stop-audio'));kawaiiSound.stop();
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [loading, settings.theme, settings.palette]);
  useEffect(()=>{kawaiiSound.setEnabled(settings.soundEffects===true);const stop=()=>{kawaiiSound.stop();window.speechSynthesis?.cancel();window.dispatchEvent(new Event('learning-stop-audio'))};const hidden=()=>{if(document.hidden)stop()};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')stop()};document.addEventListener('visibilitychange',hidden);document.addEventListener('keydown',key);return()=>{document.removeEventListener('visibilitychange',hidden);document.removeEventListener('keydown',key);kawaiiSound.stop()}},[settings.soundEffects]);
  useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const apply=()=>{document.documentElement.dataset.motion=settings.reducedMotion||media.matches?'reduced':'full'};apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply)},[settings.reducedMotion]);
  return <SettingsContext.Provider value={{ settings, loading, updateSettings }}>{children}</SettingsContext.Provider>;
}
