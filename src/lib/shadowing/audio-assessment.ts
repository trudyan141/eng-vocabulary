import {skillsRequest} from '@/lib/learning/client';
import {validShadowAudioFeedback} from './validation';
import type {ShadowTake,ShadowAudioFeedback} from './types';
export async function requestShadowAudioFeedback(take:ShadowTake,referenceText:string,consent:boolean,key:string,model:string,signal:AbortSignal):Promise<ShadowAudioFeedback>{
 if(!consent)throw new Error('Chưa đồng ý gửi bản thu đến Gemini.');
 if(!key.trim())throw new Error('Thêm Gemini key trong Cài đặt để chấm bản thu.');
 if(!(take.recording instanceof Blob)||!take.recording.size||take.recording.size>5*1024*1024||!take.recording.type.startsWith('audio/'))throw new Error('Cần bản thu hợp lệ. Hãy thu lại hoặc mở trên thiết bị ban đầu.');
 if(signal.aborted)throw new DOMException('Đã hủy chấm.','AbortError');
 const binary=await take.recording.arrayBuffer();let text='';const bytes=new Uint8Array(binary);for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
 if(signal.aborted)throw new DOMException('Đã hủy chấm.','AbortError');
 const r=await skillsRequest('/api/shadowing/assess',{audio:btoa(text),mimeType:take.recording.type.split(';')[0],durationMs:(take.captureEnd??0)-(take.captureStart??0),referenceText,mode:take.mode==='retell'?'retell':'shadow',consent:true},key,signal,52000,model);
 if(!validShadowAudioFeedback(r)||(r as ShadowAudioFeedback).rubricVersion!=='shadow-audio-4'||(r as ShadowAudioFeedback).model!==model)throw new Error('Kết quả chấm chưa hợp lệ. Thử lại với cùng bản thu.');
 return r as ShadowAudioFeedback;
}
