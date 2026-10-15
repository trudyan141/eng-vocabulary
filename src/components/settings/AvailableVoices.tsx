import { AppSettings, Voice } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { toast } from 'sonner';

interface AvailableVoicesProps {
  settings: AppSettings;
  voices: Voice[];
  loadingVoices: boolean;
  refreshVoices: () => void;
  updateTTSSettings: (settings: Partial<AppSettings['tts']>) => Promise<void>;
}

export default function AvailableVoices({
  settings,
  voices,
  loadingVoices,
  refreshVoices,
  updateTTSSettings,
}: AvailableVoicesProps) {
  if (voices.length === 0) return null;

  return (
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
            <button
              type="button"
              aria-pressed={settings.tts.selectedVoice === voice.id}
              key={voice.id}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                settings.tts.selectedVoice === voice.id
                  ? 'bg-blue-500/10 border-blue-500/50'
                  : 'bg-panel/30 border-line hover:border-line-strong'
              }`}
              onClick={() => {
                updateTTSSettings({ selectedVoice: voice.id });
                toast.success(`Voice changed to ${voice.name}`);
              }}
            >
              <p className="text-sm font-medium text-ink truncate">{voice.name}</p>
              <p className="text-xs text-muted">{voice.language}</p>
            </button>
          ))}
        </div>

        {/* Speed Control */}
        <div className="mt-6 pt-4 border-t border-line">
           <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-secondary">Voice Speed</span>
                <span className="text-xs text-accent font-mono bg-blue-500/10 px-2 py-0.5 rounded">
                  {settings.tts.speed?.toFixed(1) || '1.0'}x
                </span>
              </div>
           </div>
           <div className="flex items-center gap-3">
              <span className="text-xs text-muted font-mono">0.5x</span>
              <input
                type="range"
                aria-label="Voice speed"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings.tts.speed || 1.0}
                onChange={(e) => updateTTSSettings({ speed: parseFloat(e.target.value) })}
                className="flex-1 h-2 bg-hover rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
              />
              <span className="text-xs text-muted font-mono">2.0x</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
