'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CirclePlay, Languages } from 'lucide-react';
import Switch from '@/components/ui/Switch';
import { useSettings } from '@/hooks/useSettings';
import { translateToVietnamese } from '@/services/translation';
import type { DictationSession } from '@/types/dictation';

export default function DictationTranscript({ session, selectedIndex, media, repeat, onRepeat, onSelect, onPlayAll, playing }: {
  session: DictationSession; selectedIndex: number; media: ReactNode; repeat: boolean; onRepeat: (value: boolean) => void;
  onSelect: (index: number) => void; onPlayAll: () => void; playing: boolean;
}) {
  const { settings } = useSettings();
  const [language, setLanguage] = useState('none'), [autoScroll, setAutoScroll] = useState(true);
  const [translations, setTranslations] = useState<Record<number, string>>({}), [errors, setErrors] = useState<Record<number, string>>({});
  const rows = useRef<(HTMLButtonElement | null)[]>([]), list = useRef<HTMLDivElement>(null);
  const current = session.segments[selectedIndex], cached = translations[current.id], error = errors[current.id];
  const loading = language === 'vi' && !cached && !error;
  useEffect(() => {
    if (!autoScroll) return;
    const row = rows.current[selectedIndex], container = list.current;
    if (row && container) {
      const target = container.scrollTop + row.getBoundingClientRect().top - container.getBoundingClientRect().top;
      if (target < container.scrollTop || target + row.offsetHeight > container.scrollTop + container.clientHeight) container.scrollTop = target;
    }
  }, [selectedIndex, autoScroll]);
  useEffect(() => {
    if (language === 'none' || cached || error) return;
    const request = new AbortController();
    void translateToVietnamese(current.text, request.signal, settings).then(text => {
      if (!request.signal.aborted) setTranslations(values => ({ ...values, [current.id]: text }));
    }).catch(() => { if (!request.signal.aborted) setErrors(values => ({ ...values, [current.id]: 'Chưa dịch được câu. Kiểm tra dịch vụ và thử lại.' })); });
    return () => request.abort();
  }, [language, current.id, current.text, cached, error, settings]);
  return <section className="dictation-transcript-workspace" aria-label="Nghe cùng transcript">
    <div className="dictation-transcript-options"><label><Languages size={18} aria-hidden="true"/><span className="sr-only">Bản dịch transcript</span><select aria-label="Bản dịch transcript" value={language} onChange={e => setLanguage(e.target.value)}><option value="none">Không dịch</option><option value="vi">Tiếng Việt</option></select></label><Switch label="Lặp câu hoặc toàn bài" checked={repeat} onCheckedChange={onRepeat}>Lặp lại</Switch></div>
    <p className="dictation-muted">Đã mở transcript: các câu được ghi nhận có hỗ trợ.</p>
    <div className="dictation-transcript-layout">
      <div className="dictation-transcript-reader">
        {media}
        <div className="dictation-transcript-current" aria-live="polite"><p lang="en">{current.text}</p>{language === 'vi' && <div className="dictation-transcript-translation">{loading ? <p role="status">Đang dịch câu…</p> : cached ? <p lang="vi">{cached}</p> : null}{error && <div role="alert"><p>{error}</p><button type="button" className="club-button secondary" data-intent="secondary" onClick={() => setErrors(values => { const next = { ...values }; delete next[current.id]; return next; })}>Thử dịch lại</button></div>}</div>}</div>
        <div className="dictation-player-nav"><span>{selectedIndex + 1}/{session.segments.length}</span></div>
        <button type="button" className="club-button secondary" data-intent="secondary" onClick={onPlayAll}>{playing ? 'Dừng nghe toàn bài' : 'Nghe toàn bài'}</button>
      </div>
      <div className="dictation-transcript-list"><div className="dictation-transcript" ref={list} aria-label="Danh sách câu transcript">{session.segments.map((sentence, i) => <button type="button" data-intent="ghost" key={sentence.id} ref={element => { rows.current[i] = element; }} aria-label={`Nghe đoạn ${i + 1}`} aria-current={i === selectedIndex ? 'true' : undefined} onClick={() => onSelect(i)}><CirclePlay size={24} aria-hidden="true"/><span lang="en">{sentence.text}</span></button>)}</div><Switch label="Tự cuộn transcript" checked={autoScroll} onCheckedChange={setAutoScroll}>Tự cuộn theo câu đang nghe</Switch></div>
    </div><p className="dictation-shortcuts">Space: phát/dừng khi không nhập liệu. Chọn câu trong danh sách để nghe tham khảo; vị trí làm bài được giữ nguyên.</p>
  </section>;
}
