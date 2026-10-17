import { TTSProvider, AppSettings } from '@/types';
import { DEFAULT_EDGE_VOICE } from '@/lib/edge-voices';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Volume2, ExternalLink, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { stopCurrentAudio } from '@/services/tts';

const providers: { id: TTSProvider; name: string; description: string; requiresKey: boolean; keyUrl?: string }[] = [
  { 
    id: 'edge', 
    name: 'Edge Neural', 
    description: 'Natural English voices through the online speech service',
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
    description: 'Use voices available on your device',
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
    stopCurrentAudio();
    try { await updateTTSSettings({ provider, selectedVoice: provider === 'edge' ? DEFAULT_EDGE_VOICE : undefined }); toast.success('Đã đổi nguồn giọng đọc'); }
    catch { toast.error('Chưa lưu được nguồn giọng đọc. Thử lại.'); }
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



  return (
    <Card>
      <CardHeader>
        <CardTitle>Nguồn giọng đọc</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {providers.map((provider) => (
            <label
              key={provider.id}
              className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-colors ${
                settings.tts.provider === provider.id
                  ? 'bg-blue-500/10 border border-blue-500/50'
                  : 'bg-panel/30 border border-transparent hover:bg-panel/50'
              }`}
            >
              <input
                type="radio"
                name="provider"
                value={provider.id}
                checked={settings.tts.provider === provider.id}
                onChange={() => handleProviderChange(provider.id)}
                className="mt-1 w-4 h-4 text-blue-600 bg-panel border-line-strong focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-ink">{provider.name}</span>
                  {provider.requiresKey && (
                    provider.keyUrl ? (
                      <a
                        href={provider.keyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs px-2 py-0.5 bg-amber-500/20 text-warning rounded-full hover:bg-amber-500/30 transition-colors inline-flex items-center gap-1"
                      >
                        Get API Key <ExternalLink size={10} />
                      </a>
                    ) : (
                      <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-warning rounded-full">
                        API Key Required
                      </span>
                    )
                  )}
                  {settings.tts.provider === provider.id && (
                    <Check size={16} className="text-accent" />
                  )}
                </div>
                <p className="text-sm text-muted mt-1">{provider.description}</p>
              </div>
            </label>
          ))}
        </div>

        {settings.tts.provider==='elevenlabs'?<label className="club-form-row mt-4">Model ElevenLabs<input value={settings.tts.elevenLabsModel||''} onChange={e=>void updateTTSSettings({elevenLabsModel:e.target.value}).catch(()=>toast.error('Chưa lưu được model TTS.'))} placeholder="Nhập model ID được tài khoản hỗ trợ"/></label>:null}
        {settings.tts.provider==='puter'?<div className="space-y-3 mt-4"><label className="club-form-row">Model Puter OpenAI<input value={settings.tts.puterModel||''} onChange={e=>void updateTTSSettings({puterModel:e.target.value}).catch(()=>toast.error('Chưa lưu được model TTS.'))}/></label><label className="club-form-row">Engine Puter Polly<select value={settings.tts.puterEngine||''} onChange={e=>void updateTTSSettings({puterEngine:e.target.value as AppSettings['tts']['puterEngine']}).catch(()=>toast.error('Chưa lưu được engine TTS.'))}><option value="" disabled>Chọn engine</option><option value="standard">Standard</option><option value="neural">Neural</option><option value="generative">Generative</option></select></label><p className="club-small">Chọn model cho giọng OpenAI hoặc engine cho giọng Polly; chưa chọn sẽ không tự dùng model khác.</p></div>:null}

        {['elevenlabs', 'murf'].includes(settings.tts.provider) && <div className="mt-5 space-y-3">
          <label className="block text-sm font-medium text-secondary" htmlFor="provider-key">Provider API key</label>
          <input id="provider-key" type={showApiKeys ? 'text' : 'password'} autoComplete="off"
            value={settings.tts.provider === 'elevenlabs' ? elevenLabsKey : murfKey}
            onChange={event => settings.tts.provider === 'elevenlabs' ? setElevenLabsKey(event.target.value) : setMurfKey(event.target.value)}
            className="w-full rounded-xl border border-line bg-panel p-3 text-ink" />
          <div className="flex gap-3"><Button variant="secondary" onClick={handleSaveVoiceApiKey}>Save key</Button>
            <Button variant="ghost" onClick={() => setShowApiKeys(value => !value)}>{showApiKeys ? 'Hide key' : 'Show key'}</Button></div>
        </div>}



        {/* Test Voice Button - Only show if signed in (for Puter) or using other provider */}
        <div className="mt-4 pt-4 border-t border-line">
          {(settings.tts.provider !== 'puter' || isSignedInPuter) && (
            <Button
                onClick={onTestVoice}
                variant="secondary"
                aria-busy={isTestingVoice}
                icon={<Volume2 size={18} />}
            >
                {isTestingVoice ? 'Dừng nghe thử' : 'Nghe thử giọng'}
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
                  className="mx-auto block bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20 text-accent"
                >
                  Sign in with Puter (for OpenAI Voices)
                </Button>
                <p className="text-[10px] text-muted mt-2">
                  Note: If popup shows <b>&quot;Create Account&quot;</b>, click <b>&quot;Log In&quot;</b> at the bottom.
                </p>
                <p className="text-[10px] text-muted mt-1">
                   <a href="https://docs.puter.com/security/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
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
