'use client';

import { useState, useEffect } from 'react';
import { TTSProvider } from '@/types';
import { useSettings } from '@/hooks/useSettings';
import { useTTS } from '@/hooks/useTTS';
import { clearAudioCache } from '@/services/storage';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from 'sonner';
import { Volume2, Key, Trash2, Check, Sparkles, Save, Smartphone, ExternalLink } from 'lucide-react';
import InstallPWA from '@/components/InstallPWA';

const providers: { id: TTSProvider; name: string; description: string; requiresKey: boolean; keyUrl?: string }[] = [
  { 
    id: 'elevenlabs', 
    name: 'ElevenLabs', 
    description: 'Most natural AI voices (10k chars/month free)',
    requiresKey: true,
    keyUrl: 'https://elevenlabs.io/app/settings/api-keys'
  },
  { 
    id: 'murf', 
    name: 'Murf AI', 
    description: 'High-quality voices (free tier available)',
    requiresKey: true,
    keyUrl: 'https://murf.ai/api'
  },
  { 
    id: 'speechma', 
    name: 'Free TTS', 
    description: 'Free online TTS service (StreamElements)',
    requiresKey: false 
  },
  { 
    id: 'browser', 
    name: 'Browser', 
    description: 'Built-in browser speech synthesis (always available)',
    requiresKey: false 
  },
];

export default function SettingsPage() {
  const { settings, updateTTSSettings, updateSettings, voices, loadingVoices, refreshVoices, loading } = useSettings();
  const { speak, isLoading } = useTTS();
  const [elevenLabsKey, setElevenLabsKey] = useState('');
  const [murfKey, setMurfKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);

  // Initialize API keys from settings only once when loaded
  useEffect(() => {
    if (!loading && elevenLabsKey === '' && murfKey === '' && geminiKey === '') {
      setElevenLabsKey(settings.tts.elevenLabsApiKey || '');
      setMurfKey(settings.tts.murfApiKey || '');
      setGeminiKey(settings.geminiApiKey || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const handleProviderChange = async (provider: TTSProvider) => {
    await updateTTSSettings({ provider });
    toast.success(`Voice provider changed to ${providers.find(p => p.id === provider)?.name}`);
  };

  const handleSaveVoiceApiKey = async () => {
    if (settings.tts.provider === 'elevenlabs') {
      await updateTTSSettings({ elevenLabsApiKey: elevenLabsKey || undefined });
    } else if (settings.tts.provider === 'murf') {
      await updateTTSSettings({ murfApiKey: murfKey || undefined });
    }
    toast.success('API key saved');
    refreshVoices();
  };

  const handleSaveGeminiKey = async () => {
    await updateSettings({ geminiApiKey: geminiKey || undefined });
    toast.success('Gemini API key saved');
  };

  const handleTestVoice = async () => {
    await speak('Hello! This is a test of the text-to-speech system.', settings.tts, 'test');
  };

  const handleClearCache = async () => {
    if (confirm('Clear all cached audio? This will free up storage but require re-generating audio.')) {
      await clearAudioCache();
      toast.success('Audio cache cleared');
    }
  };

  const currentProvider = providers.find(p => p.id === settings.tts.provider);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Settings</h1>

      {/* Voice Provider Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Voice Provider</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {providers.map((provider) => (
              <label
                key={provider.id}
                className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-colors ${
                  settings.tts.provider === provider.id
                    ? 'bg-violet-500/10 border border-violet-500/50'
                    : 'bg-gray-800/30 border border-transparent hover:bg-gray-800/50'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  value={provider.id}
                  checked={settings.tts.provider === provider.id}
                  onChange={() => handleProviderChange(provider.id)}
                  className="mt-1 w-4 h-4 text-violet-600 bg-gray-800 border-gray-600 focus:ring-violet-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-white">{provider.name}</span>
                    {provider.requiresKey && (
                      provider.keyUrl ? (
                        <a
                          href={provider.keyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded-full hover:bg-amber-500/30 transition-colors inline-flex items-center gap-1"
                        >
                          Get API Key <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded-full">
                          API Key Required
                        </span>
                      )
                    )}
                    {settings.tts.provider === provider.id && (
                      <Check size={16} className="text-violet-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{provider.description}</p>
                </div>
              </label>
            ))}
          </div>

          {/* API Key Input for selected provider (if required) */}
          {currentProvider?.requiresKey && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <Key size={16} className="text-amber-400" />
                <span className="text-sm font-medium text-gray-300">
                  {currentProvider.name} API Key
                </span>
                <button
                  onClick={() => setShowApiKeys(!showApiKeys)}
                  className="text-xs text-gray-500 hover:text-gray-400"
                >
                  {showApiKeys ? 'Hide' : 'Show'}
                </button>
              </div>
              
              {settings.tts.provider === 'elevenlabs' && (
                <div className="space-y-2">
                  <Input
                    type={showApiKeys ? 'text' : 'password'}
                    value={elevenLabsKey}
                    onChange={(e) => setElevenLabsKey(e.target.value)}
                    placeholder="Enter your ElevenLabs API key"
                  />
                  <p className="text-xs text-gray-500">
                    Get your free key at{' '}
                    <a 
                      href="https://elevenlabs.io" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-violet-400 hover:underline"
                    >
                      elevenlabs.io
                    </a>
                  </p>
                </div>
              )}
              
              {settings.tts.provider === 'murf' && (
                <div className="space-y-2">
                  <Input
                    type={showApiKeys ? 'text' : 'password'}
                    value={murfKey}
                    onChange={(e) => setMurfKey(e.target.value)}
                    placeholder="Enter your Murf AI API key"
                  />
                  <p className="text-xs text-gray-500">
                    Get your key at{' '}
                    <a 
                      href="https://murf.ai" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-violet-400 hover:underline"
                    >
                      murf.ai
                    </a>
                  </p>
                </div>
              )}
              
              <Button 
                onClick={handleSaveVoiceApiKey} 
                size="sm" 
                className="mt-3"
                icon={<Save size={14} />}
              >
                Save Key
              </Button>
            </div>
          )}

          {/* Test Voice Button */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <Button
              onClick={handleTestVoice}
              variant="secondary"
              loading={isLoading('test')}
              icon={<Volume2 size={18} />}
            >
              Test Voice
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Available Voices - Moved up, right after provider */}
      {voices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Available Voices</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshVoices}
              loading={loadingVoices}
            >
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {voices.slice(0, 12).map((voice) => (
                <div
                  key={voice.id}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    settings.tts.selectedVoice === voice.id
                      ? 'bg-violet-500/10 border-violet-500/50'
                      : 'bg-gray-800/30 border-gray-700 hover:border-gray-600'
                  }`}
                  onClick={() => {
                    updateTTSSettings({ selectedVoice: voice.id });
                    toast.success(`Voice changed to ${voice.name}`);
                  }}
                >
                  <p className="text-sm font-medium text-white truncate">{voice.name}</p>
                  <p className="text-xs text-gray-400">{voice.language}</p>
                </div>
              ))}
            </div>

            {/* Speed Control */}
            <div className="mt-6 pt-4 border-t border-gray-700">
               <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-300">Voice Speed</span>
                    <span className="text-xs text-violet-400 font-mono bg-violet-500/10 px-2 py-0.5 rounded">
                      {settings.tts.speed?.toFixed(1) || '1.0'}x
                    </span>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 font-mono">0.5x</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={settings.tts.speed || 1.0}
                    onChange={(e) => updateTTSSettings({ speed: parseFloat(e.target.value) })}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-violet-500 hover:accent-violet-400"
                  />
                  <span className="text-xs text-gray-500 font-mono">2.0x</span>
               </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Speaking Mode Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Speaking Mode Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-medium">Auto-send after silence</h3>
                <p className="text-sm text-gray-400">Automatically send message when you stop speaking</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={settings.roleplay?.autoSubmit ?? false} // Default off
                  onChange={(e) => updateSettings({ 
                    roleplay: { 
                      ...(settings.roleplay || { autoSubmit: false, silenceDuration: 2000 }), 
                      autoSubmit: e.target.checked 
                    } 
                  })}
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-800 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
              </label>
            </div>

            {(settings.roleplay?.autoSubmit ?? false) && (
              <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
                <div>
                  <h3 className="text-white font-medium">Silence duration</h3>
                  <p className="text-sm text-gray-400">Time to wait before sending</p>
                </div>
                <select 
                  className="bg-gray-800 border border-gray-700 text-white text-sm rounded-lg focus:ring-violet-500 focus:border-violet-500 block p-2.5"
                  value={settings.roleplay?.silenceDuration ?? 2000}
                  onChange={(e) => updateSettings({ 
                    roleplay: { 
                      ...(settings.roleplay || { autoSubmit: false, silenceDuration: 2000 }), 
                      silenceDuration: parseInt(e.target.value) 
                    } 
                  })}
                >
                  <option value={2000}>2 seconds</option>
                  <option value={5000}>5 seconds</option>
                  <option value={10000}>10 seconds</option>
                  <option value={15000}>15 seconds</option>
                </select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Google Gemini AI */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles size={20} className="text-violet-400" />
            Google Gemini AI
          </CardTitle>
          <button
            onClick={() => setShowApiKeys(!showApiKeys)}
            className="text-xs text-gray-500 hover:text-gray-400"
          >
            {showApiKeys ? 'Hide' : 'Show'}
          </button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400 mb-4">
            Powers AI features: Vietnamese pronunciation guide and Role Play speaking practice.
          </p>
          <div className="space-y-3">
            <Input
              type={showApiKeys ? 'text' : 'password'}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Enter your Google Gemini API key"
            />
            <p className="text-xs text-gray-500">
              Get your free key at{' '}
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-violet-400 hover:underline"
              >
                Google AI Studio
              </a>
            </p>
            <Button onClick={handleSaveGeminiKey} icon={<Save size={14} />}>
              Save Gemini Key
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Storage */}
      <Card>
        <CardHeader>
          <CardTitle>Storage</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400 mb-4">
            Audio files are cached locally for faster playback. Clear the cache if you&apos;re running low on storage.
          </p>
          <Button
            variant="danger"
            onClick={handleClearCache}
            icon={<Trash2 size={18} />}
          >
            Clear Audio Cache
          </Button>
        </CardContent>
      </Card>

      {/* App Installation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone size={20} className="text-violet-400" />
            App Installation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400 mb-4">
            Install matgoc-voca on your home screen for a better experience and quick access.
          </p>
          <InstallPWA />
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400">
            matgoc-voca is a modern vocabulary learning app with natural pronunciation 
            and spaced repetition flashcards.
          </p>
          <div className="flex items-center gap-3 mt-2">
            <p className="text-sm text-gray-500">
              Version 2.1.3
            </p>
            <button
              onClick={() => setShowChangelog(true)}
              className="text-sm text-violet-400 hover:text-violet-300 hover:underline transition-colors"
            >
              Changelog
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Changelog Modal */}
      {showChangelog && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowChangelog(false)}
        >
          <div 
            className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gray-900 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Changelog</h2>
              <button
                onClick={() => setShowChangelog(false)}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="px-6 py-4 space-y-6">
              {/* Version 2.1.3 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-violet-500/20 text-violet-400 rounded text-sm font-bold">v2.1.3</span>
                  <span className="text-xs text-gray-500">Current</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-violet-500/30">
                  <div>
                    <h4 className="text-sm font-medium text-white">🎚️ Voice Speed Control</h4>
                    <p className="text-xs text-gray-400 mt-1">
                       New <strong>reading speed adjustment</strong> capability. 
                       Customize speaking rate from <strong>0.5x to 2.0x</strong> for better listening comprehension.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm font-bold">v2.1.2</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-violet-500/30">
                  <div>
                    <h4 className="text-sm font-medium text-white">📰 Enhanced Reading News</h4>
                    <p className="text-xs text-gray-400 mt-1">
                       Added <strong>instant word lookup</strong> directly on news articles with two modes: Quick Meaning (Vietnamese only) and Study Mode. 
                       Seamlessly <strong>add words to your collection</strong> for future learning without leaving the article. 
                       Improved tooltip positioning and performance.
                    </p>
                  </div>
                </div>
              </div>

              {/* Version 2.1.1 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm font-bold">v2.1.1</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-violet-500/30">
                  <div>
                    <h4 className="text-sm font-medium text-white">🔊 Volume Control</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Real-time volume control for news reading with mute toggle, visual slider (0-100%), 
                      and persistent settings saved to localStorage.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">✨ Enhanced Browser TTS</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Intelligent neural voice detection (Google Neural, Microsoft Premium, Apple Enhanced). 
                      Auto-selection of highest quality voices with optimized speech parameters for clearer, 
                      more natural sound.
                    </p>
                  </div>
                </div>
              </div>

              {/* Version 2.1.0 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm font-bold">v2.1.0</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-violet-500/30">
                  <div>
                    <h4 className="text-sm font-medium text-white">🗣️ Speaking Mode</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Unified speaking practice with two powerful modes:
                    </p>
                    <ul className="list-disc list-inside text-xs text-gray-400 mt-1 space-y-1">
                      <li>
                        <span className="text-gray-300 font-medium">Role Play:</span> Practice conversations in specific scenarios (shopping, traveling, etc.)
                      </li>
                      <li>
                        <span className="text-gray-300 font-medium">Opinions:</span> Answer thought-provoking questions and get feedback on your reasoning
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">✨ Enhanced Assessment</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      New detailed analysis including <strong>2 Levels Up</strong> and <strong>Native Level (C2)</strong> sample answers to help you improve faster.
                      Improved scoring logic for more accurate assessment.
                    </p>
                  </div>
                </div>
              </div>

              {/* Version 2.0.0 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-800 text-gray-400 rounded text-sm font-bold">v2.0.0</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-gray-800">
                  <div>
                    <h4 className="text-sm font-medium text-white">📰 News Reader</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Read English news articles with AI-powered text-to-speech. Features auto-translate to Vietnamese, 
                      paragraph-by-paragraph reading, and vocabulary lookup integration.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">🎭 Role Play Speaking Practice</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      AI-powered conversational practice with real-time assessment. Supports CEFR (A1-C2) and IELTS 
                      (4.0-9.0) levels. Features voice input, auto-speak responses, conversation history, 
                      and personalized feedback with improvement suggestions.
                    </p>
                  </div>
                </div>
              </div>

              {/* Version 1.0.0 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm font-bold">v1.0.0</span>
                  <span className="text-xs text-gray-500">Initial Release</span>
                </div>
                <div className="space-y-3 pl-3 border-l-2 border-gray-700">
                  <div>
                    <h4 className="text-sm font-medium text-white">🔍 Word Search</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Search and learn English vocabulary with definitions, pronunciations, and examples. 
                      Powered by Free Dictionary API with both US and UK audio pronunciations.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">📚 My Words</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Save and organize your vocabulary collection. Track learning progress with status 
                      indicators (New, Learning, Reviewing, Mastered) and filter words by categories.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white">🃏 Flashcards</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Study with interactive flashcards using spaced repetition algorithm. Flip cards to 
                      reveal meanings, mark as correct/incorrect, and focus on words you need to practice most.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
