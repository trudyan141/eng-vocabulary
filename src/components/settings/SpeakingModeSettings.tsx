import Switch from '@/components/ui/Switch';
import { AppSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface SpeakingModeSettingsProps {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

export default function SpeakingModeSettings({
  settings,
  updateSettings,
}: SpeakingModeSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Speaking Mode Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-ink font-medium">Auto-send after silence</h3>
              <p className="text-sm text-muted">Automatically send message when you stop speaking</p>
            </div>
            <Switch label="Auto-send after silence" checked={settings.roleplay?.autoSubmit ?? false}
              onCheckedChange={checked => void updateSettings({roleplay:{...(settings.roleplay || {autoSubmit:false,silenceDuration:2000}),autoSubmit:checked}})} />
          </div>

          {(settings.roleplay?.autoSubmit ?? false) && (
            <div className="flex items-center justify-between pt-2 border-t border-line/50">
              <div>
                <h3 className="text-ink font-medium">Silence duration</h3>
                <p className="text-sm text-muted">Time to wait before sending</p>
              </div>
              <select aria-label="Silence duration"
                className="bg-panel border border-line text-ink text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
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
  );
}
