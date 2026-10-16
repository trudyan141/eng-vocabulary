import { fetchJSON } from '@/lib/http';
import { sha256,materialForStory,countReadingWords } from '@/lib/reading/blocks';
import { parseReadingSpec } from '@/lib/reading/spec';
import { parseGeneratedReadingStory } from '@/lib/reading-response';
import { calculateTargetWordCount } from '@/types/reading';
import type { ReadingSpec } from '@/lib/reading/types';
import type { TranslationSettings } from './translation';
import { claimReadingLease,getReadingLease,renewReadingLease,saveStagedReading,updateReadingJob,type SessionFence } from './readingLearningStorage';
import { loadReadingStory } from './readingStorage';
export class ReadingRequestError extends Error {constructor(message:string,readonly retryAfter?:number){super(message)}}
const pause=(signal:AbortSignal)=>new Promise<void>((resolve,reject)=>{const done=()=>{signal.removeEventListener('abort',abort);resolve()};const timer=setTimeout(done,250);const abort=()=>{clearTimeout(timer);signal.removeEventListener('abort',abort);reject(signal.reason)};signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort()});
export async function generateReading(specInput:ReadingSpec,settings:TranslationSettings,signal:AbortSignal,owner:string,nonce='',onPhase:(phase:string)=>void=()=>{}){
 const spec=parseReadingSpec(specInput);signal.throwIfAborted();
 const specHash=await sha256(JSON.stringify({spec,model:settings.geminiSkillsModel||'',nonce}));const id=`material:${specHash}`;
 const existing=await getReadingLease(id);if(existing?.state==='ready'&&Date.now()-existing.updatedAt<60000&&existing.storyId){const story=loadReadingStory(existing.storyId);if(story)return story}
 const claim=await claimReadingLease(id,owner,'material-job',existing?.state==='ready',Date.now(),{specHash,model:settings.geminiSkillsModel});
 if(!claim.acquired){onPhase('Bài này đang được tạo ở cửa sổ khác…');const until=Date.now()+65000;while(Date.now()<until){await pause(signal);const job=await getReadingLease(id);if(job?.state==='ready'&&job.storyId){const story=loadReadingStory(job.storyId);if(story)return story}if(!job||job.state==='cancelled'||job.leaseUntil<Date.now())break}throw Error('Yêu cầu ở cửa sổ khác chưa hoàn tất. Chọn Thử lại để tiếp tục.')}
 const fence:SessionFence={id,owner,epoch:claim.lease.epoch};const local=new AbortController();const bounded=AbortSignal.any([signal,local.signal,AbortSignal.timeout(55000)]);
 const heartbeat=setInterval(()=>{void renewReadingLease(fence).then(ok=>{if(!ok)local.abort()}).catch(()=>local.abort())},15000);
 try{
  if(claim.lease.state==='staged'&&claim.lease.stagedStory){onPhase('Đang lưu lại bài đã tạo…');return await saveStagedReading(fence)}
  onPhase('Đang tạo bài đọc…');
  const {response,data}=await fetchJSON<{success:boolean;story:unknown;error?:string;retryAfter?:number}>('/api/reading/generate',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':settings.geminiApiKey||'','x-gemini-model':settings.geminiSkillsModel||''},body:JSON.stringify({schemaVersion:1,requestId:crypto.randomUUID(),mode:spec.format,studyMode:spec.studyMode,cefrLevel:spec.cefrLevel,duration:spec.durationMinutes,topic:spec.topic,prompt:spec.extraInstructions}),signal:bounded},55000);
  bounded.throwIfAborted();if(!response.ok||!data.success)throw new ReadingRequestError(data.error||'Chưa tạo được bài đọc. Giữ lựa chọn và thử lại.',response.status===429&&Number.isFinite(data.retryAfter)?data.retryAfter:undefined);
  const story=parseGeneratedReadingStory(data.story,spec.format),material=await materialForStory(story),words=countReadingWords(material),target=calculateTargetWordCount(spec.cefrLevel,spec.durationMinutes);
  if(!story.readingSpec||JSON.stringify(parseReadingSpec(story.readingSpec))!==JSON.stringify(spec)||story.materialSource!=='ai'||story.actualWordCount!==words||story.contentHash!==material.contentHash||story.cefrLevel!==spec.cefrLevel||story.duration!==spec.durationMinutes||words<target*.7||words>target*1.3||story.contentHash&&story.contentHash!==material.contentHash)throw Error('Bài trả về chưa khớp lựa chọn hoặc độ dài. Hãy thử tạo lại.');
  bounded.throwIfAborted();await updateReadingJob(fence,{state:'staged',stagedStory:story,contentHash:material.contentHash});
  bounded.throwIfAborted();onPhase('Đang lưu bài và lịch sử…');return await saveStagedReading(fence);
 }catch(error){if(signal.aborted||local.signal.aborted){const job=await getReadingLease(fence.id);if(job?.state!=='staged')await updateReadingJob(fence,{state:'cancelled'}).catch(()=>{})}if(error instanceof DOMException&&error.name==='TimeoutError')throw Error('Tạo bài quá lâu. Giữ lựa chọn và thử lại khi mạng ổn định.');throw error}finally{clearInterval(heartbeat);await renewReadingLease(fence,true).catch(()=>{})}
}
export async function recoverReadingJob(id:string,owner:string,signal?:AbortSignal){signal?.throwIfAborted();const job=await getReadingLease(id);if(!job?.stagedStory)throw Error('Chưa có bài cần lưu lại.');const claim=await claimReadingLease(id,owner,'material-job',true);const fence={id,owner,epoch:claim.lease.epoch};signal?.throwIfAborted();return saveStagedReading(fence)}
