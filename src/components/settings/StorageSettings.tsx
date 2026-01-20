import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Trash2, Download, Upload } from 'lucide-react';
import { clearAudioCache } from '@/services/storage';
import { exportData, importData } from '@/services/dataTransfer';
import { toast } from 'sonner';
import { useRef } from 'react';

export default function StorageSettings() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearCache = async () => {
    if (confirm('Clear all cached audio? This will free up storage but require re-generating audio.')) {
      await clearAudioCache();
      toast.success('Audio cache cleared');
    }
  };

  const handleExport = async () => {
    try {
      const json = await exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `eng-vocab-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export data');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = await importData(text);
      if (result.success) {
        toast.success(result.message);
        // Optional: reload page to reflect changes properly
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import data');
    }
    
    // Reset input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage & Data</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-white font-medium mb-2">Data Management</h3>
          <p className="text-sm text-gray-400 mb-4">
            Export your vocabulary, roleplay history, dictation progress, and reading stories to backup or transfer to another device.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handleExport}
              icon={<Download size={18} />}
            >
              Export Data
            </Button>
            <Button
              variant="secondary"
              onClick={handleImportClick}
              icon={<Upload size={18} />}
            >
              Import Data
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-800">
           <h3 className="text-white font-medium mb-2">Cache</h3>
          <p className="text-sm text-gray-400 mb-4">
            Audio files are cached locally for faster playback. Clear the cache if you&apos;re running low on storage.
          </p>
          <Button
            variant="danger"
            onClick={handleClearCache}
            icon={<Trash2 size={18} />}
          >
            Clear Audio Cache
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
