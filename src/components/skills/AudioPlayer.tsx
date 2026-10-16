'use client';
import { Play, Square, Loader2 } from 'lucide-react';
import { useTTS } from '@/hooks/useTTS';
import { useSettings } from '@/hooks/useSettings';
import { useEffect, useRef, useState } from 'react';

export default function AudioPlayer({script,onPlaying}:{script:string;onPlaying?:(playing:boolean)=>void}) {
  const {settings,loading:settingsLoading}=useSettings();
  const {playing:ttsPlaying,loading,error,speak,stop}=useTTS();
  const [rate,setRate]=useState(1),[notice,setNotice]=useState('Bấm nghe để phát câu mẫu.');
  const sequence=useRef(0);
  const playing=!!ttsPlaying, pending=!!loading;
  useEffect(()=>{onPlaying?.(playing)},[playing,onPlaying]);
  useEffect(()=>{const invalidate=()=>{sequence.current++;stop()};invalidate();return invalidate},[script,stop,settings.tts.provider,settings.tts.selectedVoice]);
  const play=(speed:number)=>{
    const ticket=++sequence.current;
    stop();setNotice('Đang chuẩn bị giọng đọc…');
    void speak(script,{...settings.tts,speed},script).then(()=>{
      if(ticket===sequence.current)setNotice('Đã dừng. Bấm nghe để nghe lại.');
    });
  };
  return <div className="lesson-player" data-audio-state={playing?'playing':pending?'loading':'idle'}>
    <div className="lesson-player-main"><button data-intent="secondary" type="button" disabled={settingsLoading} className="lesson-play" aria-label={playing||pending?'Dừng nghe':'Nghe câu mẫu'} aria-pressed={playing} onClick={()=>{
      if(playing||pending){sequence.current++;stop();setNotice('Đã dừng. Bấm nghe để nghe lại.')}else play(rate);
    }}>{pending?<Loader2 className="animate-spin" size={23}/>:playing?<Square size={21}/>:<Play size={23}/>}</button>
    <div className={`lesson-waves ${playing?'playing':''}`} aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{'--bar':`${[12,27,18,36,24,40,19][i%7]}px`} as React.CSSProperties}/>)}</div></div>
    <p className="club-small mt-3">Giọng từ Cài đặt: {settings.tts.selectedVoice||'Giọng mặc định của trình duyệt'} · {settings.tts.provider}</p>
    <div className="lesson-rates"><span>Tốc độ</span>{[.8,1,1.25].map(v=><button data-intent="secondary" type="button" key={v} disabled={settingsLoading} aria-pressed={rate===v} onClick={()=>{
      if(v===rate)return;setRate(v);
      if(playing||pending)play(v);else setNotice(`Đã chọn tốc độ ${v}×. Bấm nghe để phát.`);
    }}>{v===1?'1.0':v}×</button>)}</div>
    <span className="lesson-player-status" role="status">{error|| (pending?'Đang chuẩn bị giọng đọc…':playing?'Đang phát câu mẫu…':notice)}</span>
  </div>;
}
