import { AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Video, Save, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface SupadataSettingsProps {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  supadataKey: string;
  setSupadataKey: (key: string) => void;
}

export default function SupadataSettings({
  updateSettings,
  supadataKey,
  setSupadataKey,
}: SupadataSettingsProps) {
  const [showApiKey, setShowApiKey] = useState(false);

  const handleSaveSupadataKey = async () => {
    await updateSettings({ supadataApiKey: supadataKey || undefined });
    toast.success('Supadata API key saved');
  };

  return (
    <div id="supadata-settings">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video size={20} className="text-emerald-400" />
          YouTube Transcript (Supadata)
        </CardTitle>
        <button
          onClick={() => setShowApiKey(!showApiKey)}
          className="text-xs text-gray-500 hover:text-gray-400"
        >
          {showApiKey ? 'Hide' : 'Show'}
        </button>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-400 mb-4">
          Required for Daily Dictation feature. Free plan: 100 requests/month.
        </p>
        <div className="space-y-3">
          <Input
            type={showApiKey ? 'text' : 'password'}
            value={supadataKey}
            onChange={(e) => setSupadataKey(e.target.value)}
            placeholder="Enter your Supadata API key"
          />
          <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
            <ExternalLink size={16} className="text-emerald-400 flex-shrink-0" />
            <p className="text-sm">
              Get your free key at{' '}
              <a 
                href="https://dash.supadata.ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 underline font-medium"
              >
                Supadata Dashboard →
              </a>
            </p>
          </div>
          <Button onClick={handleSaveSupadataKey} icon={<Save size={14} />}>
            Save Supadata Key
          </Button>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
