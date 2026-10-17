'use client';

import AccountSettings from '@/components/cloud/AccountSettings';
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
import { stopCurrentAudio } from '@/services/tts';

export default function SettingsPage() {
  const { settings, updateTTSSettings, updateSettings, voices, loadingVoices, refreshVoices, loading } = useSettings({ voices: true });
  const { speak, isLoading, error: voiceError, stop } = useTTS();
  const [elevenLabsKey, setElevenLabsKey] = useState('');
  const [murfKey, setMurfKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [supadataKey, setSupadataKey] = useState('');
  const [showChangelog, setShowChangelog] = useState(false);

  // Initialize API keys from settings only once when loaded
  useEffect(() => {
    if (!loading && elevenLabsKey === '' && murfKey === '' && geminiKey === '' && supadataKey === '') {
      setElevenLabsKey(value => value || settings.tts.elevenLabsApiKey || '');
      setMurfKey(value => value || settings.tts.murfApiKey || '');
      setGeminiKey(value => value || settings.geminiApiKey || '');
      setSupadataKey(value => value || settings.supadataApiKey || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  useEffect(() => { stopCurrentAudio(); }, [settings.tts.provider, settings.tts.selectedVoice, settings.tts.speed]);
  const handleTestVoice = async () => {
    if (isLoading('test')) { stop(); return; }
    await speak('Hello! Let’s practise English together. Clear words, a little confidence, and a new idea every day.', settings.tts, 'test');
  };

  return (
    <div>
      <PageHeader title="Settings" description="Góc học của bạn: màu sắc, Pami, âm thanh, giọng đọc và dữ liệu."/>
      <div className="settings-layout"><div className="settings-group">

      <AccountSettings />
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

      {voiceError && <p role="alert" className="club-error">{voiceError}</p>}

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
        loading={loading}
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
