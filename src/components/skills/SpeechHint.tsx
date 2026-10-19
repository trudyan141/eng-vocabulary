'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Popup from '@/components/ui/Popup';
import {skillsRequest} from '@/lib/learning/client';
import {speechModelKey,validSpeechSample,validStoredSpeechModel} from '@/lib/learning/speech-hint';
import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import type {Exercise,SpeechItem,SpeechModel} from '@/lib/learning/types';
import AudioPlayer from './AudioPlayer';

export default function SpeechHint({open,onClose,item,exercise,apiKey,model,storedModel,authoredSample,onSave}:{open:boolean;onClose:()=>void;item:SpeechItem;exercise:Exercise;apiKey:string;model:string;storedModel?:SpeechModel;authoredSample?:string;onSave:(itemId:string,sample:SpeechModel,scope:string)=>Promise<void>}){
 const [sample,setSample]=useState(''),[error,setError]=useState(''),[retry,setRetry]=useState(0),[saveError,setSaveError]=useState(false),[saving,setSaving]=useState(false);
 const saved=useRef(storedModel),pending=useRef<SpeechModel|null>(null);
 const close=useCallback(()=>{if(!pending.current)setError('');onClose()},[onClose]);
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController(),scope=currentScope();let active=true;
  const hidden=()=>{if(document.hidden)close()};document.addEventListener('visibilitychange',hidden);
  const prepare=async()=>{
   const taskKey=await speechModelKey(exercise,item);if(!active)return;
   if(validStoredSpeechModel(saved.current)&&saved.current.taskKey===taskKey&&saved.current.level===exercise.difficulty&&validSpeechSample(saved.current.sample,item)){setSample(saved.current.sample);setError('');setSaveError(false);setSaving(false);return}
   let candidate=pending.current;
   if(!candidate||candidate.taskKey!==taskKey){
    const authored=validSpeechSample(authoredSample,item)?authoredSample:null;
    if(!authored&&!apiKey)throw new Error('Chưa có đoạn mẫu tiếng Anh cho câu này. Thêm Gemini key trong Cài đặt để tạo mẫu.');
    const data=authored?{sample:authored}:await skillsRequest('/api/skills/hint',{exerciseType:exercise.type,difficulty:exercise.difficulty,prompt:item.prompt,targetWords:item.targetWords,forbiddenWords:item.forbiddenWords},apiKey,controller.signal,35000,model);
    if(!active)return;
    if(!data||typeof data!=='object'||!('sample'in data)||!validSpeechSample(data.sample,item))throw new Error('Đoạn mẫu chưa phải câu trả lời tiếng Anh phù hợp. Thử tạo lại nhé.');
    candidate={version:'speech-model-2',taskKey,sample:data.sample,level:exercise.difficulty,source:authored?'curated':'ai',model:authored?'original-practice-bank':model,createdAt:Date.now()};pending.current=candidate;
   }
   if(!active)return;assertScopeWritable(scope);setSaving(true);
   try{await onSave(item.id,candidate,scope)}catch{if(active){setSample(candidate.sample);setSaving(false);setSaveError(true);setError('Đoạn mẫu chưa lưu được. Thử lưu lại để lần sau không cần tạo lại.')}return}
   saved.current=candidate;pending.current=null;if(active){setSample(candidate.sample);setSaving(false);setSaveError(false);setError('')}
  };
  void prepare().catch(e=>{if(active&&!controller.signal.aborted){setSaveError(false);setError(e instanceof Error?e.message:'Chưa tạo được đoạn mẫu. Thử lại nhé.')}});
  return()=>{active=false;controller.abort();document.removeEventListener('visibilitychange',hidden)};
 },[open,retry,apiKey,model,exercise,item,authoredSample,onSave,close]);
 return <Popup open={open} onClose={close} title="Đoạn nói mẫu">
  {sample?<><p className="listening-script" lang="en">{sample}</p><AudioPlayer script={sample}/><p>Thử đổi chi tiết để kể câu chuyện của bạn nhé.</p></>:!error?<p role="status">Đang chuẩn bị đoạn mẫu tiếng Anh…</p>:null}
  {saving?<p className="sr-only" role="status">Đang lưu đoạn mẫu…</p>:null}
  {error?<><p role="alert">{error}</p>{apiKey||saveError?<button type="button" className="club-button secondary" data-intent="secondary" disabled={saving} onClick={()=>{if(!saveError)setError('');setRetry(n=>n+1)}}>{saveError?'Thử lưu đoạn mẫu':'Thử tạo đoạn mẫu lại'}</button>:null}</>:null}
  {!apiKey&&!sample&&error?<Link href="/settings">Mở Cài đặt Gemini</Link>:null}
 </Popup>;
}
