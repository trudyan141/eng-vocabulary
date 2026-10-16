import { getDB } from './storage';
import { createFlashcardState } from '@/lib/spaced-repetition';
import { materialForStory, normalizedTerm } from '@/lib/reading/blocks';
import { assertReadingStored, mergeReadingRecord } from '@/lib/reading/schema';
import { isTombstone, type ReadingActivity, type ReadingContext, type ReadingLease, type ReadingMaterial, type ReadingRecord, type ReadingSession, type ReadingStored, type StudyMode } from '@/lib/reading/types';
import type { GeneratedStory } from '@/types/reading';
import type { SavedWord } from '@/types';
import { loadReadingStory, saveReadingStory, deleteReadingStory, loadReadingHistory, READING_STORAGE_KEY } from './readingStorage';
export interface SessionFence {id:string;owner:string;epoch:number}
export const readingChanged=()=>{if(typeof window!=='undefined'&&window.dispatchEvent){window.dispatchEvent(new Event('reading-learning-changed'));if(typeof BroadcastChannel!=='undefined'){const channel=new BroadcastChannel('reading-learning');channel.postMessage('changed');channel.close()}}};
export async function getReadingRecord(id:string){const db=await getDB();const r=await db.get('readingLearning',id);if(r)assertReadingStored(r);return r}
export async function allReadingRecords(){const db=await getDB();const rows=await db.getAll('readingLearning');for(const r of rows)assertReadingStored(r);return rows}
export async function ensureReadingRecord(story:GeneratedStory,material:ReadingMaterial){
 const db=await getDB(),tx=db.transaction('readingLearning','readwrite');let record=await tx.store.get(story.id);
 if(record){assertReadingStored(record);if(isTombstone(record))throw Error('Bài này đã được xóa.');if(record.contentHash!==material.contentHash)throw Error('Nội dung bài đã thay đổi; chưa thể áp dụng tiến độ cũ. Hãy giữ backup để phục hồi.');}
 else {const now=Date.now();record={id:story.id,schemaVersion:1,contentHash:material.contentHash,revision:0,createdAt:now,updatedAt:now,readMarks:[],questionSets:[],sessions:[],contexts:[],reviews:[]};assertReadingStored(record,material);await tx.store.add(record)}await tx.done;return record;
}
export async function claimReadingLease(id:string,owner:string,kind:ReadingLease['kind'],force=false,now=Date.now(),details:Partial<Pick<ReadingLease,'specHash'|'model'>>={}){
 const db=await getDB(),tx=db.transaction('readingGeneration','readwrite');const old=await tx.store.get(id);
 if(old&&old.owner!==owner&&old.leaseUntil>now&&!force){await tx.done;return {acquired:false,lease:old}}
 if(old&&old.kind!==kind)throw Error('Loại phiên học không khớp.');
 const lease:ReadingLease={...details,id,kind,owner,epoch:(old?.epoch||0)+1,leaseUntil:now+60000,updatedAt:now,state:'pending',...(old?.state==='staged'&&old.stagedStory?{state:'staged',stagedStory:old.stagedStory,contentHash:old.contentHash}:{} )};
 await tx.store.put(lease);await tx.done;return {acquired:true,lease};
}
export async function renewReadingLease(fence:SessionFence,release=false){const db=await getDB(),tx=db.transaction('readingGeneration','readwrite');const r=await tx.store.get(fence.id);if(!r||r.owner!==fence.owner||r.epoch!==fence.epoch||r.leaseUntil<Date.now()){await tx.done;return false}await tx.store.put({...r,leaseUntil:release?0:Date.now()+60000,updatedAt:Date.now()});await tx.done;return true}
export async function getReadingLease(id:string){return (await getDB()).get('readingGeneration',id)}
export async function updateReadingJob(fence:SessionFence,patch:Pick<Partial<ReadingLease>,'state'|'stagedStory'|'storyId'|'contentHash'>){const db=await getDB(),tx=db.transaction('readingGeneration','readwrite');const r=await tx.store.get(fence.id);if(!r||r.owner!==fence.owner||r.epoch!==fence.epoch||r.leaseUntil<Date.now())throw Error('Yêu cầu đã được thay thế hoặc hết hạn.');await tx.store.put({...r,...patch,updatedAt:Date.now(),leaseUntil:Date.now()+60000});await tx.done}
export async function mutateReading(id:string,material:ReadingMaterial,mutate:(record:ReadingRecord)=>void,fence?:SessionFence,expectedRevision?:number,extraFences:SessionFence[]=[]){
 const db=await getDB(),tx=db.transaction(['readingLearning','readingGeneration'],'readwrite');const r=await tx.objectStore('readingLearning').get(id);
 if(!r||isTombstone(r)||r.contentHash!==material.contentHash)throw Error('Bài học đã thay đổi hoặc đã xóa.');assertReadingStored(r,material);
 if(expectedRevision!==undefined&&r.revision!==expectedRevision)throw Error('Tiến độ đã đổi ở cửa sổ khác. Tải lại dữ liệu rồi thử lại.');
 for(const checked of [...(fence?[fence]:[]),...extraFences]){const fence=checked;const lease=await tx.objectStore('readingGeneration').get(fence.id);if(!lease||lease.owner!==fence.owner||lease.epoch!==fence.epoch||lease.leaseUntil<Date.now())throw Error('Phiên này đang được học ở cửa sổ khác. Chọn Tiếp quản để ghi tiếp.')}
 mutate(r);r.revision++;r.updatedAt=Date.now();assertReadingStored(r,material);await tx.objectStore('readingLearning').put(r);await tx.done;readingChanged();return r;
}
export async function openReadingSession(story:GeneratedStory,material:ReadingMaterial,studyMode:StudyMode,owner:string){
 await ensureReadingRecord(story,material);
 const db=await getDB(),tx=db.transaction(['readingLearning','readingGeneration'],'readwrite');const record=await tx.objectStore('readingLearning').get(story.id);
 if(!record||isTombstone(record)||record.contentHash!==material.contentHash)throw Error('Bài học đã thay đổi.');
 const previous=record.sessions.findLast(s=>s.endedAt===null);const now=Date.now();
 const session:ReadingSession=previous||{id:crypto.randomUUID(),storyId:story.id,contentHash:material.contentHash,studyMode,cefrLevel:story.cefrLevel,questionSetId:record.questionSets.at(-1)?.id||null,startedAt:now,updatedAt:now,endedAt:null,repeatExposure:record.sessions.some(s=>s.answerEvents.length>0),draftAnswers:{},answerEvents:[],helpEvents:[],questionFlags:[],activity:[]};
 const id=`session:${session.id}`,old=await tx.objectStore('readingGeneration').get(id);
 if(old&&old.owner!==owner&&old.leaseUntil>now){await tx.done;return {record,session,fence:null}}
 const lease:ReadingLease={id,kind:'session-lease',owner,epoch:(old?.epoch||0)+1,leaseUntil:now+60000,updatedAt:now,state:'pending'};
 await tx.objectStore('readingGeneration').put(lease);
 if(!previous){record.sessions.push(session);record.revision++;record.updatedAt=now;assertReadingStored(record,material);await tx.objectStore('readingLearning').put(record)}
 await tx.done;return {record,session,fence:{id,owner,epoch:lease.epoch}};
}
export function effectiveRead(record:ReadingStored|undefined,legacy=false){return record&&!isTombstone(record)&&record.readMarks.length?record.readMarks.at(-1)!.isRead:legacy}
export async function projectReadState(id:string,isRead:boolean){const rows=loadReadingHistory().map(r=>r.id===id?{...r,isRead,progress:isRead?100:0}:r);localStorage.setItem(READING_STORAGE_KEY,JSON.stringify(rows));const legacy=localStorage.getItem('reading_history');if(legacy)localStorage.setItem('reading_history',JSON.stringify(rows));if(!loadReadingHistory().some(r=>r.id===id&&r.isRead===isRead&&r.progress===(isRead?100:0)))throw Error('Đã lưu việc đọc; chưa đồng bộ lịch sử. Hãy thử đồng bộ lại.')}
export class ReadingProjectionError extends Error{constructor(readonly record:ReadingRecord,readonly isRead:boolean){super('Đã lưu việc đọc; chưa đồng bộ lịch sử. Chọn Đồng bộ lịch sử để thử lại.')}}
export async function markReading(id:string,material:ReadingMaterial,isRead:boolean,eventId:string){const r=await mutateReading(id,material,r=>{if(!r.readMarks.some(m=>m.id===eventId))r.readMarks.push({id:eventId,isRead,at:Date.now()})});const committed=effectiveRead(r);try{await projectReadState(id,committed)}catch{throw new ReadingProjectionError(r,committed)}return r}
export async function deleteReadingLearning(id:string){
 const story=loadReadingStory(id);const contentHash=story?(await materialForStory(story)).contentHash:'0'.repeat(64);
 const db=await getDB(),tx=db.transaction('readingLearning','readwrite');const latest=await tx.store.get(id);
 await tx.store.put({id,schemaVersion:1,contentHash:latest?.contentHash||contentHash,deletedAt:Date.now()});await tx.done;readingChanged();return deleteReadingStory(id);
}
export function localTomorrow(now=new Date()){const next=new Date(now);next.setDate(next.getDate()+1);return `${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}`}
export function saveReadingContext(id:string,material:ReadingMaterial,context:ReadingContext,word?:SavedWord):Promise<{record:ReadingRecord;context:ReadingContext}>;
export function saveReadingContext(id:string,material:ReadingMaterial,context:null,word:SavedWord):Promise<{record:ReadingRecord;context:null}>;
export async function saveReadingContext(id:string,material:ReadingMaterial,context:ReadingContext|null,word?:SavedWord){
 const db=await getDB(),tx=db.transaction(['readingLearning','words','flashcards'],'readwrite');try { const r=await tx.objectStore('readingLearning').get(id);if(!r||isTombstone(r)||r.contentHash!==material.contentHash)throw Error('Bài đã đổi hoặc bị xóa.');
 const existing=context?r.contexts.find(c=>c.kind===context.kind&&c.blockId===context.blockId&&c.start===context.start&&c.end===context.end):undefined;if(existing&&context?.kind==='phrase'){await tx.done;return {record:r,context:existing}}
 const target=existing||context;
 if(context?.kind==='word'||!context&&word){
  if(!word||!word.meanings.length)throw Error('Cần dữ liệu từ điển hợp lệ trước khi lưu từ.');
  const words=await tx.objectStore('words').getAll();const saved=words.find(w=>normalizedTerm(w.word)===normalizedTerm(word.word));
  if(saved){if(target)target.savedWordId=saved.id}else{await tx.objectStore('words').add(word);await tx.objectStore('flashcards').add(createFlashcardState(word.id));if(target)target.savedWordId=word.id}
 }
 if(!existing&&target)r.contexts.push(target);r.revision++;r.updatedAt=Date.now();assertReadingStored(r,material);await tx.objectStore('readingLearning').put(r);await tx.done;readingChanged();if(typeof window!=='undefined'&&window.dispatchEvent)window.dispatchEvent(new Event('words-updated'));return {record:r,context:target};
 } catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
}
export async function saveStagedReading(fence:SessionFence){
 const db=await getDB(),tx=db.transaction('readingGeneration','readwrite');
 try{
  const job=await tx.store.get(fence.id);
  if(!job?.stagedStory||job.owner!==fence.owner||job.epoch!==fence.epoch||job.leaseUntil<Date.now())throw Error('Yêu cầu đã thay đổi hoặc hết hạn. Chọn lưu lại bài đã tạo.');
  // Synchronous legacy writes are fenced by this transaction; another tab cannot take over mid-save.
  saveReadingStory(job.stagedStory);const saved=loadReadingStory(job.stagedStory.id);
  if(!saved||JSON.stringify(saved)!==JSON.stringify(job.stagedStory)||!loadReadingHistory().some(h=>h.id===saved.id))throw Error('Chưa lưu đủ bài và lịch sử. Thử Lưu lại bài đã tạo.');
  await tx.store.put({...job,state:'ready',storyId:saved.id,updatedAt:Date.now(),leaseUntil:Date.now()+60000});await tx.done;readingChanged();return saved;
 }catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
}
export async function recoverableReadingJobs(){const db=await getDB();return (await db.getAll('readingGeneration')).filter(j=>j.kind==='material-job'&&j.stagedStory&&j.state==='staged')}
export async function preflightReadingBackup(incoming:ReadingStored[],stories:GeneratedStory[],wordIds=new Map<string,string>()){
 const db=await getDB();for(const incomingRow of incoming){const row=structuredClone(incomingRow);if(!isTombstone(row))for(const c of row.contexts)if(c.savedWordId)c.savedWordId=wordIds.get(c.savedWordId)||c.savedWordId;assertReadingStored(row);const local=await db.get('readingLearning',row.id);mergeReadingRecord(local,row);if(isTombstone(row)){if(!local&&loadReadingStory(row.id))throw Error('Backup yêu cầu xóa bài local đang có.');continue}if(local&&isTombstone(local))continue;const story=loadReadingStory(row.id)||stories.find(s=>s.id===row.id);if(!story)throw Error('Tiến độ Reading thiếu bài gốc.');const material=await materialForStory(story);assertReadingStored(row,material);const imported=stories.find(s=>s.id===row.id);if(imported&&(await materialForStory(imported)).contentHash!==material.contentHash)throw Error('Bài Reading cùng ID có nội dung khác nhau.')}
}
export async function mergeReadingBackup(incoming:ReadingStored[],wordIds:Map<string,string>){const db=await getDB(),tx=db.transaction('readingLearning','readwrite');try{for(const value of incoming){const row=structuredClone(value);if(!isTombstone(row))for(const c of row.contexts)if(c.savedWordId)c.savedWordId=wordIds.get(c.savedWordId)||c.savedWordId;const local=await tx.store.get(row.id);await tx.store.put(mergeReadingRecord(local,row))}await tx.done;readingChanged()}catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}}
export function appendActivity(session:ReadingSession,activity:ReadingActivity){if(activity.end>activity.start&&!session.activity.some(a=>a.id===activity.id))session.activity.push(activity)}
