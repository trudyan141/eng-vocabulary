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
  );
}
