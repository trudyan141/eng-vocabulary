import { AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Sparkles, Save, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface GeminiSettingsProps {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
}

export default function GeminiSettings({
  settings,
  updateSettings,
  geminiKey,
  setGeminiKey,
}: GeminiSettingsProps) {
  const [showApiKeys, setShowApiKeys] = useState(false);

  const handleSaveGeminiKey = async () => {
    await updateSettings({ geminiApiKey: geminiKey || undefined });
    toast.success('Gemini API key saved');
  };

  return (
    <div id="gemini-settings">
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
          Powers AI features: Vietnamese pronunciation guide, Role Play, and Practice Reading.
        </p>
        <div className="space-y-3">
          <Input
            type={showApiKeys ? 'text' : 'password'}
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="Enter your Google Gemini API key"
          />
          <div className="flex items-center gap-2 p-3 bg-violet-500/10 border border-violet-500/30 rounded-lg">
            <ExternalLink size={16} className="text-violet-400 flex-shrink-0" />
            <p className="text-sm">
              Get your free key at{' '}
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 underline font-medium"
              >
                Google AI Studio →
              </a>
            </p>
          </div>
          <Button onClick={handleSaveGeminiKey} icon={<Save size={14} />}>
            Save Gemini Key
          </Button>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
