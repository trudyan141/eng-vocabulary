import {skillsRequest} from '@/lib/learning/client';
import {assessSpeakingAudio} from '@/lib/speaking-audio-assessment';
import type {ShadowTake,ShadowAudioFeedback} from './types';
export async function requestShadowAudioFeedback(take:ShadowTake,referenceText:string,consent:boolean,key:string,model:string,signal:AbortSignal):Promise<ShadowAudioFeedback>{
 if(!consent)throw new Error('Chưa đồng ý gửi bản thu đến Gemini.');
 if(!(take.recording instanceof Blob)||take.quality!=='signal-present')throw new Error('Cần bản thu có tín hiệu giọng rõ; hãy thu lại với tai nghe.');
 const audio=take.recording;
 const outcome=await assessSpeakingAudio({audio,referenceText,consentToProcess:consent,locale:'en-US',task:'scripted'},signal,{assess:async()=>{
  const binary=await audio.arrayBuffer();let text='';const bytes=new Uint8Array(binary);for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const r=await skillsRequest('/api/shadowing/assess',{audio:btoa(text),mimeType:audio.type.split(';')[0],durationMs:(take.captureEnd||0)-(take.captureStart||0),referenceText,consent:true},key,signal,35000,model) as ShadowAudioFeedback&{quality:'usable'|'insufficient'};
  if(!['usable','insufficient'].includes(r.quality)||r.rubricVersion!=='qualitative-audio-1'||typeof r.reason!=='string'||r.reason.length>3000||r.pronunciation!==null||r.fluency!==null||r.prosody!==null||!r.model||!Number.isFinite(r.assessedAt))throw new Error('Kết quả nhận xét chưa hợp lệ.');
  return {...r,status:'assessed',source:'audio'};
 }});
 if(outcome.status==='unavailable')throw new Error(outcome.reason);
 return {provider:outcome.provider,model:outcome.model,assessedAt:outcome.assessedAt,reason:outcome.reason,pronunciation:null,fluency:null,prosody:null,rubricVersion:'qualitative-audio-1'};
}
