import {skillsRequest} from '@/lib/learning/client';
import {validShadowAudioFeedback} from './validation';
import type {ShadowTake,ShadowAudioFeedback} from './types';
import {shadowGradingBlock,shadowSourceDecision} from './capture-policy';
export async function requestShadowAudioFeedback(take:ShadowTake,referenceText:string,consent:boolean,key:string,model:string,signal:AbortSignal,review=false):Promise<ShadowAudioFeedback>{
 if(!consent)throw new Error('Chưa đồng ý gửi bản thu đến Gemini.');
 if(!key.trim())throw new Error('Thêm Gemini key trong Cài đặt để chấm bản thu.');
 if(!(take.recording instanceof Blob)||!take.recording.size||take.recording.size>5*1024*1024||!take.recording.type.startsWith('audio/'))throw new Error('Cần bản thu hợp lệ. Hãy thu lại hoặc mở trên thiết bị ban đầu.');
 if(signal.aborted)throw new DOMException('Đã hủy chấm.','AbortError');
 const blocked=shadowGradingBlock(take);if(blocked&&!(review&&shadowSourceDecision(take)==='uncertain'))throw new Error(blocked);
 const binary=await take.recording.arrayBuffer();let text='';const bytes=new Uint8Array(binary);for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
 if(signal.aborted)throw new DOMException('Đã hủy chấm.','AbortError');
 const r=await skillsRequest('/api/shadowing/assess',{assessmentVersion:'speaking-assessment-1',subject:{feature:'shadowing',itemId:take.itemId,attemptId:take.id,submissionId:take.id},audio:btoa(text),mimeType:take.recording.type.split(';')[0],durationMs:(take.captureEnd??0)-(take.captureStart??0),referenceText,mode:take.mode==='retell'?'retell':'shadow',captureMode:take.captureMode,sourceCheck:take.sourceCheck,...(review?{sourceReview:'learner-confirmed'}:{}),consent:true},key,signal,100000,model);
 if(!validShadowAudioFeedback(r)||!['shadow-audio-4','shadow-audio-5'].includes((r as ShadowAudioFeedback).rubricVersion)||(r as ShadowAudioFeedback).model!==model)throw new Error('Kết quả chấm chưa hợp lệ. Thử lại với cùng bản thu.');
 if((r as ShadowAudioFeedback).assessment&&((r as ShadowAudioFeedback).assessment!.subject.attemptId!==take.id||(r as ShadowAudioFeedback).assessment!.subject.itemId!==take.itemId))throw new Error('Bấm Đánh giá lại với lượt hiện tại.');
 if((r as ShadowAudioFeedback).sourceReview!==(review?'learner-confirmed':undefined))throw new Error('Kết quả chưa khớp cách chấm bản thu. Thử lại.');
 return r as ShadowAudioFeedback;
}
