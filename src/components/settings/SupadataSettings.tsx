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
          <Video size={20} className="text-success" />
          YouTube Transcript (Supadata)
        </CardTitle>
        <button data-intent="secondary"
          onClick={() => setShowApiKey(!showApiKey)}
          className="text-xs text-muted hover:text-muted"
        >
          {showApiKey ? 'Hide' : 'Show'}
        </button>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted mb-4">
          Optional transcript provider for Daily Dictation when automatic captions are unavailable.
        </p>
        <div className="space-y-3">
          <Input
            label="Supadata API key"
            type={showApiKey ? 'text' : 'password'}
            value={supadataKey}
            onChange={(e) => setSupadataKey(e.target.value)}
            placeholder="Enter your Supadata API key"
          />
          <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
            <ExternalLink size={16} className="text-success flex-shrink-0" />
            <p className="text-sm">
              Manage your key at{' '}
              <a 
                href="https://dash.supadata.ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-success hover:text-success underline font-medium"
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
