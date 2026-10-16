'use client';
import {useEffect,useRef} from 'react';
import type {ReadingActivity,ReadingRecord,ReadingSession} from '@/lib/reading/types';
export function useReadingActivity(commit:(op:(r:ReadingRecord,s:ReadingSession)=>void)=>Promise<ReadingRecord>,kind:ReadingActivity['kind'],enabled:boolean){
 const current=useRef({commit,kind,enabled});
 const flushRef=useRef<(()=>void)|null>(null),modeRef=useRef<(()=>void)|null>(null);
 useEffect(()=>{flushRef.current?.();current.current={commit,kind,enabled};modeRef.current?.()},[commit,kind,enabled]);
 useEffect(()=>{
  let last=Date.now(),interaction=last,visible=!document.hidden&&document.hasFocus();let mode=current.current.kind;
  const flush=()=>{const now=Date.now(),end=Math.min(now,interaction+60000);if(visible&&current.current.enabled&&end>last){const start=Math.max(last,end-15000);void current.current.commit((_,s)=>{const boundedEnd=Math.min(end,s.endedAt??end);if(boundedEnd>start)s.activity.push({id:crypto.randomUUID(),start,end:boundedEnd,kind:mode})}).catch(()=>{})}last=now;mode=current.current.kind;visible=!document.hidden&&document.hasFocus()};
  flushRef.current=flush;modeRef.current=()=>{mode=current.current.kind};
  const active=()=>{interaction=Date.now()};const visibility=()=>flush();
  const tick=setInterval(flush,15000);
  document.addEventListener('pointerdown',active,true);document.addEventListener('keydown',active,true);document.addEventListener('scroll',active,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',visibility);window.addEventListener('focus',visibility);
  return()=>{flush();flushRef.current=null;modeRef.current=null;clearInterval(tick);document.removeEventListener('pointerdown',active,true);document.removeEventListener('keydown',active,true);document.removeEventListener('scroll',active,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',visibility);window.removeEventListener('focus',visibility)};
 },[]);
}
