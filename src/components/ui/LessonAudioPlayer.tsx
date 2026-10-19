'use client';
import ListeningScript from './ListeningScript';
import { Play, Square, Loader2 } from 'lucide-react';
/** Shared lesson player surface. Playback stays with its caller so repeat/cancellation have one owner. */
export default function LessonAudioPlayer({ phase, transcript, onScriptOpen, voice, voiceLabel='Giọng từ Cài đặt', showRates=true, provider, rate, rates, onRate, onToggle, disabled = false, status, statusVisible=false, playLabel = 'Nghe câu mẫu', stopLabel = 'Dừng nghe' }: {
  transcript?: string; onScriptOpen?: () => void;
  phase: 'idle' | 'loading' | 'playing'; voice?: string; voiceLabel?: string; showRates?: boolean; provider: string; rate: number; rates: number[];
  onRate: (rate: number) => void; onToggle: () => void; disabled?: boolean; status: string; statusVisible?:boolean; playLabel?: string; stopLabel?: string;
}) {
  const playing = phase === 'playing', pending = phase === 'loading';
  return <div className="lesson-player" data-audio-state={phase} title={`${voiceLabel}: ${voice || 'Giọng mặc định'} · ${provider}`}>
    <div className="lesson-player-main"><button data-intent="secondary" type="button" disabled={disabled} className="lesson-play" aria-label={playing || pending ? stopLabel : playLabel} aria-pressed={playing} onClick={onToggle}>{pending ? <Loader2 className="animate-spin" size={23}/> : playing ? <Square size={21}/> : <Play size={23}/>}</button>
      <div className={`lesson-waves ${playing ? 'playing' : ''}`} aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--bar': `${[12, 27, 18, 36, 24, 40, 19][i % 7]}px` } as React.CSSProperties}/>)}</div>{transcript ? <ListeningScript key={transcript} script={transcript} onOpen={onScriptOpen}/> : null}</div>
    {showRates?<div className="lesson-rates" role="group" aria-label="Tốc độ nghe"><span>Tốc độ</span>{rates.length ? rates.map(v => <button data-intent="secondary" type="button" key={v} disabled={disabled} aria-pressed={rate === v} onClick={() => onRate(v)}>{v === 1 ? '1.0' : v}×</button>) : <span>Theo giọng đã chọn</span>}</div>:null}
    <span className={statusVisible?'lesson-player-status':'sr-only'} role="status">{status}</span>
  </div>;
}
