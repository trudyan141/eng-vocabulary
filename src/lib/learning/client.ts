import {LearningError} from './errors';import {object} from './schema';
export async function skillsRequest(path:string,body:unknown,key:string|undefined,signal:AbortSignal,timeout=45000,model?:string):Promise<unknown>{
 const bounded=AbortSignal.any([signal,AbortSignal.timeout(timeout)]);
 try{
  const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',...(key?{'x-gemini-api-key':key.trim()}:{}),...(model?{'x-gemini-model':model}:{})},body:JSON.stringify(body),signal:bounded});
  let data:unknown;try{data=await r.json()}catch{throw new LearningError('invalid_content','Dịch vụ trả về nội dung không hợp lệ.',502)}
  if(!r.ok){const error=object(data)&&object(data.error)?data.error:null;const code=error&&typeof error.code==='string'?error.code:'provider';const valid=['missing_key','invalid_key','permission','model','configuration','quota','timeout','cancelled','network','provider','invalid_content','stale_revision','storage'] as const;throw new LearningError(valid.find(v=>v===code)||'provider',error&&typeof error.message==='string'?error.message:'Chưa hoàn thành yêu cầu. Thử lại sau.',r.status,error&&typeof error.retryAfter==='number'?error.retryAfter:null)}
  return data;
 }catch(e){if(bounded.aborted)throw new LearningError(signal.aborted?'cancelled':'timeout',signal.aborted?'Đã huỷ yêu cầu.':'Yêu cầu quá lâu. Bạn có thể thử lại.',signal.aborted?499:504);if(e instanceof LearningError)throw e;throw new LearningError('network','Mất kết nối. Hãy thử lại khi có mạng.',502)}
}
