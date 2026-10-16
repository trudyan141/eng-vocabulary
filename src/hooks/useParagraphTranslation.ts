'use client';
import { useEffect, useMemo, useState } from 'react';
import { createAsyncCache } from '@/lib/async-cache';
import { translateToVietnamese } from '@/services/translation';
import { useSettings } from '@/hooks/useSettings';
export function useParagraphTranslation(text:string|undefined,enabled:boolean) {
  const {settings}=useSettings(),{geminiApiKey,geminiSkillsModel}=settings;
  const client=useMemo(()=>({cache:createAsyncCache<string>(100),config:{geminiApiKey,geminiSkillsModel}}),[geminiApiKey,geminiSkillsModel]);
  const [state,setState]=useState<{text:string;value:string|null;loading:boolean}>({text:'',value:null,loading:false});
  useEffect(()=>{
    if(!enabled||!text)return;
    const controller=new AbortController();
    const load=async()=>{setState({text,value:null,loading:true});try{const value=await client.cache.get(text,()=>translateToVietnamese(text,controller.signal,client.config));if(!controller.signal.aborted)setState({text,value,loading:false})}catch(e){if(!controller.signal.aborted)setState({text,value:e instanceof Error?e.message:'Chưa dịch được bằng Gemini. Tắt/bật Dịch để thử lại.',loading:false})}};
    void load();return()=>controller.abort();
  },[text,enabled,client]);
  const matches=enabled&&state.text===text;
  return {translation:matches?state.value:null,loading:Boolean(matches&&state.loading)};
}
