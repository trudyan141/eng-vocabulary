import {skillsRequest} from '@/lib/learning/client';
import {assessmentInputHash} from './hashing';
import {assertAssessment,record} from './validation';
import type {AssessmentRequest,AssessmentSubject,SpeakingAssessment} from './types';
export async function audioAttachment(audio:Blob,takeId:string,durationMs:number){
 if(!audio.size||audio.size>5*1024*1024||!audio.type.startsWith('audio/'))throw new Error('Hãy thu lại bản nói để đánh giá.');
 const bytes=new Uint8Array(await audio.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return {takeId,mimeType:audio.type.split(';')[0],data:btoa(binary),durationMs};
}
export async function makeAssessmentRequest(input:{subject:AssessmentSubject;task:Record<string,unknown>;transcript?:string;transcriptEdited?:boolean;audio?:Blob;takeId?:string;durationMs?:number},model:string):Promise<AssessmentRequest>{
 const audio=input.audio?await audioAttachment(input.audio,input.takeId||input.subject.submissionId,input.durationMs||0):undefined;
 const request:AssessmentRequest={assessmentVersion:'speaking-assessment-1',subject:input.subject,task:input.task,source:audio?'audio':'text',transcript:input.transcript||'',transcriptEdited:!!input.transcriptEdited,...(audio?{audio,consent:true}:{}),inputHash:''};
 request.inputHash=await assessmentInputHash(request,model);return request;
}
export function assessmentFromResponse(response:unknown,input:AssessmentRequest,model:string):SpeakingAssessment {
 const result=record(response)&&record(response.data)?response.data.assessment:record(response)?response.assessment:null;
 assertAssessment(result);
 if(result.inputHash!==input.inputHash||result.model!==model||JSON.stringify(result.subject)!==JSON.stringify(input.subject))throw new Error('Kết quả chưa khớp lượt hiện tại. Bấm Đánh giá lại.');return result;
}
export async function requestAssessment(path:string,input:AssessmentRequest,key:string,model:string,signal:AbortSignal,extra:Record<string,unknown>={}):Promise<SpeakingAssessment>{
 const response=await skillsRequest(path,{...extra,...input},key,signal,100000,model);return assessmentFromResponse(response,input,model);
}
