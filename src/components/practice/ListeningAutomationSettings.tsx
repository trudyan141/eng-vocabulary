'use client';
import { useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import Switch from '@/components/ui/Switch';

/** The same persisted opt-in controls in Dictation, Skills and diagnostic popups. */
export default function ListeningAutomationSettings({ dictation = false }: { dictation?: boolean }) {
  const { settings, loading, updateSettings } = useSettings();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const save = async (patch: { dictationAutoNext?: boolean; listeningAutoPlay?: boolean }) => {
    setBusy(true); setError('');
    try { await updateSettings(patch); }
    catch { setError('Chưa lưu được tùy chọn. Thử lại.'); }
    finally { setBusy(false); }
  };
  return <>
    {dictation && <Switch label="Tự chuyển khi trả lời đúng" checked={settings.dictationAutoNext === true} disabled={loading || busy} onCheckedChange={value => { void save({ dictationAutoNext: value }); }}>Tự chuyển khi trả lời đúng</Switch>}
    <Switch label="Tự đọc câu mới sau 1 giây" checked={settings.listeningAutoPlay === true} disabled={loading || busy} onCheckedChange={value => { void save({ listeningAutoPlay: value }); }}>Tự đọc câu mới sau 1 giây</Switch>
    <p className="club-small">{dictation ? 'Enter kiểm tra; đúng rồi thì Enter để sang câu tiếp. ' : ''}Ctrl/Cmd + Enter để nghe lại. Tự đọc áp dụng cho Dictation, bài nghe Skills và kiểm tra trình độ.</p>
    {error && <p role="alert" className="club-error">{error}</p>}
  </>;
}
