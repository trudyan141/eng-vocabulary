import {getDB,getRawDB} from '@/services/storage';
import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import {entityId} from '@/lib/cloud/types';
import {digestBytes} from '@/lib/speaking-assessment/hashing';
import {validSpeakingAudioRef} from '@/lib/speaking-assessment/validation';
import type {SpeakingAudioRef} from '@/lib/speaking-assessment/types';
export type {SpeakingAudioRef} from '@/lib/speaking-assessment/types';
interface StoredAudio {version:1;sessionId:string;attemptId:string;ref:SpeakingAudioRef;recording:Blob;digest:string}
export async function saveSpeakingAudio(sessionId:string,attemptId:string,recording:Blob,durationMs:number,scope=currentScope()):Promise<SpeakingAudioRef>{
 if(!sessionId||!attemptId||sessionId.length>400||attemptId.length>400||!recording.size||recording.size>5*1024*1024||!recording.type.startsWith('audio/')||!Number.isFinite(durationMs)||durationMs<100||durationMs>180000)throw Error('Thu lại bản nói ngắn hơn rồi gửi để đánh giá.');
 await getDB();const digest=await digestBytes(new Uint8Array(await recording.arrayBuffer())),raw=await getRawDB();assertScopeWritable(scope);
 const takeId=crypto.randomUUID(),ref={key:JSON.stringify([sessionId,attemptId,takeId]),takeId,submissionId:attemptId,durationMs};
 const tx=raw.transaction('cloudEntities','readwrite'),store=tx.objectStore('cloudEntities');
 try{
  const deleted=await store.get(entityId(scope,'local',`speaking_deleted_${sessionId}`));if(deleted&&!deleted.deleted)throw Error('Bài đã được xóa. Bản thu không được ghi lại.');
  let total=recording.size;let cursor=await store.index('by-scope-kind').openCursor([scope,'speakingAudio']);
  while(cursor){const row=cursor.value,value=row.value as StoredAudio;if(!row.deleted&&value.sessionId===sessionId){if(value.attemptId===attemptId){if(value.digest!==digest)throw Error('Bản thu của lượt này đã thay đổi. Hãy tạo lượt trả lời mới.');await tx.done;return value.ref}total+=value.recording?.size||0}cursor=await cursor.continue()}
  if(total>25*1024*1024)throw Error('Bản thu của buổi này đã đầy. Kết thúc và đánh giá các lượt đã gửi, rồi luyện tiếp buổi mới.');
  assertScopeWritable(scope);await store.put({id:entityId(scope,'speakingAudio',ref.key),scope,kind:'speakingAudio',key:ref.key,value:{version:1,sessionId,attemptId,ref,recording,digest} satisfies StoredAudio,revision:0,localVersion:1,deleted:false,updatedAt:Date.now()});await tx.done;return ref;
 }catch(error){try{tx.abort()}catch{}await tx.done.catch(()=>{});throw error}
}
export async function loadSpeakingAudio(ref:SpeakingAudioRef,sessionId:string,attemptId:string,scope=currentScope()):Promise<Blob|null>{
 if(!validSpeakingAudioRef(ref))throw Error('Bản thu cần được thu lại.');await getDB();const raw=await getRawDB();assertScopeWritable(scope);
 const deleted=await raw.get('cloudEntities',entityId(scope,'local',`speaking_deleted_${sessionId}`));if(deleted&&!deleted.deleted)return null;
 const row=await raw.get('cloudEntities',entityId(scope,'speakingAudio',ref.key));const stored=row?.value as StoredAudio|undefined;
 if(!row||row.deleted||!stored||stored.sessionId!==sessionId||stored.attemptId!==attemptId||JSON.stringify(stored.ref)!==JSON.stringify(ref))return null;
 if(!(stored.recording instanceof Blob)||await digestBytes(new Uint8Array(await stored.recording.arrayBuffer()))!==stored.digest)throw Error('Bản thu cần được thu lại trước khi đánh giá.');assertScopeWritable(scope);return stored.recording;
}
export async function deleteSpeakingAudio(sessionId:string,scope=currentScope()){
 await getDB();const raw=await getRawDB();assertScopeWritable(scope);const tx=raw.transaction('cloudEntities','readwrite');
 let cursor=await tx.store.index('by-scope-kind').openCursor([scope,'speakingAudio']);
 while(cursor){if((cursor.value.value as StoredAudio).sessionId===sessionId)await cursor.delete();cursor=await cursor.continue()}await tx.done;
}
