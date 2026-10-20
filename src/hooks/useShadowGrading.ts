'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {requestShadowAudioFeedback} from '@/lib/shadowing/audio-assessment';
import {currentScope} from '@/lib/cloud/scope';
import type {ShadowAudioFeedback,ShadowTake} from '@/lib/shadowing/types';
import {shadowGradingBlock,shadowSourceDecision} from '@/lib/shadowing/capture-policy';
type GradeState={phase:'pending'|'error';message:string;needsSave?:boolean};
interface Options {sessionKey:string;enabled:boolean;auto?:boolean;takes:ShadowTake[];script:string;apiKey:string;model:string;onFeedback:(takeId:string,feedback:ShadowAudioFeedback)=>Promise<void>}
/** One request at a time. Renders/metadata saves never resend an attempted take. */
export function useShadowGrading({sessionKey,enabled,auto=true,takes,script,apiKey,model,onFeedback}:Options){
 const [states,setStates]=useState<Record<string,GradeState>>({});
 const staged=useRef(new Map<string,ShadowAudioFeedback>());
 const mountedAt=useRef(Date.now());
 const attempted=useRef(new Set<string>()),request=useRef<{id:string;controller:AbortController}|null>(null),alive=useRef(false),epoch=useRef(0);
 const cancel=useCallback((takeId?:string)=>{const active=request.current;if(!active||takeId&&active.id!==takeId)return;active.controller.abort();if(alive.current)setStates(old=>({...old,[active.id]:{phase:'error',message:'Đã dừng chấm. Bạn có thể thử lại.'}}));},[]);
 useEffect(()=>{alive.current=true;const sessionEpoch=epoch.current;const hidden=()=>{if(document.hidden)cancel()};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')cancel()};document.addEventListener('visibilitychange',hidden);document.addEventListener('keydown',escape);return()=>{cancel();alive.current=false;epoch.current=sessionEpoch+1;request.current?.controller.abort();request.current=null;document.removeEventListener('visibilitychange',hidden);document.removeEventListener('keydown',escape)}},[sessionKey,cancel]);
 const grade=useCallback(async(take:ShadowTake,review=false,referenceText=script)=>{
  if(!enabled||request.current||!(take.recording instanceof Blob)||shadowGradingBlock(take)&&!(review&&shadowSourceDecision(take)==='uncertain'))return;
  const controller=new AbortController(),ticket=epoch.current,owner=currentScope(),active={id:take.id,controller};
  attempted.current.add(sessionKey+':'+take.id);request.current=active;
  setStates(old=>({...old,[take.id]:{phase:'pending',message:'Gemini đang chấm…'}}));
  let received=false;
  const valid=()=>alive.current&&!controller.signal.aborted&&ticket===epoch.current&&owner===currentScope();
  try{
   // The learner's recording action authorizes immediate grading; no extra modal.
   const feedback=staged.current.get(take.id)||await requestShadowAudioFeedback(take,referenceText,true,apiKey,model,controller.signal,review);staged.current.set(take.id,feedback);
   if(!valid())return;
   received=true;await onFeedback(take.id,feedback);staged.current.delete(take.id);
   if(valid())setStates(old=>{const next={...old};delete next[take.id];return next});
  }catch(error){if(valid())setStates(old=>({...old,[take.id]:{phase:'error',message:error instanceof Error?error.message:'Bấm Đánh giá lại với bản thu này.',needsSave:received}}));}
  finally{if(request.current===active){request.current=null;if(alive.current)setStates(old=>({...old}));}}
 },[enabled,apiKey,model,sessionKey,script,onFeedback]);
 useEffect(()=>{
  const candidate=auto&&enabled&&apiKey.trim()?takes.find(t=>t.recording instanceof Blob&&!shadowGradingBlock(t)&&!t.audioFeedback&&t.at>=mountedAt.current-1000&&!attempted.current.has(sessionKey+':'+t.id)):undefined;
  if(!candidate||request.current||typeof document!=='undefined'&&document.hidden)return;
  let active=true;void Promise.resolve().then(()=>{if(active)void grade(candidate)});return()=>{active=false};
 },[enabled,auto,apiKey,takes,sessionKey,grade,states]);
 return {states,pending:takes.some(t=>states[t.id]?.phase==='pending'),retry:grade,cancel};
}
