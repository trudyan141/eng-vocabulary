import type {CloudEntity} from './types';
import type {ProgressActivity} from './progress';
import {practiceActivity} from './progress';
import {getRawDB} from '@/services/storage';
import {currentScope} from './scope';
import {isTombstone} from '@/lib/reading/types';
import {sessionScore} from '@/lib/reading/progress';
import {restoreSpeaking} from '@/lib/speaking-learning';
import {parseDictationSession} from '@/lib/dictation/schema';
import type {PracticeDraft,StudyEvent} from './practice';
import type {ReadingStored} from '@/lib/reading/types';
import type {Attempt} from '@/lib/learning/types';

export interface TimelineRow extends ProgressActivity {scope:string;entityId:string;activityId:string}
export interface ActivityCursor {at:number;id:string}
export interface ActivityPage {rows:ProgressActivity[];next:ActivityCursor|null}
export function entityActivities(entity:CloudEntity):ProgressActivity[]{
 if(entity.deleted)return [];
 const value=entity.value;
 try{
  if(entity.kind==='events'){
   const e=value as StudyEvent;if(e.type==='active')return [];
   return [{id:`event:${e.id}`,feature:e.feature,title:e.type==='lookup'?`Đã tra: ${e.resourceId}`:e.type==='review'?'Đã ôn một thẻ':e.type==='pronunciation'?'Đã luyện phát âm':e.type==='answer'?'Đã kiểm tra bài viết':'Đã lưu từ',at:e.at,href:e.href||'/practice',completed:false,detail:e.type==='review'?'Tự đánh giá mức nhớ':e.type==='answer'&&e.score===null?'Chưa chấm được':'Hoạt động đã lưu'}];
  }
  if(entity.kind==='practice'){const r=value as PracticeDraft;return r.id.startsWith('cloze:')?[]:[practiceActivity(r)]}
  if(entity.kind==='news'){const r=value as {id:string;title:string;updatedAt:number;url:string;read:boolean};return [{id:r.id,feature:'reading-news',title:r.title,at:r.updatedAt,href:`/reading/today-news?article=${encodeURIComponent(r.url)}`,completed:false,detail:r.read?'Tự đánh dấu đọc xong':'Đang đọc · học tiếp'}]}
  if(entity.kind==='skillAttempts'){const a=value as Attempt;return [{id:a.id,feature:'skills',title:a.answers.some(x=>x.shadowing)?'Shadowing · Nói theo mẫu':'Bài Skills',at:a.updatedAt,href:`/skills/training?exerciseId=${encodeURIComponent(a.exerciseId)}`,completed:a.status==='completed',detail:a.status==='completed'?'Đã hoàn thành':'Đã luyện · có câu bỏ qua'}]}
  if(entity.kind==='readingLearning'){const r=value as ReadingStored;if(isTombstone(r))return [];return r.sessions.map(s=>{const score=sessionScore(r,s);return {id:s.id,feature:'reading',title:'Bài đọc đã luyện',at:s.endedAt||Math.max(s.startedAt,...s.answerEvents.map(e=>e.at)),href:`/reading/practice-reading?story=${encodeURIComponent(r.id)}`,completed:score.complete&&!s.questionFlags.some(f=>f.kind==='skipped'),detail:score.independentFirstPassPercent===null?'Có trợ giúp hoặc chưa đủ câu':`${score.independentFirstPassPercent}% lần đầu độc lập`}})}
  if(entity.kind==='local'&&entity.key.startsWith('roleplay_session_')){const s=restoreSpeaking(value);return [{id:s.id,feature:s.speakingType,title:s.scenario?.title||s.opinionQuestion?.topic||s.topic,at:s.completedAt||s.updatedAt,href:`/speaking/roleplay?session=${encodeURIComponent(s.id)}`,completed:Boolean(s.isCompleted&&s.completedAt&&s.learning.attempts.length),detail:`${s.learning.attempts.length} lượt trả lời · ${s.isCompleted?'Đã kết thúc':'Đang luyện'}`}]}
  if(entity.kind==='local'&&entity.key.startsWith('dictation_sessions_')){const s=parseDictationSession(value),checks=Object.values(s.learning?.attempts||{});return [{id:s.id,feature:'listening',title:s.title,at:Math.max(Date.parse(s.createdAt),...checks.map(a=>a.updatedAt)),href:`/listening/daily-dictation?session=${encodeURIComponent(s.id)}`,completed:checks.length===s.segments.length&&checks.every(a=>a.correct&&!a.skipped),detail:`${s.completedSegments.length}/${s.segments.length} câu · đúng lần đầu ${checks.filter(a=>a.first?.correct&&!a.first.assisted).length}`}]}
 }catch{/* Invalid legacy records remain recoverable in their canonical store. */}
 return [];
}
let refreshing:Promise<void>|null=null;
/** Backfill once with a cursor, then scan only entities changed since the last index refresh. */
export function refreshActivityTimeline():Promise<void>{
 if(refreshing)return refreshing;
 refreshing=refresh().finally(()=>{refreshing=null});return refreshing;
}
async function refresh(){
 const db=await getRawDB(),scope=currentScope(),tx=db.transaction(['cloudEntities','progressActivities','cloudMeta'],'readwrite');
 const marker=`activity-index-1:${scope}`,watermark=await tx.objectStore('cloudMeta').get(marker),started=Date.now();
 const entities=tx.objectStore('cloudEntities'),timeline=tx.objectStore('progressActivities');
 let cursor=watermark?await entities.index('by-scope-updated').openCursor(IDBKeyRange.bound([scope,Number(watermark.value)],[scope,Number.MAX_SAFE_INTEGER])):await entities.index('by-scope').openCursor(scope);
 while(cursor){
  const entity=cursor.value;
  for(const key of await timeline.index('by-entity').getAllKeys(entity.id))await timeline.delete(key);
  for(const activity of entityActivities(entity)){
   if(!Number.isFinite(activity.at)||activity.at<0)continue;
   if(entity.kind==='local'){
    const deletedKey=entity.key.startsWith('roleplay_session_')?`speaking_deleted_${activity.id}`:`dictation_deleted_${activity.id}`;
    const deleted=await entities.get(JSON.stringify([scope,'local',deletedKey]));if(deleted&&!deleted.deleted)continue;
   }
   await timeline.put({...activity,activityId:activity.id,id:JSON.stringify([scope,activity.id]),scope,entityId:entity.id});
  }
  if(entity.kind==='local'&&!entity.deleted&&/^(speaking|dictation)_deleted_/.test(entity.key)){
   const key=entity.key.replace(/^(speaking|dictation)_deleted_/,'');await timeline.delete(JSON.stringify([scope,key]));
  }
  cursor=await cursor.continue();
 }
 await tx.objectStore('cloudMeta').put({id:marker,value:started});await tx.done;
}
export async function pageActivities({since,feature='all',before,until=Date.now()+60000}:{since:number;feature?:string;before?:ActivityCursor|null;until?:number}):Promise<ActivityPage>{
 const db=await getRawDB(),scope=currentScope(),tx=db.transaction('progressActivities'),filtered=feature!=='all';
 const prefix=filtered?[scope,feature]:[scope];
 const range=IDBKeyRange.bound([...prefix,Math.max(0,since),''],[...prefix,before?.at??until,before?.id??'\uffff'],false,!!before);
 const index=tx.store.index(filtered?'by-scope-feature-at':'by-scope-at'),total=await index.count(range);
 const rows:ProgressActivity[]=[];let cursor=await index.openCursor(range,'prev'),last:ActivityCursor|null=null;
 while(cursor&&rows.length<5){const r=cursor.value;rows.push({id:r.activityId,feature:r.feature,title:r.title,at:r.at,href:r.href,completed:r.completed,detail:r.detail});last={at:r.at,id:r.id};if(rows.length<5)cursor=await cursor.continue()}
 await tx.done;return {rows,next:total>rows.length?last:null};
}
