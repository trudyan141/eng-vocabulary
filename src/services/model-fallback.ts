import {DEFAULT_SKILLS_MODEL,isTextGenerationModel,modelSuggestions} from '@/constants/skills-models';
import type {AppSettings} from '@/types';
type Config=Pick<AppSettings,'geminiApiKey'|'geminiSkillsModel'>;
/** Try selected model first, then each text model once. Never persist credentials or payloads. */
export async function withModelFallback<T>(config:Config,attempt:(model:string)=>Promise<T>,signal?:AbortSignal,shouldFallback:(error:unknown)=>boolean=()=>true):Promise<T>{
 signal?.throwIfAborted();
 const first=isTextGenerationModel(config.geminiSkillsModel||'')?config.geminiSkillsModel!:DEFAULT_SKILLS_MODEL;
 let last:unknown;
 try{return await attempt(first)}catch(error){last=error;signal?.throwIfAborted();if(!shouldFallback(error))throw error}
 if(!config.geminiApiKey)throw last instanceof Error?last:new Error('Thêm Gemini key trong Cài đặt.');
 let available:string[]=[];
 try{
  const response=await fetch('/api/skills/connection',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-api-key':config.geminiApiKey,'x-gemini-model':first},body:JSON.stringify({mode:'list'}),signal:AbortSignal.any([AbortSignal.timeout(20000),...(signal?[signal]:[])])});
  if(response.ok){const data=await response.json();if(Array.isArray(data.models))available=data.models.filter((m:unknown):m is string=>typeof m==='string'&&isTextGenerationModel(m))}
 }catch{signal?.throwIfAborted()}
 for(const model of [...new Set([...available,...modelSuggestions([])])].filter(m=>m!==first)){
  signal?.throwIfAborted();
  try{return await attempt(model)}catch(error){last=error;signal?.throwIfAborted();if(!shouldFallback(error))throw error}
 }
 throw last instanceof Error?last:new Error('Đã thử hết model nhưng chưa có dữ liệu dùng được.');
}
