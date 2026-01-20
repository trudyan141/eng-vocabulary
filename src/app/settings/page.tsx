'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import VoiceProviderSettings from '@/components/settings/VoiceProviderSettings';
import AvailableVoices from '@/components/settings/AvailableVoices';
import SpeakingModeSettings from '@/components/settings/SpeakingModeSettings';
import GeminiSettings from '@/components/settings/GeminiSettings';
import SupadataSettings from '@/components/settings/SupadataSettings';
import DataManagement from '@/components/settings/DataManagement';
import StorageSettings from '@/components/settings/StorageSettings';
import AppInstallation from '@/components/settings/AppInstallation';
import AboutSettings from '@/components/settings/AboutSettings';
import ChangelogModal from '@/components/settings/ChangelogModal';

export default function SettingsPage() {
  const { settings, updateTTSSettings, updateSettings, voices, loadingVoices, refreshVoices, loading } = useSettings();
  const { speak, isLoading } = useTTS();
  const [elevenLabsKey, setElevenLabsKey] = useState('');
  const [murfKey, setMurfKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [supadataKey, setSupadataKey] = useState('');
  const [showChangelog, setShowChangelog] = useState(false);

  // Initialize API keys from settings only once when loaded
  useEffect(() => {
    if (!loading && elevenLabsKey === '' && murfKey === '' && geminiKey === '' && supadataKey === '') {
      setElevenLabsKey(settings.tts.elevenLabsApiKey || '');
      setMurfKey(settings.tts.murfApiKey || '');
      setGeminiKey(settings.geminiApiKey || '');
      setSupadataKey(settings.supadataApiKey || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const handleTestVoice = async () => {
    console.log('[Settings] Testing voice with:', {
      provider: settings.tts.provider,
      selectedVoice: settings.tts.selectedVoice,
      speed: settings.tts.speed,
    });
    await speak('Hello! This is a test of the text-to-speech system.', settings.tts, 'test');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Settings</h1>

      <VoiceProviderSettings
        settings={settings}
        updateTTSSettings={updateTTSSettings}
        refreshVoices={refreshVoices}
        onTestVoice={handleTestVoice}
        isTestingVoice={isLoading('test')}
        elevenLabsKey={elevenLabsKey}
        setElevenLabsKey={setElevenLabsKey}
        murfKey={murfKey}
        setMurfKey={setMurfKey}
      />

      <AvailableVoices
        settings={settings}
        voices={voices}
        loadingVoices={loadingVoices}
        refreshVoices={refreshVoices}
        updateTTSSettings={updateTTSSettings}
      />

      <SpeakingModeSettings
        settings={settings}
        updateSettings={updateSettings}
      />

      <GeminiSettings
        settings={settings}
        updateSettings={updateSettings}
        geminiKey={geminiKey}
        setGeminiKey={setGeminiKey}
      />

      <SupadataSettings
        settings={settings}
        updateSettings={updateSettings}
        supadataKey={supadataKey}
        setSupadataKey={setSupadataKey}
      />

      <DataManagement />

      <StorageSettings />

      <AppInstallation />

      <AboutSettings 
        onShowChangelog={() => setShowChangelog(true)} 
      />

      {showChangelog && (
        <ChangelogModal onClose={() => setShowChangelog(false)} />
      )}
    </div>
  );
}
