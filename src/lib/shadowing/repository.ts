import {base,type Exercise,type CEFRLevel,type Checkpoint,type Content,type Answer,type Attempt} from '@/lib/learning/types';
import {getRecord,putRecord,latestProfile,saveCheckpoint,commitAttempt} from '@/lib/learning/repository';
import {practiceProfile} from '@/lib/learning/curriculum';
import {assertContent} from '@/lib/learning/schema';
import {shadowPolicy} from './policy';
import {getDB,getRawDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import type {ShadowCheckpoint} from './types';
export const defaultShadowState: ShadowCheckpoint = {version:1,phase:'listen',showText:true,rate:1};
export async function createShadowExercise(topic:string,level:CEFRLevel,id:string,generationMode:'ai'|'curated'|'local-media'='ai'):Promise<Exercise>{
 const expectedScope=currentScope();const existing=await getRecord('skillExercises',id);assertScopeWritable(expectedScope);if(existing)return existing;
 if(!topic.trim()||topic.length>500)throw new Error('Nhập chủ đề ngắn, tối đa 500 ký tự.');
 const profile=await latestProfile()||await practiceProfile();const policy=shadowPolicy(profile,level);assertScopeWritable(expectedScope);
 return putRecord('skillExercises',{...base(id),generationMode,type:'shadow_master',difficulty:level,minutes:10,title:topic.trim(),topic:topic.trim(),target:'connected',wordIds:[],words:[],profileRevisionId:profile.id,roadmapId:null,revisionId:null,dayId:null,specVersion:3,shadowing:policy});
}
export async function resolveShadowExercise(params:URLSearchParams):Promise<Exercise>{
 const id=params.get('exerciseId');if(!id)throw new Error('Thiếu mã bài. Hãy chọn lại từ lịch sử hoặc lộ trình.');
 const e=await getRecord('skillExercises',id);if(!e||e.type!=='shadow_master')throw new Error('Không tìm thấy bài Shadowing.');
 if(e.roadmapId&&(['roadmapId','revisionId','dayId'] as const).some(k=>params.get(k)!==e[k]))throw new Error('Liên kết không khớp ngày học. Hãy mở lại từ lộ trình.');
 if(e.assessmentSlot)throw new Error('Khối này dành cho bài đánh giá. Hãy mở từ lộ trình.');return e;
}
export async function openShadowCheckpoint(exercise:Exercise,content:Content){
 const expectedScope=currentScope();assertContent(content,exercise);let c=await getRecord('skillCheckpoints',`session:${exercise.id}`);
 assertScopeWritable(expectedScope);
 if(!c)c=await saveCheckpoint({...base(`session:${exercise.id}`),exerciseId:exercise.id,contentKey:content.id,attemptId:crypto.randomUUID(),cursor:0,draft:'',choice:null,answers:[],activeMs:0,activeIntervals:[],epoch:0,completed:false,hints:[],shadowing:{...defaultShadowState,showText:exercise.shadowing?.support!=='audio'}},expectedScope);
 if(c.cursor>=content.items.length)throw new Error('Tiến độ không khớp số câu. Dữ liệu cũ được giữ.');
 if(c.contentKey!==content.id)throw new Error('Nội dung bài đã đổi; tiến độ cũ vẫn được giữ.');return c;
}
export async function finishShadow(exercise:Exercise,content:Content,checkpoint:Checkpoint){
 const answers:Answer[]=content.items.map(item=>checkpoint.answers.find(a=>a.itemId===item.id)||{itemId:item.id,text:'',choice:null,status:'skipped',score:null,explanation:'Chưa luyện câu này.',assisted:false,activeMs:0});
 const attempt:Attempt={...base(checkpoint.attemptId),exerciseId:exercise.id,contentKey:content.id,roadmapId:exercise.roadmapId,revisionId:exercise.revisionId,dayId:exercise.dayId,answers,status:answers.some(a=>a.status==='skipped')?'incomplete':'completed',score:null,activeMs:checkpoint.activeMs,activeIntervals:checkpoint.activeIntervals,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'};
 await commitAttempt(attempt,{...checkpoint,answers});return {...checkpoint,answers,epoch:checkpoint.epoch+1,completed:true};
}
export interface ShadowHistoryCursor {at:number;key:string}
/** Cursor at DB boundary; never load the whole history to slice it in React. */
async function pageShadowRecords<T>(kind:string,accept:(row:T)=>boolean,before:ShadowHistoryCursor|null=null){
 await getDB();const scope=currentScope(),db=await getRawDB(),tx=db.transaction('cloudEntities');
 const range=IDBKeyRange.bound([scope,0],[scope,before?.at??Number.MAX_SAFE_INTEGER]);
 let cursor=await tx.store.index('by-scope-updated').openCursor(range,'prev');const rows:T[]=[];let next:ShadowHistoryCursor|null=null;
 while(cursor){const row=cursor.value,key=String(cursor.primaryKey);
  if(before&&row.updatedAt===before.at&&key>=before.key){cursor=await cursor.continue();continue;}
  if(!row.deleted&&row.kind===kind&&accept(row.value as T)){
   if(rows.length===5)break;rows.push(row.value as T);next={at:row.updatedAt,key};
  }cursor=await cursor.continue();
 }
 await tx.done;return {rows,next:cursor?next:null};
}
export function shadowHistory(before:ShadowHistoryCursor|null=null,query='',level='all'){
 return pageShadowRecords<Exercise>('skillExercises',e=>e.type==='shadow_master'&&(level==='all'||e.difficulty===level)&&e.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()),before);
}
export function shadowAttemptHistory(exerciseId:string,before:ShadowHistoryCursor|null=null){return pageShadowRecords<Attempt>('skillAttempts',a=>a.exerciseId===exerciseId,before)}
