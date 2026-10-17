import { AppSettings, Voice } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import DeviceVoiceDiagnostics from './DeviceVoiceDiagnostics';

interface AvailableVoicesProps {
  settings: AppSettings;
  voices: Voice[];
  loadingVoices: boolean;
  refreshVoices: () => void;
  updateTTSSettings: (settings: Partial<AppSettings['tts']>) => Promise<void>;
}

export default function AvailableVoices({ settings, voices, loadingVoices, refreshVoices, updateTTSSettings }: AvailableVoicesProps) {
  const browser = settings.tts.provider === 'browser';
  const selected = settings.tts.selectedVoice;
  // Older preferences stored browser names; newer catalogues use stable voiceURI.
  const chosen = voices.find(v => v.id === selected || (browser && v.name === selected));
  const missing = !!selected && !chosen && !loadingVoices;
  const auto = browser && !selected;
  const actual = chosen || (auto ? voices[0] : undefined);
  const save = async (value: string) => {
    try { await updateTTSSettings({ selectedVoice: value || undefined }); toast.success('Đã lưu giọng đọc'); }
    catch { toast.error('Chưa lưu được giọng đọc. Thử lại.'); }
  };
  return <Card>
    <CardHeader><CardTitle>Giọng đọc</CardTitle><Button variant="ghost" size="sm" onClick={refreshVoices} loading={loadingVoices} icon={<RefreshCw size={16} aria-hidden="true"/>}>Tải lại</Button></CardHeader>
    <CardContent>
      <label className="club-form-row">Chọn giọng<select aria-label="Giọng đọc" value={chosen?.id || selected || ''} disabled={loadingVoices} onChange={e => void save(e.target.value)}>
        <option value="">{browser ? 'Tự động chọn giọng tiếng Anh' : 'Giọng mặc định của dịch vụ'}</option>
        {missing && <option value={selected}>{selected} · không có trên thiết bị</option>}
        {voices.map(v => <option key={v.id} value={v.id}>{v.name} · {v.language}{browser && v.enhancedLabel ? ' · nhãn nâng cao' : ''}</option>)}
      </select></label>
      <p role="status" className="text-sm text-secondary" data-testid="voice-resolution">{loadingVoices ? 'Đang tải giọng đọc…' : actual ? `${auto ? 'Tự động chọn' : 'Đang chọn'}: ${actual.name} · ${actual.language}${browser ? actual.localService ? ' · trên thiết bị' : ' · qua mạng' : ''}` : missing ? 'Giọng đã lưu chưa có trong danh sách. Tải lại hoặc chọn giọng khác.' : browser ? 'Chưa thấy giọng tiếng Anh. Tải lại danh sách hoặc thử giọng mặc định của thiết bị.' : 'Dùng giọng mặc định của dịch vụ khi chưa chọn giọng riêng.'}</p>
      {browser && <p className="text-sm text-muted mt-2">Chế độ tự động ưu tiên giọng có nhãn Natural, Neural, Enhanced hoặc Premium nếu thiết bị cung cấp. Tên giọng là gợi ý; hãy nghe thử để chọn giọng bạn thích.</p>}
      {browser && <DeviceVoiceDiagnostics/>}
      <label className="club-form-row mt-5">Tốc độ đọc · {(settings.tts.speed ?? 1).toFixed(1)}×<input type="range" aria-label="Voice speed" min="0.5" max="2" step="0.1" value={settings.tts.speed ?? 1} onChange={e => void updateTTSSettings({ speed: Number(e.target.value) }).catch(() => toast.error('Chưa lưu được tốc độ.'))}/></label>
    </CardContent>
  </Card>;
}
