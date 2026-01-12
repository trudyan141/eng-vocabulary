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
              <h3 className="text-white font-medium">Auto-send after silence</h3>
              <p className="text-sm text-gray-400">Automatically send message when you stop speaking</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={settings.roleplay?.autoSubmit ?? false} // Default off
                onChange={(e) => updateSettings({ 
                  roleplay: { 
                    ...(settings.roleplay || { autoSubmit: false, silenceDuration: 2000 }), 
                    autoSubmit: e.target.checked 
                  } 
                })}
              />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-800 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
            </label>
          </div>

          {(settings.roleplay?.autoSubmit ?? false) && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
              <div>
                <h3 className="text-white font-medium">Silence duration</h3>
                <p className="text-sm text-gray-400">Time to wait before sending</p>
              </div>
              <select 
                className="bg-gray-800 border border-gray-700 text-white text-sm rounded-lg focus:ring-violet-500 focus:border-violet-500 block p-2.5"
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
