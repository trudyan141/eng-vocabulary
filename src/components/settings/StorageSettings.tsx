import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Trash2 } from 'lucide-react';
import { clearAudioCache } from '@/services/storage';
import { toast } from 'sonner';

export default function StorageSettings() {
  const handleClearCache = async () => {
    if (confirm('Clear all cached audio? This will free up storage but require re-generating audio.')) {
      await clearAudioCache();
      toast.success('Audio cache cleared');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage</CardTitle>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}
