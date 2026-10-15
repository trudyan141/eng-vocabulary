'use client';

import PageHeader from '@/components/PageHeader';
import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';
import AppearanceSettings from '@/components/settings/AppearanceSettings';
import { useTTS } from '@/hooks/useTTS';
import VoiceProviderSettings from '@/components/settings/VoiceProviderSettings';
import AvailableVoices from '@/components/settings/AvailableVoices';
import SpeakingModeSettings from '@/components/settings/SpeakingModeSettings';
import GeminiSettings from '@/components/settings/GeminiSettings';
import SupadataSettings from '@/components/settings/SupadataSettings';
import StorageSettings from '@/components/settings/StorageSettings';
import AppInstallation from '@/components/settings/AppInstallation';
import AboutSettings from '@/components/settings/AboutSettings';
import ChangelogModal from '@/components/settings/ChangelogModal';

export default function SettingsPage() {
  const { settings, updateTTSSettings, updateSettings, voices, loadingVoices, refreshVoices, loading } = useSettings({ voices: true });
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
    <div>
      <PageHeader title="Settings" description="Góc học của bạn: màu sắc, Pami, âm thanh, giọng đọc và dữ liệu."/>
      <div className="settings-layout"><div className="settings-group">

      <AppearanceSettings />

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

      </div><div className="settings-group">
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

      <StorageSettings />

      <AppInstallation />

      <AboutSettings 
        onShowChangelog={() => setShowChangelog(true)} 
      />

      </div></div>
      {showChangelog && (
        <ChangelogModal onClose={() => setShowChangelog(false)} />
      )}
    </div>
  );
}
