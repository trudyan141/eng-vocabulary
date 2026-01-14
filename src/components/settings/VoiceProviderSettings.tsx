import { TTSProvider, AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Volume2, Key, Save, ExternalLink, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const providers: { id: TTSProvider; name: string; description: string; requiresKey: boolean; keyUrl?: string }[] = [
  { 
    id: 'puter', 
    name: 'Puter AI', 
    description: '✨ Free, unlimited neural voices (no API key needed)',
    requiresKey: false 
  },
  // Temporarily hidden - keeping code for future use
  // { 
  //   id: 'elevenlabs', 
  //   name: 'ElevenLabs', 
  //   description: 'Most natural AI voices (10k chars/month free)',
  //   requiresKey: true,
  //   keyUrl: 'https://elevenlabs.io/app/settings/api-keys'
  // },
  // { 
  //   id: 'murf', 
  //   name: 'Murf AI', 
  //   description: 'High-quality voices (free tier available)',
  //   requiresKey: true,
  //   keyUrl: 'https://murf.ai/api'
  // },
  // { 
  //   id: 'speechma', 
  //   name: 'Free TTS', 
  //   description: 'Free online TTS service (StreamElements)',
  //   requiresKey: false 
  // },
  { 
    id: 'browser', 
    name: 'Browser', 
    description: 'Built-in browser speech synthesis (always available)',
    requiresKey: false 
  },
];

interface VoiceProviderSettingsProps {
  settings: AppSettings;
  updateTTSSettings: (settings: Partial<AppSettings['tts']>) => Promise<void>;
  refreshVoices: () => void;
  onTestVoice: () => void;
  isTestingVoice: boolean;
  elevenLabsKey: string;
  setElevenLabsKey: (key: string) => void;
  murfKey: string;
  setMurfKey: (key: string) => void;
}

export default function VoiceProviderSettings({
  settings,
  updateTTSSettings,
  refreshVoices,
  onTestVoice,
  isTestingVoice,
  elevenLabsKey,
  setElevenLabsKey,
  murfKey,
  setMurfKey,
}: VoiceProviderSettingsProps) {
  const [showApiKeys, setShowApiKeys] = useState(false);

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

  const currentProvider = providers.find(p => p.id === settings.tts.provider);

  return (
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
            onClick={onTestVoice}
            variant="secondary"
            loading={isTestingVoice}
            icon={<Volume2 size={18} />}
          >
            Test Voice
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
