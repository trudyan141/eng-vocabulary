import {isTextGenerationModel,modernSamplingModel} from '@/constants/skills-models';
import {LearningError} from './errors';import {object,text} from './schema';
export function requestModel(request:Request):string {
 const model=request.headers.get('x-gemini-model')||'';
 if(!isTextGenerationModel(model))throw new LearningError('configuration','Chọn model Gemini tạo văn bản trong Cài đặt; model TTS, Live hoặc hình ảnh không dùng để tạo bài.',422);
 return model;
}
/** Only documented model families get fast reasoning settings; never change the selected model. */
export function lowLatencyThinking(model:string):Record<string,unknown>{
 if(/^gemini-(?:3\.(?:1|5)-flash-lite(?:-|$)|3\.6-flash(?:-|$)|3-flash(?:-|$))/.test(model))return {thinkingConfig:{thinkingLevel:'minimal'}};
 if(/^gemini-(?:3\.8-flash|4-argon)(?:-|$)/.test(model))return {thinkingConfig:{thinkingLevel:'low'}};
 if(/^gemini-2\.5-flash(?:-lite)?(?:-|$)/.test(model))return {thinkingConfig:{thinkingBudget:0}};
 return {};
}
export async function providerError(response:Response,model=''):Promise<LearningError>{
 let details:unknown;try{details=await response.json()}catch{}
 const raw=object(details)&&object(details.error)?details.error:null;
 const message=raw&&typeof raw.message==='string'?raw.message:'';
 const reasons=raw&&Array.isArray(raw.details)?raw.details.filter(object).map(d=>d.reason).filter(v=>typeof v==='string'):[];
 if(response.status===401||/api key.*(?:not valid|invalid|expired|leaked)|invalid.*api key/i.test(message)||reasons.includes('API_KEY_INVALID')||reasons.includes('API_KEY_EXPIRED'))return new LearningError('invalid_key','Key bị dịch vụ từ chối. Nhập lại key trong Cài đặt.',401);
 if(/location.*not supported|unsupported.*location|region.*not supported/i.test(message))return new LearningError('permission','Dịch vụ chưa hỗ trợ khu vực truy cập của dự án/key này. Kiểm tra trong Google AI Studio.',403);
 if(/billing|paid tier|payment/i.test(message))return new LearningError('permission','Dịch vụ yêu cầu cấu hình thanh toán/hạn mức của dự án. Kiểm tra trong Google AI Studio.',403);
 if(/model.*(?:not found|not supported|not available)/i.test(message))return new LearningError('model',`Model ${model} chưa dùng được với key/API này. Chọn model khác trong Cài đặt.`,404);
 if(response.status===403)return new LearningError('permission','Key hoặc dự án chưa có quyền truy cập dịch vụ/model này. Kiểm tra giới hạn key và quyền API trong Google AI Studio.',403);
 if(response.status===404)return new LearningError('model',`Không truy cập được model ${model}. Kiểm tra và chọn model được key hỗ trợ trong Cài đặt.`,404);
 if(response.status===400&&/response.?format|response.?mime.?type|response.?json.?schema|response.?schema/i.test(message))return new LearningError('configuration',`API từ chối định dạng JSON của ${model}. Chọn một model khác và thử lại.`,400);
 if(response.status===400&&/mime.?type|inline.?data|unsupported.*audio/i.test(message))return new LearningError('configuration',`Định dạng âm thanh hoặc tệp gửi lên chưa được ${model} hỗ trợ.`,400);
 if(response.status===400){
  console.error('[Gemini 400]',model,message);
  const detail=message?` (${message.slice(0,160)})`:'';
  return new LearningError('configuration',`Dịch vụ từ chối cấu hình yêu cầu cho ${model}${detail}. Key chưa được xác định là sai. Dùng nút thử model trong Cài đặt.`,400);
 }
 return new LearningError('provider','Dịch vụ AI chưa sẵn sàng. Thử lại sau.',502);
}
/** REST schema format checked against official GenerateContent docs 2026-10-15. */
export async function generateJSON(prompt:string,key:string,signal:AbortSignal,schema:Record<string,unknown>,timeout=45000,model='',systemInstruction?:string,maxOutputTokens=10000,fastReasoning=false,inlineAudio?:{mimeType:string;data:string}|{mimeType:string;data:string}[]):Promise<unknown>{
 if(!key.trim())throw new LearningError('missing_key','Chưa có Gemini key. Thêm key trong Cài đặt hoặc dùng bài biên soạn.',401);
 if(!isTextGenerationModel(model))throw new LearningError('configuration','Chọn model Gemini trong Cài đặt trước khi dùng AI.',422);
 const bounded=AbortSignal.any([signal,AbortSignal.timeout(timeout)]);
 let legacyFormat=true;
 let useFastReasoning=fastReasoning;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:bounded,body:JSON.stringify({...(systemInstruction?{systemInstruction:{parts:[{text:systemInstruction}]}}:{}),contents:[{role:'user',parts:[{text:prompt},...(inlineAudio?(Array.isArray(inlineAudio)?inlineAudio:[inlineAudio]).map(audio=>({inlineData:audio})):[])]}],generationConfig:{...(useFastReasoning?lowLatencyThinking(model):{}),...(!modernSamplingModel(model)?{temperature:.55}:{}),maxOutputTokens,...(legacyFormat?{responseMimeType:'application/json',responseJsonSchema:schema}:{responseFormat:{text:{mimeType:'application/json',schema}}})}})});
   if(response.status===400&&attempt===0){
     const data:unknown=await response.clone().json().catch(()=>null);
     const message=object(data)&&object(data.error)&&typeof data.error.message==='string'?data.error.message:'';
     if(/unknown (?:name|field)[^\n]*response.?(?:json.?schema|mime.?type)|response.?(?:json.?schema|mime.?type)[^\n]*(?:not supported|unknown)/i.test(message)){
       legacyFormat=false;await response.body?.cancel();continue;
     }
     if(useFastReasoning&&/thinking/i.test(message)){
       useFastReasoning=false;await response.body?.cancel();continue;
     }
   }
   if([400,401,403,404].includes(response.status))throw await providerError(response,model);
   if(response.status===429){const raw=response.headers.get('Retry-After');const seconds=Number(raw);const retryAfter=raw?(Number.isFinite(seconds)?Date.now()+seconds*1000:Date.parse(raw)):Date.now()+60000;throw new LearningError('quota','Đã tới giới hạn dịch vụ. Chờ rồi thử lại.',429,Number.isFinite(retryAfter)?retryAfter:null)}
   if(!response.ok){if(response.status>=500&&attempt===0){await response.body?.cancel();continue}throw new LearningError('provider','Dịch vụ AI chưa sẵn sàng. Thử lại sau.',502)}
   const body=await response.text();if(body.length>1000000)throw new LearningError('invalid_content','Phản hồi AI quá lớn.',422);
   let envelope:unknown;try{envelope=JSON.parse(body)}catch{throw new LearningError('invalid_content','Phản hồi AI không phải JSON hợp lệ.',422)}
   if(!object(envelope)||!Array.isArray(envelope.candidates)||!object(envelope.candidates[0])||!object(envelope.candidates[0].content)||!Array.isArray(envelope.candidates[0].content.parts))throw new LearningError('invalid_content','AI chưa trả về nội dung dùng được.',422);
   const output=envelope.candidates[0].content.parts.filter(object).filter(p=>p.thought!==true).map(p=>typeof p.text==='string'?p.text:'').join('');
   if(!text(output,200000))throw new LearningError('invalid_content','Nội dung AI rỗng hoặc quá lớn.',422);
   try{return JSON.parse(output.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''))}catch{throw new LearningError('invalid_content','Không đọc được nội dung AI. Bạn có thể thử tạo lại.',422)}
  }catch(e){if(bounded.aborted)throw new LearningError(signal.aborted?'cancelled':'timeout',signal.aborted?'Đã huỷ yêu cầu.':'Dịch vụ phản hồi quá lâu. Bạn có thể thử lại.',signal.aborted?499:504);if(e instanceof LearningError)throw e;if(attempt===1)throw new LearningError('network','Không kết nối được dịch vụ. Kiểm tra mạng rồi thử lại.',502)}
 }
 throw new LearningError('provider','Không tạo được nội dung.',502);
}
export const requestKey=(request:Request)=>request.headers.get('x-gemini-api-key')||request.headers.get('x-gemini-key')||process.env.GEMINI_API_KEY||'';
export async function boundedBody(request:Request):Promise<unknown>{const raw=await request.text();if(raw.length>100000)throw new LearningError('invalid_content','Yêu cầu quá lớn.',413);try{return JSON.parse(raw)}catch{throw new LearningError('invalid_content','Yêu cầu không hợp lệ.',400)}}
