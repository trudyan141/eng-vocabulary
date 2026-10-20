import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import {hasShadowEvidence} from '@/lib/shadowing/validation';
import { learningStorage } from '@/lib/cloud/storage';
import { getDB, type LearningSchema } from '@/services/storage';
import type {IDBPDatabase} from 'idb';
import {assertStored,assertContent,assertExercise,object,level} from './schema';
import {base,STORES,type SkillStore,type StoreMap,type Profile,type Roadmap,type Revision,type Exercise,type Attempt,type Checkpoint,type SkillsBackup} from './types';
export async function learningDB(){return await getDB() as unknown as IDBPDatabase<LearningSchema>}
export async function getRecord<K extends SkillStore>(store:K,id:string):Promise<StoreMap[K]|undefined>{return (await learningDB()).get(store,id)}
export async function allRecords<K extends SkillStore>(store:K):Promise<StoreMap[K][]> {return (await learningDB()).getAll(store) as Promise<StoreMap[K][]>}
export async function putRecord<K extends SkillStore>(store:K,row:StoreMap[K],expectedScope=currentScope()){assertStored(store,row);const db=await learningDB();assertScopeWritable(expectedScope);await db.put(store,row);return row}
export async function latestProfile(){await migrateLegacy();return (await allRecords('skillProfiles')).sort((a,b)=>b.createdAt-a.createdAt)[0]}
export async function latestRoadmap(){return (await allRecords('skillRoadmaps')).sort((a,b)=>b.updatedAt-a.updatedAt)[0]}
export async function migrateLegacy(){
 if(typeof learningStorage==='undefined')return;
 const db=await getDB();if(await db.get('settings','skills-migration-v1'))return;
 const rawProfile=learningStorage.getItem('coach_skill_profile'),rawRoadmap=learningStorage.getItem('coach_learning_roadmap');
 if(!rawProfile&&!rawRoadmap)return;
 let p:unknown,r:unknown;try{p=rawProfile?JSON.parse(rawProfile):null;r=rawRoadmap?JSON.parse(rawRoadmap):null}catch{throw new Error('Legacy Skills data is damaged. It is preserved; export a backup before recovery.')}
 if(p!==null&&(!object(p)||!level(p.listeningLevel)||!level(p.speakingLevel)))throw new Error('Legacy profile cannot be validated. Original data is preserved.');
 const tx=db.transaction(['settings','skillProfiles'],'readwrite');
 if(object(p)){const stamp=typeof p.lastAssessedAt==='number'?p.lastAssessedAt:0;const profile:Profile={...base(`legacy-profile-${stamp}`),assessmentId:null,listening:level(p.listeningLevel)?p.listeningLevel:null,speaking:level(p.speakingLevel)?p.speakingLevel:null,subscores:{},source:'legacy',confidence:'unverified',acoustic:{pronunciation:null,fluency:null},targetListening:'B2',targetSpeaking:'B2'};await tx.objectStore('skillProfiles').put(profile)}
 // Store a recoverable copy only after validated import, retaining original learningStorage.
 await tx.objectStore('settings').put({id:'skills-migration-v1',legacyProfile:p,legacyRoadmap:r} as unknown as import('@/types').AppSettings);await tx.done;
}
export async function createCourse(profile:Profile,roadmap:Roadmap,revision:Revision,exercises:Exercise[]){
 assertStored('skillProfiles',profile);assertStored('skillRoadmaps',roadmap);assertStored('skillRoadmapRevisions',revision);exercises.forEach(assertExercise);
 if(exercises.length!==224||revision.days.some(d=>d.exerciseIds.reduce((s,id)=>s+(exercises.find(e=>e.id===id)?.minutes||0),0)!==60))throw new Error('Curriculum must contain 56 complete 60-minute days');
 const db=await learningDB(),tx=db.transaction(['skillProfiles','skillRoadmaps','skillRoadmapRevisions','skillExercises'],'readwrite');
 await tx.objectStore('skillProfiles').put(profile);await tx.objectStore('skillRoadmaps').put(roadmap);await tx.objectStore('skillRoadmapRevisions').put(revision);for(const e of exercises)await tx.objectStore('skillExercises').put(e);await tx.done;
}
export async function saveCheckpoint(c:Checkpoint,expectedScope=currentScope()){
 assertStored('skillCheckpoints',c);const db=await learningDB();assertScopeWritable(expectedScope);const tx=db.transaction('skillCheckpoints','readwrite'),store=tx.objectStore('skillCheckpoints');const old=await store.get(c.id);
 if(old&&(old.epoch!==c.epoch||old.completed&&!c.completed)){await tx.done;throw new Error('Bài học đã đổi ở tab khác. Tải lại để giữ tiến độ mới nhất.')}
 const next={...c,epoch:c.epoch+1,updatedAt:Date.now()};await store.put(next);await tx.done;return next;
}
export async function commitAttempt(attempt:Attempt,checkpoint:Checkpoint,expectedScope=currentScope()){
 assertStored('skillAttempts',attempt);assertStored('skillCheckpoints',checkpoint);
 const db=await learningDB();assertScopeWritable(expectedScope);const tx=db.transaction(['skillAttempts','skillActivity','skillCheckpoints','skillContents','skillExercises'],'readwrite');
 const old=await tx.objectStore('skillAttempts').get(attempt.id);if(old){await tx.done;return old}
 const content=await tx.objectStore('skillContents').get(attempt.contentKey),spec=await tx.objectStore('skillExercises').get(attempt.exerciseId),saved=await tx.objectStore('skillCheckpoints').get(checkpoint.id);
 const invalid=!content||!spec||content.exerciseId!==attempt.exerciseId||checkpoint.attemptId!==attempt.id||checkpoint.contentKey!==attempt.contentKey||attempt.answers.length!==content.items.length||new Set(attempt.answers.map(a=>a.itemId)).size!==content.items.length||attempt.answers.some(a=>!content.items.some(i=>i.id===a.itemId)||(a.status!=='skipped'&&!a.text.trim()&&a.choice===null&&!(a.assessment?.source==='audio'&&a.assessment.overallScore!==null&&a.recording instanceof Blob&&a.recording.size>0)&&!(spec?.type==='shadow_master'&&hasShadowEvidence(a.shadowing,a.itemId))))||saved&&saved.epoch!==checkpoint.epoch;
 if(invalid){await tx.done;throw new Error('Cannot save incomplete, stale or mismatched exercise evidence.')}
 assertContent(content,spec);await tx.objectStore('skillAttempts').put(attempt);
 await tx.objectStore('skillActivity').put({...base(`complete:${attempt.id}`),attemptId:attempt.id,exerciseId:attempt.exerciseId,roadmapId:attempt.roadmapId,revisionId:attempt.revisionId,dayId:attempt.dayId,activeMs:attempt.activeMs,activeIntervals:attempt.activeIntervals,timezone:attempt.timezone,type:'completion'});
 await tx.objectStore('skillCheckpoints').put({...checkpoint,epoch:checkpoint.epoch+1,completed:true,updatedAt:Date.now()});await tx.done;return attempt;
}
export async function exportSkills():Promise<SkillsBackup>{const db=await learningDB(),tx=db.transaction(STORES,'readonly');const out={} as SkillsBackup;for(const s of STORES)(out[s] as StoreMap[typeof s][])=await tx.objectStore(s).getAll();await tx.done;return out}

/** Explicit restart is one CAS transaction; completed attempt evidence is retained. */
export async function restartCheckpoint(c:Checkpoint,expectedScope=currentScope()){
 const db=await learningDB();assertScopeWritable(expectedScope);const tx=db.transaction('skillCheckpoints','readwrite'),store=tx.objectStore('skillCheckpoints'),old=await store.get(c.id);
 if(!old||!old.completed||old.epoch!==c.epoch){await tx.done;throw new Error('Phiên đã thay đổi. Tải lại trước khi luyện lại.')}
 const next:Checkpoint={...old,attemptId:crypto.randomUUID(),cursor:0,draft:'',choice:null,answers:[],shadowing:undefined,activeMs:0,roundMs:0,activeIntervals:[],completed:false,hints:[],epoch:old.epoch+1,updatedAt:Date.now()};await store.put(next);await tx.done;return next;
}

export async function completedExerciseIds(){const [attempts,assessments]=await Promise.all([allRecords('skillAttempts'),allRecords('skillAssessments')]);return new Set([...attempts.map(a=>a.exerciseId),...assessments.filter(a=>a.state==='finalized'&&a.replacementExerciseId).map(a=>a.replacementExerciseId!)])}
