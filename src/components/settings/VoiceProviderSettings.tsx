import { TTSProvider, AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Volume2, Key, Save, ExternalLink, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

const providers: { id: TTSProvider; name: string; description: string; requiresKey: boolean; keyUrl?: string }[] = [
  { 
    id: 'edge', 
    name: 'Edge Neural', 
    description: '🎯 Best quality! Microsoft neural voices (Ava, Emma, Brian), free & unlimited',
    requiresKey: false 
  },
  // Puter AI - Hidden (has $0.25 credit limit)
  // { 
  //   id: 'puter', 
  //   name: 'Puter AI', 
  //   description: 'OpenAI voices ($0.25 credit limit)',
  //   requiresKey: false 
  // },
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
  const [isSignedInPuter, setIsSignedInPuter] = useState(false);

  // Check Puter sign-in status on mount
  useEffect(() => {
    if (settings.tts.provider === 'puter') {
       if (typeof window !== 'undefined' && window.puter?.auth?.isSignedIn) {
           setIsSignedInPuter(window.puter.auth.isSignedIn());
       }
    }
  }, [settings.tts.provider]);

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

        {/* Browser recommendation/warning */}
        {settings.tts.provider === 'browser' && (
           <div className="mt-3 px-1">
             <div className="text-xs bg-violet-500/10 border border-violet-500/20 text-violet-300 p-3 rounded-lg flex gap-2 items-start">
               <span className="text-lg">💡</span>
               <div>
                  <p className="font-semibold mb-1">Want human-like voices?</p>
                  <p className="text-violet-200/70">
                    Browser voices are robotic. Switch to <span className="font-bold text-violet-100">Puter AI</span> above to use OpenAI's ultra-realistic voices (Nova, Alloy, etc.).
                  </p>
               </div>
             </div>
           </div>
        )}

        {/* Test Voice Button - Only show if signed in (for Puter) or using other provider */}
        <div className="mt-4 pt-4 border-t border-gray-700">
          {(settings.tts.provider !== 'puter' || isSignedInPuter) && (
            <Button
                onClick={onTestVoice}
                variant="secondary"
                loading={isTestingVoice}
                icon={<Volume2 size={18} />}
            >
                Test Voice
            </Button>
          )}

          {/* Puter Sign In Button (Only show if Puter is selected AND NOT signed in) */}
          {settings.tts.provider === 'puter' && !isSignedInPuter && (
             <div className="mt-2">
                <Button
                  onClick={async () => {
                     try {
                       const { signIn } = await import('@/services/tts/puter');
                       await signIn();
                       setIsSignedInPuter(true);
                       toast.success('Signed in with Puter successfully!');
                       refreshVoices();
                     } catch (err) {
                       console.error(err);
                       toast.error('Sign in failed');
                     }
                  }}
                  size="sm"
                  className="mx-auto block bg-violet-500/10 border-violet-500/20 hover:bg-violet-500/20 text-violet-300"
                >
                  Sign in with Puter (for OpenAI Voices)
                </Button>
                <p className="text-[10px] text-gray-500 mt-2">
                  Note: If popup shows <b>"Create Account"</b>, click <b>"Log In"</b> at the bottom.
                </p>
                <p className="text-[10px] text-gray-500 mt-1">
                   <a href="https://docs.puter.com/security/" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
                     Learn about Puter Security & Privacy
                   </a>
                </p>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
