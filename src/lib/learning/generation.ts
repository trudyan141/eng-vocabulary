import {learningDB,getRecord} from './repository';import {base,contentKey,type Exercise,type Content,type Generation} from './types';import {assertContent} from './schema';import {LearningError} from './errors';import {skillsRequest} from './client';import {curatedContent} from './curated';
const running=new Map<string,{promise:Promise<Content>;signal:AbortSignal}>();
export async function claimGeneration(e:Exercise,owner:string,now=Date.now()):Promise<Generation|null>{
 const db=await learningDB(),tx=db.transaction(['skillGeneration','skillExercises'],'readwrite');const spec=await tx.objectStore('skillExercises').get(e.id);
 if(!spec||spec.specVersion!==e.specVersion||spec.profileRevisionId!==e.profileRevisionId){await tx.done;throw new LearningError('stale_revision','Thông số bài đã đổi. Quay lại lộ trình rồi mở lại.',409)}
 const store=tx.objectStore('skillGeneration'),id=contentKey(e),old=await store.get(id);
 if(old?.state==='running'&&old.leaseUntil>now){await tx.done;return null}
 const job:Generation={...base(id),exerciseId:e.id,specVersion:e.specVersion,profileRevisionId:e.profileRevisionId,state:'running',epoch:(old?.epoch||0)+1,owner,leaseUntil:now+60000,contentKey:null,error:null,retryAfter:null};await store.put(job);await tx.done;return job;
}
export async function finishGeneration(e:Exercise,job:Generation,content:Content){
 assertContent(content,e);const db=await learningDB(),tx=db.transaction(['skillGeneration','skillContents','skillExercises'],'readwrite');const current=await tx.objectStore('skillGeneration').get(job.id),spec=await tx.objectStore('skillExercises').get(e.id);
 if(!current||current.owner!==job.owner||current.epoch!==job.epoch||current.state!=='running'||!spec||spec.specVersion!==e.specVersion||spec.profileRevisionId!==e.profileRevisionId){await tx.done;throw new LearningError('stale_revision','Một yêu cầu mới đã thay bài này. Không ghi đè nội dung.',409)}
 const cached=await tx.objectStore('skillContents').get(content.id);if(!cached)await tx.objectStore('skillContents').put(content);
 await tx.objectStore('skillGeneration').put({...current,state:'ready',contentKey:content.id,leaseUntil:0,updatedAt:Date.now()});await tx.done;return cached||content;
}
function delay(signal:AbortSignal,ms:number){return new Promise<void>((resolve,reject)=>{if(signal.aborted){reject(new LearningError('cancelled','Đã huỷ tạo bài.',499));return}const abort=()=>{clearTimeout(timer);reject(new LearningError('cancelled','Đã huỷ tạo bài.',499))};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);signal.addEventListener('abort',abort,{once:true})})}
export type GenerationStage='opening'|'waiting'|'generating'|'validating'|'saving';
export interface GenerateOptions {onProgress?:(stage:GenerationStage)=>void;key?:string;model?:string;mode:'ai'|'curated';signal:AbortSignal;onState?:(s:string)=>void}
async function generate(e:Exercise,options:GenerateOptions):Promise<Content>{
 const cached=await getRecord('skillContents',contentKey(e));if(cached){assertContent(cached,e);return cached}
 const owner=crypto.randomUUID(),started=Date.now();let job:Generation|null=null;
 while(!job){if(options.signal.aborted)throw new LearningError('cancelled','Đã huỷ tạo bài.',499);const ready=await getRecord('skillContents',contentKey(e));if(ready){assertContent(ready,e);return ready}job=await claimGeneration(e,owner);if(!job){options.onProgress?.('waiting');options.onState?.('Một tab khác đang tạo bài. Đang chờ nội dung đã lưu…');if(Date.now()-started>65000)throw new LearningError('timeout','Bài đang được tạo ở tab khác. Bạn có thể quay lại sau.',504);await delay(options.signal,400)}}
 const held=job;const controller=new AbortController();const signal=AbortSignal.any([options.signal,controller.signal]);let lostLease=false;
 const heartbeat=setInterval(()=>{void(async()=>{const db=await learningDB(),tx=db.transaction('skillGeneration','readwrite'),store=tx.store,current=await store.get(held.id);if(current?.owner===owner&&current.epoch===held.epoch&&current.state==='running'){await store.put({...current,leaseUntil:Date.now()+60000});await tx.done}else{await tx.done;lostLease=true;controller.abort()}})().catch(()=>{lostLease=true;controller.abort()})},15000);
 try{
  options.onProgress?.('generating');
  options.onState?.(options.mode==='curated'?'Đang chuẩn bị bài biên soạn…':'Đang tạo bài theo mục tiêu của bạn…');
  let content:Content;
  if(options.mode==='curated')content=curatedContent(e);
  else{const data=await skillsRequest('/api/skills/generate',{exercise:e,mode:'ai'},options.key,signal,45000,options.model);if(!data||typeof data!=='object'||!('content'in data))throw new LearningError('invalid_content','Chưa có nội dung bài hợp lệ.',422);options.onProgress?.('validating');options.onState?.('Đang kiểm tra cấu trúc bài học…');assertContent(data.content,e);content=data.content}
  if(signal.aborted||lostLease)throw new LearningError(lostLease?'stale_revision':'cancelled','Yêu cầu đã bị huỷ hoặc đổi phiên.',409);
  options.onProgress?.('saving');options.onState?.('Đang lưu nội dung trên thiết bị…');
  return await finishGeneration(e,held,content);
 }catch(error){
  try{const db=await learningDB(),tx=db.transaction('skillGeneration','readwrite'),current=await tx.store.get(held.id);if(current?.owner===owner&&current.epoch===held.epoch)await tx.store.put({...current,state:signal.aborted?'cancelled':'failed',leaseUntil:0,error:error instanceof LearningError?error.code:'storage',retryAfter:error instanceof LearningError?error.retryAfter:null,updatedAt:Date.now()});await tx.done}catch{/* Original error still reaches UI; never claim ready. */}
  throw error;
 }finally{clearInterval(heartbeat)}
}
export function ensureContent(e:Exercise,options:GenerateOptions):Promise<Content>{
 const id=contentKey(e);const existing=running.get(id);if(existing){if(!existing.signal.aborted)return existing.promise;return existing.promise.catch(()=>null).then(()=>ensureContent(e,options))}
 const task=(async()=>{
  // Browser lock is an optimization; the IDB lease is also required for unsupported hosts.
  if(typeof navigator!=='undefined'&&navigator.locks)return navigator.locks.request(`learning:${id}`,{ifAvailable:true},()=>generate(e,options));
  return generate(e,options);
 })();running.set(id,{promise:task,signal:options.signal});void task.finally(()=>{if(running.get(id)?.promise===task)running.delete(id)}).catch(()=>{});return task;
}
