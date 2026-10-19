'use client';
import { Settings2 } from 'lucide-react';
import Popup from '@/components/ui/Popup';
import ListeningAutomationSettings from '@/components/practice/ListeningAutomationSettings';
import LessonAudioPlayer from '@/components/ui/LessonAudioPlayer';
import { useQuestionAutoplay } from '@/hooks/useQuestionAutoplay';
import { useTTS } from '@/hooks/useTTS';
import { useSettings } from '@/hooks/useSettings';
import { useEffect, useEffectEvent, useRef, useState, useImperativeHandle, type Ref } from 'react';

export interface LessonPlaybackHandle {replay:()=>void}
export default function AudioPlayer({script,transcriptAvailable=false,onPlaying,ref,questionKey,autoPlay=false}:{script:string;transcriptAvailable?:boolean;questionKey?:string;autoPlay?:boolean;onPlaying?:(playing:boolean)=>void;ref?:Ref<LessonPlaybackHandle>}) {
  const {settings,loading:settingsLoading}=useSettings();
  const {playing:ttsPlaying,loading,error,speak,stop}=useTTS();
  const [optionsOpen,setOptionsOpen]=useState(false);
  const [rateOverride,setRate]=useState<number|null>(null),[notice,setNotice]=useState('Bấm nghe để phát câu mẫu.');
  const rate=rateOverride ?? settings.tts.speed ?? 1;
  const sequence=useRef(0);
  const playing=!!ttsPlaying, pending=!!loading;
  useEffect(()=>{onPlaying?.(playing)},[playing,onPlaying]);
  useEffect(()=>{const invalidate=()=>{sequence.current++;stop()};invalidate();return invalidate},[script,stop,settings.tts.provider,settings.tts.selectedVoice]);
  const startPlayback=(speed:number)=>{
    const ticket=++sequence.current;
    stop();setNotice('Đang chuẩn bị giọng đọc…');
    void speak(script,{...settings.tts,speed},script).then(()=>{
      if(ticket===sequence.current)setNotice('Đã dừng. Bấm nghe để nghe lại.');
    });
  };
  const cancelAutoplay=useQuestionAutoplay(questionKey ?? null,()=>startPlayback(rate),!settingsLoading,autoPlay,settings.listeningAutoPlay===true);
  const play=(speed:number)=>{cancelAutoplay();startPlayback(speed)};
  const replayShortcut=useEffectEvent((event:KeyboardEvent)=>{if(questionKey&&event.key==='Enter'&&(event.ctrlKey||event.metaKey)&&!event.altKey&&!event.isComposing&&!optionsOpen&&!event.defaultPrevented){event.preventDefault();play(rate)}});
  useEffect(()=>{
    const stopPlayback=()=>{cancelAutoplay();sequence.current++;stop()};
    const hidden=()=>{if(document.hidden)stopPlayback()};
    const key=(event:KeyboardEvent)=>{if(event.key==='Escape')stopPlayback();else replayShortcut(event)};
    document.addEventListener('visibilitychange',hidden);window.addEventListener('keydown',key);
    return()=>{document.removeEventListener('visibilitychange',hidden);window.removeEventListener('keydown',key)};
  },[cancelAutoplay,stop]);
  useImperativeHandle(ref,()=>({replay:()=>play(rate)}));
  return <><LessonAudioPlayer transcript={transcriptAvailable?script:undefined} onScriptOpen={()=>{cancelAutoplay();stop()}} phase={playing?'playing':pending?'loading':'idle'} voice={settings.tts.selectedVoice} provider={settings.tts.provider} rate={rate} rates={[...new Set([.8,1,1.25,rate])].sort((a,b)=>a-b)} disabled={settingsLoading}
    statusVisible={!!error} status={error || (pending?'Đang chuẩn bị giọng đọc…':playing?'Đang phát câu mẫu…':notice)}
    onToggle={()=>{if(playing||pending){cancelAutoplay();sequence.current++;stop();setNotice('Đã dừng. Bấm nghe để nghe lại.')}else play(rate)}}
    onRate={v=>{cancelAutoplay();if(v===rate)return;setRate(v);if(playing||pending)play(v);else setNotice(`Đã chọn tốc độ ${v}×. Bấm nghe để phát.`)}}/>
    {questionKey && <><button type="button" data-intent="ghost" className="club-button quiet" aria-haspopup="dialog" onClick={()=>{cancelAutoplay();stop();setOptionsOpen(true)}}><Settings2 size={18} aria-hidden="true"/>Tùy chọn nghe</button><Popup open={optionsOpen} onClose={()=>setOptionsOpen(false)} title="Tùy chọn nghe"><ListeningAutomationSettings/></Popup></>}
  </>;
}
