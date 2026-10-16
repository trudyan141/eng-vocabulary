import {withModelFallback} from './model-fallback';
import { fetchJSON } from '@/lib/http';
import { validateTranslation } from '@/lib/translation-response';
import { getSettings } from '@/services/storage';
import type { AppSettings } from '@/types';
export type TranslationSettings=Pick<AppSettings,'geminiApiKey'|'geminiSkillsModel'>;
export interface TranslationResult {text:string;translation:string}
async function translateAttempt(texts:string[],signal?:AbortSignal,config?:TranslationSettings) {
  signal?.throwIfAborted();
  const settings=config??await getSettings();
  signal?.throwIfAborted();
  const {response,data}=await fetchJSON<{translations?:unknown;translated?:unknown;error?:string}>('/api/translate',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-api-key':settings.geminiApiKey||'','x-gemini-model':settings.geminiSkillsModel||''},body:JSON.stringify(texts.length===1?{text:texts[0],from:'en',to:'vi'}:{texts,from:'en',to:'vi'}),signal},35000);
  if(!response.ok)throw new Error(typeof data?.error==='string'?data.error:'Chưa dịch được bằng Gemini. Thử lại.');
  if(texts.length===1&&data.translated!==undefined)return [validateTranslation(data.translated,texts[0])];
  if(!Array.isArray(data.translations)||data.translations.length!==texts.length)throw new Error('Bản dịch chưa đúng định dạng.');
  return data.translations.map((v,i)=>validateTranslation(v,texts[i]));
}
async function translate(texts:string[],signal?:AbortSignal,config?:TranslationSettings){
 const settings=config??await getSettings();
 return withModelFallback(settings,model=>translateAttempt(texts,signal,{...settings,geminiSkillsModel:model}),signal);
}
/** Selected Gemini model first, then configured/discovered text models on invalid or missing data. */
export async function translateToVietnamese(text:string,signal?:AbortSignal,config?:TranslationSettings):Promise<string> {return (await translate([text],signal,config))[0]}
export const translateWordToVietnamese=translateToVietnamese;
export async function translateBatch(texts:string[],signal?:AbortSignal,config?:TranslationSettings):Promise<Map<string,string>> {
  if(!texts.length)return new Map();
  const unique=[...new Set(texts)],values=await translate(unique,signal,config);
  return new Map(unique.map((t,i)=>[t,values[i]]));
}
