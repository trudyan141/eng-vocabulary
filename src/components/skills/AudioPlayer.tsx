'use client';
import LessonAudioPlayer from '@/components/ui/LessonAudioPlayer';
import { useTTS } from '@/hooks/useTTS';
import { useSettings } from '@/hooks/useSettings';
import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react';

export interface LessonPlaybackHandle {replay:()=>void}
export default function AudioPlayer({script,onPlaying,ref}:{script:string;onPlaying?:(playing:boolean)=>void;ref?:Ref<LessonPlaybackHandle>}) {
  const {settings,loading:settingsLoading}=useSettings();
  const {playing:ttsPlaying,loading,error,speak,stop}=useTTS();
  const [rateOverride,setRate]=useState<number|null>(null),[notice,setNotice]=useState('Bấm nghe để phát câu mẫu.');
  const rate=rateOverride ?? settings.tts.speed ?? 1;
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
  useImperativeHandle(ref,()=>({replay:()=>play(rate)}));
  return <LessonAudioPlayer phase={playing?'playing':pending?'loading':'idle'} voice={settings.tts.selectedVoice} provider={settings.tts.provider} rate={rate} rates={[...new Set([.8,1,1.25,rate])].sort((a,b)=>a-b)} disabled={settingsLoading}
    status={error || (pending?'Đang chuẩn bị giọng đọc…':playing?'Đang phát câu mẫu…':notice)}
    onToggle={()=>{if(playing||pending){sequence.current++;stop();setNotice('Đã dừng. Bấm nghe để nghe lại.')}else play(rate)}}
    onRate={v=>{if(v===rate)return;setRate(v);if(playing||pending)play(v);else setNotice(`Đã chọn tốc độ ${v}×. Bấm nghe để phát.`)}}/>;
}
