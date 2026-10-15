import {isTextGenerationModel} from '@/constants/skills-models';
import {NextResponse} from 'next/server';
import {boundedBody,generateJSON,requestKey,requestModel,providerError} from '@/lib/learning/provider.server';
import {failure,LearningError} from '@/lib/learning/errors';
import {object} from '@/lib/learning/schema';
export const maxDuration=30;
export async function POST(request:Request){
 try{
  const key=requestKey(request).trim(),model=requestModel(request),body=await boundedBody(request);
  if(!key)throw new LearningError('missing_key','Nhập Gemini key vào ô ẩn trước khi kiểm tra.',401);
  const signal=AbortSignal.any([request.signal,AbortSignal.timeout(20000)]);
  if(object(body)&&body.mode==='test'){
   const result=await generateJSON('Connection test only. Return {"ok":true}. No learner data.',key,signal,{type:'object',properties:{ok:{type:'boolean'}},required:['ok']},15000,model);
   if(!object(result)||result.ok!==true)throw new LearningError('invalid_content','Model phản hồi nhưng chưa đúng JSON yêu cầu.',422);
   return NextResponse.json({success:true,model,message:`Đã thử thành công ${model}. Key và JSON có cấu trúc hoạt động.`},{headers:{'Cache-Control':'no-store'}});
  }
  const models:string[]=[];let pageToken='';let truncated=false;
  for(let page=0;page<10;page++){
   const url=new URL('https://generativelanguage.googleapis.com/v1beta/models');url.searchParams.set('pageSize','1000');if(pageToken)url.searchParams.set('pageToken',pageToken);
   const response=await fetch(url,{headers:{'x-goog-api-key':key},signal,cache:'no-store'});
   if(!response.ok){if(response.status===429)throw new LearningError('quota','Dịch vụ đang giới hạn lượt kiểm tra. Thử lại sau.',429);throw await providerError(response,model)}
   const data:unknown=await response.json();
   if(object(data)&&Array.isArray(data.models))for(const item of data.models){if(!object(item)||!Array.isArray(item.supportedGenerationMethods)||!item.supportedGenerationMethods.includes('generateContent')||typeof item.name!=='string')continue;const name=item.name.replace(/^models\//,'');if(isTextGenerationModel(name))models.push(name)}
   pageToken=object(data)&&typeof data.nextPageToken==='string'?data.nextPageToken:'';if(!pageToken)break;if(page===9)truncated=true;
  }
  const unique=[...new Set(models)];
  return NextResponse.json({success:true,model,models:unique,available:unique.includes(model),truncated,message:truncated?'Đã tải một phần danh sách model tạo văn bản. Dùng Thử model để xác nhận model bạn chọn.':'Đã tải các model tạo văn bản mà key liệt kê. Chọn model rồi bấm Thử model để kiểm tra tạo nội dung.'},{headers:{'Cache-Control':'no-store'}});
 }catch(e){const error=failure(e);return NextResponse.json({error:{code:error.code,message:error.message}},{status:error.status})}
}
