'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Languages} from 'lucide-react';
import IconAction from '@/components/ui/IconAction';
import {translateToVietnamese,type TranslationSettings} from '@/services/translation';

type Props={options:string[];choice:number|null;disabled:boolean;onChoose:(index:number)=>void;settings:TranslationSettings;allowTranslation?:boolean;groupLabel?:string};
/** Keyed by question by the caller, so translations never leak into the next question. */
export default function ChoiceOptions({options,choice,disabled,onChoose,settings,allowTranslation=true,groupLabel="Chọn câu trả lời"}:Props) {
 return <div className="lesson-options" role="group" aria-label={groupLabel}>{options.map((option,index)=><ChoiceOption key={index} option={option} index={index} selected={choice===index} disabled={disabled} onChoose={()=>onChoose(index)} settings={settings} allowTranslation={allowTranslation}/>)}</div>;
}
function ChoiceOption({option,index,selected,disabled,onChoose,settings,allowTranslation}:{option:string;index:number;selected:boolean;disabled:boolean;onChoose:()=>void;settings:TranslationSettings;allowTranslation:boolean}) {
 const [expanded,setExpanded]=useState(false),[translation,setTranslation]=useState(''),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const request=useRef<AbortController|null>(null),translationId=useId();
 useEffect(()=>()=>request.current?.abort(),[]);
 async function translate(){
  request.current?.abort();setExpanded(true);setError('');setLoading(false);
  if(translation)return;
  if(!settings.geminiApiKey?.trim()){setError('Thêm Gemini API key trong Cài đặt để dịch lựa chọn.');return}
  const controller=new AbortController();request.current=controller;setLoading(true);
  try{const value=await translateToVietnamese(option,controller.signal,settings);if(!controller.signal.aborted)setTranslation(value)}
  catch(cause){if(!controller.signal.aborted)setError(cause instanceof Error?cause.message:'Chưa dịch được. Thử lại nhé.')}
  finally{if(!controller.signal.aborted)setLoading(false)}
 }
 return <div className="lesson-option-row" data-translation={allowTranslation}>
  <div className="lesson-option-content">
   <button type="button" data-intent="secondary" className="lesson-option-choice" disabled={disabled} aria-pressed={selected} onClick={onChoose}><span className="lesson-option-letter">{String.fromCharCode(65+index)}. </span><span className="lesson-option-copy"><span lang="en">{option}</span><span id={translationId} hidden={!expanded} className="lesson-option-translation" lang="vi" role="status" aria-live="polite">{loading?'Đang dịch…':translation}</span></span></button>
   {expanded&&error?<div className="lesson-option-message"><p role="alert">{error}</p><button type="button" data-intent="ghost" onClick={()=>void translate()}>Thử dịch lại</button></div>:null}
  </div>
  {allowTranslation?<IconAction label={`Dịch lựa chọn ${String.fromCharCode(65+index)} sang tiếng Việt`} tone="translation" aria-expanded={expanded} aria-controls={translationId} onClick={()=>{if(expanded){request.current?.abort();setExpanded(false);setLoading(false)}else void translate()}}><Languages size={20} aria-hidden="true"/></IconAction>:null}
 </div>;
}
