import type {AssessmentRequest} from './types';
import type {SpeakingAssessment} from './types';
function canonical(value:unknown):string {
 if(Array.isArray(value))return `[${value.map(v=>canonical(v??null)).join(',')}]`;
 if(value&&typeof value==='object')return `{${Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
 return JSON.stringify(typeof value==='string'?value.normalize('NFC').replace(/\r\n?/g,'\n'):value);
}
export async function digestBytes(bytes:Uint8Array){const copy=new Uint8Array(bytes);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',copy))).map(b=>b.toString(16).padStart(2,'0')).join('')}
export async function recapHash(results:SpeakingAssessment[]){return digestBytes(new TextEncoder().encode(canonical(results.map(r=>({resultId:r.resultId,inputHash:r.inputHash})))))}
export async function assessmentInputHash(input:Omit<AssessmentRequest,'inputHash'>|AssessmentRequest,model:string):Promise<string>{
 const audios=input.audio?(Array.isArray(input.audio)?input.audio:[input.audio]):[];
 const audio=await Promise.all(audios.map(async a=>({takeId:a.takeId,mimeType:a.mimeType,durationMs:a.durationMs,digest:await digestBytes(Uint8Array.from(atob(a.data),c=>c.charCodeAt(0)))})));
 return digestBytes(new TextEncoder().encode(canonical({version:'speaking-input-1',subject:input.subject,task:input.task,source:input.source,transcript:input.transcript,transcriptEdited:input.transcriptEdited,audio,model})));
}
