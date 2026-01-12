import { AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Sparkles, Save } from 'lucide-react';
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
  );
}
