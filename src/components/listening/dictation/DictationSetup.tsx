'use client';
import { learningStorage } from '@/lib/cloud/storage';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Headphones, Loader2, Send, Youtube } from 'lucide-react';
import Button from '@/components/ui/Button';
import {joinPracticePrompt,splitPracticePrompt} from '@/lib/practice-prompt';
import { DEFAULT_SENTENCES, DICTATION_LEVELS, parseDictationSpec } from '@/lib/dictation/schema';
import { DICTATION_SAMPLES } from '@/lib/dictation/samples';
import type { DictationCEFR, DictationSpec } from '@/types/dictation';
interface Props { busy: boolean; error: string; hasKey: boolean; hasTranscriptKey: boolean; canRecover: boolean; onGenerate: (spec: DictationSpec) => void; onVideo: (url: string) => void; onSample: (id: string) => void; onCancel: () => void; onRecover: () => void }
export default function DictationSetup({ busy, error, hasKey, hasTranscriptKey, canRecover, onGenerate, onVideo, onSample, onCancel, onRecover }: Props) {
  // Mounted client-side by the workspace: preferences are never read during SSR.
  const initial = () => { try { return JSON.parse(learningStorage.getItem('dictation_preferences') || 'null'); } catch { return null; } };
  const [tab, setTab] = useState<'youtube' | 'generated'>(() => initial()?.tab === 'generated' ? 'generated' : 'youtube'), [url, setUrl] = useState('');
  const [spec, setSpec] = useState<DictationSpec>(() => { try { return parseDictationSpec(initial()?.spec); } catch { return { topic: '', level: 'A2', sentenceCount: 12, extraInstructions: '' }; } });
  const [prompt,setPrompt]=useState(()=>joinPracticePrompt(spec.topic,spec.extraInstructions));
  const changePrompt=(value:string)=>{setPrompt(value);change(splitPracticePrompt(value));};
  const change = (patch: Partial<DictationSpec>, nextTab = tab) => { const next = { ...spec, ...patch }; setSpec(next); setTab(nextTab); try { learningStorage.setItem('dictation_preferences', JSON.stringify({ tab: nextTab, spec: next })); } catch { /* Non-learning preference is optional. */ } };
  const submit = (e: FormEvent) => { e.preventDefault(); if (!busy) { if (tab === 'youtube') onVideo(url); else onGenerate(spec); } };
  return <section className="practice-setup dictation-setup">
    <header><h1>Daily Dictation</h1><p className="practice-setup-description">Chọn chủ đề, nghe từng câu và viết lại.</p></header>
    <div className="dictation-source-row"><div className="practice-mode-tabs dictation-mode-tabs" role="group" aria-label="Nguồn bài dictation">
      <button type="button" data-intent="ghost" aria-pressed={tab === 'youtube'} disabled={busy} onClick={() => change({}, 'youtube')}><Youtube size={18} aria-hidden="true"/>YouTube</button>
      <button type="button" data-intent="ghost" aria-pressed={tab === 'generated'} disabled={busy} onClick={() => change({}, 'generated')}><Headphones size={18} aria-hidden="true"/>Tạo theo trình độ</button>
    </div></div>
    <form onSubmit={submit} className={tab === 'youtube' ? 'practice-link-form' : 'dictation-generation-form'}>
      {tab === 'youtube' ? <><label htmlFor="dictation-url">Video YouTube có phụ đề</label><input id="dictation-url" type="url" aria-label="YouTube video URL" value={url} disabled={busy} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" required/><button type="submit" data-intent="primary" disabled={busy || !url.trim()}>Load</button></> : <>
        <div className="dictation-generation-fields">
          <label htmlFor="dictation-level">Trình độ<select id="dictation-level" disabled={busy} value={spec.level} onChange={e => { const level = e.target.value as DictationCEFR; change({ level, sentenceCount: DEFAULT_SENTENCES[level] }); }}>{DICTATION_LEVELS.map((level, i) => <option key={level} value={level}>{level} · {['Mới bắt đầu', 'Cơ bản', 'Trung cấp', 'Khá', 'Nâng cao', 'Thành thạo'][i]}</option>)}</select></label>
          <label htmlFor="dictation-count">Số câu<select id="dictation-count" disabled={busy} value={spec.sentenceCount} onChange={e => change({ sentenceCount: Number(e.target.value) })}>{Array.from({length:21},(_,i)=>i+10).map(count => <option key={count} value={count}>{count} câu</option>)}</select></label>
        </div>
        <div className="dictation-topic-field"><label htmlFor="dictation-topic">Bạn muốn nghe về điều gì?</label>
          <div className="dictation-topic-composer"><textarea id="dictation-topic" value={prompt} rows={3} maxLength={1000} required disabled={busy} onChange={e => changePrompt(e.target.value)} placeholder="Ví dụ: một chuyến đi Đà Lạt, dùng từ vựng đời thường, kết thúc vui…"/>
            <Button type="submit" variant="primary" className="practice-submit" aria-label="Tạo bài dictation" title={busy ? 'Đang tạo bài…' : 'Tạo bài dictation'} disabled={busy || !hasKey || !spec.topic.trim()}>{busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true"/> : <Send size={20} aria-hidden="true"/>}</Button>
          </div>
          <div className="dictation-topic-footer"><div className="dictation-topic-chips" aria-label="Gợi ý chủ đề">{['Đời sống', 'Du lịch', 'Công việc', 'Khoa học', 'Sở thích'].map(topic => <Button type="button" variant="secondary" disabled={busy} key={topic} aria-pressed={prompt === topic} onClick={() => changePrompt(topic)}>{topic}</Button>)}</div>

          </div>
        </div>
        {!hasKey && <p className="dictation-muted">Để tạo bài riêng, <Link href="/settings#gemini-settings">thêm Gemini key và chọn model trong Cài đặt</Link>. Bạn có thể luyện bài mẫu bên dưới.</p>}
      </>}
    </form>
    {busy && <p className="practice-notice" role="status">{tab === 'youtube' ? 'Đang tải phụ đề…' : 'Đang tạo và lưu bài…'} <button type="button" data-intent="ghost" onClick={onCancel}>Hủy</button></p>}
    {error && <p className="practice-notice" role="alert">{error}</p>}
    {canRecover && <p><Button type="button" variant="secondary" disabled={busy} onClick={onRecover}>Lưu lại bài đã tạo</Button></p>}
    {tab === 'youtube' ? <><div className="practice-examples"><h2>Chọn thử một video</h2><div className="practice-examples-list">{[{ title: 'Master the Art of Wild Whistling', url: 'https://www.youtube.com/watch?v=1543c87HRjo' }, { title: 'The Art of Balancing Stones', url: 'https://www.youtube.com/watch?v=UqU19dR0bFE' }].map(example => <button type="button" data-intent="ghost" key={example.url} disabled={busy} onClick={() => setUrl(example.url)}>{example.title}</button>)}</div></div>{!hasTranscriptKey && <p className="practice-notice">Không lấy được phụ đề tự động? Thêm Supadata key trong <Link href="/settings#supadata-settings">Cài đặt</Link>. Video đã lưu vẫn mở được từ lịch sử.</p>}</> : <section className="dictation-samples"><h2>Luyện thử ngay</h2><p className="dictation-muted">Hai bài mẫu có sẵn; giọng đọc dùng theo Cài đặt.</p><div className="dictation-sample-list">{DICTATION_SAMPLES.map(s => <Button type="button" variant="ghost" key={s.id} aria-label={`${s.title} · ${s.level} · ${s.sentences.length} câu`} disabled={busy} onClick={() => onSample(s.id)}><span><strong>{s.title}</strong><small>{s.level} · {s.sentences.length} câu</small></span><ArrowRight size={18} aria-hidden="true"/></Button>)}</div></section>}

  </section>;
}
