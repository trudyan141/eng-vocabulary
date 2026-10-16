import { NextResponse } from 'next/server';
import { LearningError } from './errors';
import { providerError, lowLatencyThinking } from './provider.server';
import { readEventStream, partialReply } from '@/lib/speaking-stream';
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export async function streamSpeakingReply(prompt:string,key:string,model:string,signal:AbortSignal,system:string) {
  if(!key.trim())throw new LearningError('missing_key','Thêm Gemini key trong Cài đặt để trò chuyện.',401);
  const owner=new AbortController(),bounded=AbortSignal.any([signal,owner.signal,AbortSignal.timeout(30000)]);
  let upstream:Response;
  try{upstream=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,{method:'POST',signal:bounded,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:512,...lowLatencyThinking(model),responseMimeType:'application/json',responseJsonSchema:{type:'object',required:['aiMessage','objectiveIds','sessionComplete'],properties:{sessionComplete:{type:'boolean'},aiMessage:{type:'string'},objectiveIds:{type:'array',items:{type:'string'},maxItems:5}}}}})})}catch{throw new LearningError(signal.aborted?'cancelled':'network','Chưa kết nối được Gemini. Bạn có thể thử lại.',signal.aborted?499:502)}
  if(!upstream.ok){if(upstream.status===429)throw new LearningError('quota','Đã tới giới hạn dịch vụ. Chờ rồi thử lại.',429);throw await providerError(upstream,model)}
  const encoder=new TextEncoder();
  return new NextResponse(new ReadableStream({async start(controller){
    const send=(v:unknown)=>{if(!owner.signal.aborted)controller.enqueue(encoder.encode(`data: ${JSON.stringify(v)}\n\n`))};
    let raw='',last='';
    try{for await(const event of readEventStream(upstream)){
      if(!obj(event)||!Array.isArray(event.candidates))continue;
      for(const candidate of event.candidates){if(!obj(candidate)||!obj(candidate.content)||!Array.isArray(candidate.content.parts))continue;for(const part of candidate.content.parts){if(obj(part)&&part.thought!==true&&typeof part.text==='string')raw+=part.text}}
      if(raw.length>20000)throw new LearningError('invalid_content','Phản hồi quá dài. Thử lại.',422);
      const text=partialReply(raw);if(text.length>2000)throw new LearningError('invalid_content','Phản hồi quá dài. Thử lại.',422);
      if(text&&text!==last){last=text;send({type:'delta',text})}
    }
    const value:unknown=JSON.parse(raw);
    if(!obj(value)||(value.sessionComplete !== undefined && typeof value.sessionComplete !== 'boolean')||typeof value.aiMessage!=='string'||!value.aiMessage.trim()||value.aiMessage.length>2000||!Array.isArray(value.objectiveIds)||value.objectiveIds.length>5||!value.objectiveIds.every(x=>typeof x==='string'))throw new LearningError('invalid_content','Phản hồi AI chưa đúng định dạng. Thử lại.',422);
    send({type:'complete',aiMessage:value.aiMessage,suggestions:[],objectiveIds:[...new Set(value.objectiveIds)],...(value.sessionComplete !== undefined ? {sessionComplete:value.sessionComplete} : {})});
    }catch(e){const error=e instanceof LearningError?e:new LearningError('provider',bounded.aborted?'Phản hồi bị gián đoạn. Thử lại.':'Chưa nhận đủ phản hồi. Thử lại.',502);send({type:'error',error:error.message,code:error.code})}
    finally{if(!owner.signal.aborted)controller.close()}
  },cancel(){owner.abort()}}),{headers:{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'}});
}
