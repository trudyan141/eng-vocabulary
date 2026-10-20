import {assertAssessment} from '@/lib/speaking-assessment/validation';
import {validStoredSpeechModel} from './speech-hint';
import {assertFixedAssessment} from './assessment-fixed-schema';
import {validSelectionBank} from './diagnostic-versions';
import {validShadowPolicy,validShadowAnswer,validShadowCheckpoint,validShadowCue} from '@/lib/shadowing/validation';
import { EXERCISE_TYPES, LEVELS, type Content, type Exercise, type Item, type CEFRLevel, type RecordBase, type Profile, type StoreMap, type SkillStore, STORES, type SkillsBackup } from './types';
export const object = (v: unknown): v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v);
export const text = (v: unknown, max=20000): v is string => typeof v==='string' && v.trim().length>0 && v.length<=max;
export const finite = (v: unknown,min=0,max=Number.MAX_SAFE_INTEGER): v is number => typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
export const level = (v: unknown): v is CEFRLevel => LEVELS.includes(v as CEFRLevel);
const strings = (v:unknown,max=100): v is string[] => Array.isArray(v)&&v.length<=max&&v.every(x=>text(x,300));
function requireValue(ok: unknown,message:string): asserts ok {if(!ok)throw new Error(message)}
export function assertBase(v:unknown): asserts v is RecordBase {requireValue(object(v)&&text(v.id,300)&&v.schemaVersion===1&&finite(v.createdAt)&&finite(v.updatedAt),'Invalid record identity/version')}
export function assertExercise(v:unknown): asserts v is Exercise {
 assertBase(v);const e=v as unknown as Record<string,unknown>;
 requireValue(EXERCISE_TYPES.includes(e.type as Exercise['type'])&&level(e.difficulty)&&finite(e.minutes,1,60)&&Number.isInteger(e.specVersion)&&finite(e.specVersion,1,100)&&text(e.title,300)&&text(e.topic,500)&&strings(e.words,20)&&strings(e.wordIds,20)&&text(e.profileRevisionId,300),'Invalid exercise specification');
 if(e.shadowing!==undefined)requireValue(e.type==='shadow_master'&&validShadowPolicy(e.shadowing),'Invalid shadowing policy');
 if(e.generationMode!==undefined)requireValue(e.type==='shadow_master'&&['ai','curated','local-media'].includes(String(e.generationMode)),'Invalid generation mode');
 requireValue(e.assessmentSlot===undefined||typeof e.assessmentSlot==='boolean','Invalid assessment slot');
 requireValue(['gist','detail','connected','context'].includes(String(e.target)),'Invalid target');
 for(const key of ['roadmapId','revisionId','dayId'])requireValue(e[key]===null||text(e[key],300),'Invalid exercise scope');
 requireValue((e.roadmapId===null&&e.revisionId===null&&e.dayId===null)||(text(e.roadmapId)&&text(e.revisionId)&&text(e.dayId)),'Mixed exercise scope');
}
function assertItem(v:unknown): asserts v is Item {
 requireValue(object(v)&&text(v.id,300)&&text(v.prompt,3000)&&typeof v.script==='string'&&v.script.length<=20000,'Invalid item');
 if(v.kind==='text')requireValue(text(v.answer,5000)&&strings(v.alternatives,20)&&text(v.explanation,3000)&&(v.chunks===undefined||strings(v.chunks,100)),'Invalid text answer');
 else if(v.kind==='choice')requireValue(strings(v.options,8)&&v.options.length>=2&&Number.isInteger(v.correctIndex)&&finite(v.correctIndex,0,v.options.length-1)&&text(v.explanation,3000),'Invalid choice answer');
 else if(v.kind==='speech')requireValue(strings(v.targetWords,20)&&strings(v.forbiddenWords,20)&&text(v.rubric,3000)&&(v.roundSeconds===null||finite(v.roundSeconds,30,600)),'Invalid speech task');
 else throw new Error('Unknown item kind');
 if(v.shadowing!==undefined)requireValue(v.kind==='speech'&&validShadowCue(v.shadowing,String(v.script)),'Invalid shadowing cues');
}
export function assertContent(v:unknown,e?:Exercise): asserts v is Content {
 assertBase(v);const c=v as unknown as Record<string,unknown>;
 requireValue(text(c.exerciseId,300)&&finite(c.specVersion,1,100)&&EXERCISE_TYPES.includes(c.type as Content['type'])&&level(c.difficulty)&&['curated','ai','local-media'].includes(String(c.source))&&text(c.model,150)&&text(c.promptVersion,100)&&text(c.title,300)&&Array.isArray(c.items)&&c.items.length>=1&&c.items.length<=20,'Invalid lesson content');
 if(c.source==='local-media')requireValue(c.type==='shadow_master'&&object(c.media)&&c.media.version===1&&text(c.media.fingerprint,100)&&text(c.media.name,300)&&text(c.media.mime,100)&&finite(c.media.size,1,100*1024*1024),'Invalid local media reference');
 c.items.forEach(assertItem);requireValue(new Set(c.items.map(i=>i.id)).size===c.items.length,'Duplicate item ID');
 const expected=['shadow_master','speaking_sprint_432','vocab_activator','forbidden_word'].includes(String(c.type))?'speech':['speed_listener','vocab_in_context'].includes(String(c.type))?'choice':'text';
 requireValue(c.items.every(i=>i.kind===expected),'Renderer/content mismatch');
 requireValue(c.items.every(i=>!!i.script.trim()),'Missing audio script');
 if(c.source==='local-media')requireValue(c.items.every(i=>finite((i as unknown as Record<string,unknown>).mediaStart)&&finite((i as unknown as Record<string,unknown>).mediaEnd)&&Number((i as unknown as Record<string,unknown>).mediaEnd)>Number((i as unknown as Record<string,unknown>).mediaStart)),'Invalid media timing');
 if(c.type==='speaking_sprint_432')requireValue(c.items.length===3&&c.items.every((i,n)=>i.kind==='speech'&&i.roundSeconds===[240,180,120][n]),'Sprint needs three 4/3/2-minute rounds');
 if(c.type==='forbidden_word')requireValue(c.items.every(i=>i.kind==='speech'&&i.forbiddenWords.length>0),'Missing forbidden words');
 if(c.type==='vocab_activator')requireValue(c.items.every(i=>i.kind==='speech'&&i.targetWords.length>0),'Missing target words');
 if(e?.shadowing)requireValue(c.items.every(i=>i.kind==='speech'&&i.shadowing!==undefined),'Missing shadowing cues');
 if(e)requireValue(c.exerciseId===e.id&&c.type===e.type&&c.specVersion===e.specVersion&&c.difficulty===e.difficulty&&c.id===`${e.id}:v${e.specVersion}`,'Stale or mismatched content identity');
}
export function assertProfile(v:unknown): asserts v is Profile {assertBase(v);const p=v as unknown as Record<string,unknown>;requireValue((p.listening===null||level(p.listening))&&(p.speaking===null||level(p.speaking))&&level(p.targetListening)&&level(p.targetSpeaking)&&object(p.subscores)&&object(p.acoustic)&&['diagnostic','legacy','practice'].includes(String(p.source)),'Invalid profile')}
export function assertStored<K extends SkillStore>(store:K,v:unknown): asserts v is StoreMap[K] {
 assertBase(v);if(store==='skillExercises')assertExercise(v);if(store==='skillContents')assertContent(v);if(store==='skillProfiles')assertProfile(v);
 const r=v as unknown as Record<string,unknown>;
 if(store==='skillRoadmaps')requireValue(text(r.activeRevisionId)&&text(r.profileRevisionId)&&level(r.targetListening)&&level(r.targetSpeaking),'Invalid roadmap');
 if(store==='skillRoadmapRevisions')requireValue(text(r.roadmapId)&&text(r.profileRevisionId)&&Array.isArray(r.days)&&r.days.length===56&&r.days.every(d=>object(d)&&text(d.id)&&finite(d.week,1,8)&&finite(d.number,1,56)&&strings(d.exerciseIds,4)&&d.exerciseIds.length===4),'Invalid 56-day revision');
 if(['skillAttempts','skillCheckpoints'].includes(store))requireValue(text(r.exerciseId)&&text(r.contentKey)&&Array.isArray(r.answers)&&r.answers.length<=20&&r.answers.every(a=>object(a)&&text(a.itemId)&&typeof a.text==='string'&&a.text.length<=20000&&['correct','incorrect','submitted','skipped'].includes(String(a.status))&&(a.score===null||finite(a.score,0,100))&&finite(a.activeMs)),'Invalid answer evidence');
 if(['skillAttempts','skillCheckpoints'].includes(store))for(const a of r.answers as Record<string,unknown>[])if(a.shadowing!==undefined)requireValue(validShadowAnswer(a.shadowing,String(a.itemId)),'Invalid shadowing evidence');
 if(store==='skillCheckpoints'&&r.speechModels!==undefined)requireValue(object(r.speechModels)&&Object.keys(r.speechModels).length<=20&&Object.entries(r.speechModels).every(([id,m])=>text(id,300)&&validStoredSpeechModel(m)),'Invalid saved speaking model');
 if(store==='skillCheckpoints'&&r.shadowing!==undefined)requireValue(validShadowCheckpoint(r.shadowing),'Invalid shadowing checkpoint');
 if(store==='skillRoadmapRevisions'&&r.shadowingReview!==undefined)requireValue(object(r.shadowingReview)&&strings(r.shadowingReview.reviewedAttemptIds,5000)&&['echo','text','audio'].includes(String(r.shadowingReview.support))&&finite(r.shadowingReview.lengthScale,0.5,1.5),'Invalid shadowing adaptation');
 if(['skillAttempts','skillCheckpoints'].includes(store)&&Array.isArray(r.answers))for(const answer of r.answers){if(object(answer)&&answer.assessment!==undefined){assertAssessment(answer.assessment);requireValue(answer.assessment.subject.itemId===answer.itemId&&answer.assessment.subject.attemptId===(store==='skillAttempts'?r.id:r.attemptId),'Mismatched speaking assessment')}}
 if(store==='skillAttempts')requireValue(['completed','incomplete'].includes(String(r.status))&&finite(r.activeMs)&&(r.score===null||finite(r.score,0,100))&&text(r.timezone),'Invalid attempt');
 if(store==='skillCheckpoints')requireValue(text(r.attemptId)&&finite(r.cursor,0,20)&&typeof r.draft==='string'&&r.draft.length<=20000&&finite(r.epoch)&&finite(r.activeMs)&&typeof r.completed==='boolean'&&strings(r.hints,100),'Invalid checkpoint');
 if(store==='skillActivity')requireValue(text(r.attemptId)&&text(r.exerciseId)&&r.type==='completion'&&finite(r.activeMs)&&text(r.timezone),'Invalid activity');
 if(store==='skillGeneration')requireValue(text(r.exerciseId)&&text(r.owner)&&finite(r.epoch)&&finite(r.leaseUntil)&&['running','ready','failed','cancelled'].includes(String(r.state)),'Invalid generation job');
 if(store==='skillAssessments'&&r.speakingAssessment!==undefined){assertAssessment(r.speakingAssessment);requireValue(r.speakingAssessment.subject.assessmentId===r.id,'Mismatched diagnostic feedback')}
 if(store==='skillAssessments'&&r.assessmentFormat!==undefined){assertFixedAssessment(v);return;}
 if(store==='skillAssessments'&&r.selectionBankVersion!==undefined)requireValue(validSelectionBank(r.bankVersion,r.selectionBankVersion),'Invalid assessment selection bank');
 if(store==='skillAssessments')requireValue(['draft','finalized'].includes(String(r.state))&&['device','listening','speaking','results'].includes(String(r.step))&&Array.isArray(r.responses)&&r.responses.length<=20&&r.responses.every(a=>object(a)&&text(a.itemId)&&['gist','detail','connected','context'].includes(String(a.tag))&&level(a.level)&&typeof a.correct==='boolean'&&typeof a.response==='string')&&typeof r.speakingDraft==='string'&&r.speakingDraft.length<=20000,'Invalid assessment');
}
export function assertSkillsBackup(v:unknown): asserts v is SkillsBackup {
 requireValue(object(v),'Invalid Skills backup');
 for(const store of STORES){requireValue(Array.isArray(v[store])&&v[store].length<=50000,`Invalid ${store}`);for(const row of v[store])assertStored(store,row);requireValue(new Set(v[store].map(r=>r.id)).size===v[store].length,`Duplicate ${store} ID`)}
 const rows=v as SkillsBackup;const ids=(s:SkillStore)=>new Set(rows[s].map(r=>r.id));const profiles=ids('skillProfiles'),roadmaps=ids('skillRoadmaps'),revisions=ids('skillRoadmapRevisions'),exercises=ids('skillExercises'),contents=ids('skillContents'),attempts=ids('skillAttempts');
 for(const r of rows.skillRoadmaps)requireValue(profiles.has(r.profileRevisionId)&&revisions.has(r.activeRevisionId),'Dangling roadmap');
 for(const r of rows.skillRoadmapRevisions){requireValue(roadmaps.has(r.roadmapId)&&profiles.has(r.profileRevisionId),'Dangling revision');for(const d of r.days)requireValue(d.exerciseIds.every(id=>exercises.has(id)),'Dangling day')}
 for(const e of rows.skillExercises)requireValue(profiles.has(e.profileRevisionId)&&(e.roadmapId===null||(roadmaps.has(e.roadmapId)&&revisions.has(e.revisionId!))),'Dangling exercise');
 for(const c of rows.skillContents){const e=rows.skillExercises.find(x=>x.id===c.exerciseId);requireValue(e,'Dangling content');assertContent(c,e)}
 for(const a of rows.skillAttempts)requireValue(exercises.has(a.exerciseId)&&contents.has(a.contentKey),'Dangling attempt');
 for(const c of rows.skillCheckpoints)requireValue(exercises.has(c.exerciseId)&&contents.has(c.contentKey),'Dangling checkpoint');
 for(const a of rows.skillAssessments)if(a.replacementExerciseId)requireValue(exercises.has(a.replacementExerciseId),'Dangling assessment slot');
 for(const a of rows.skillActivity)requireValue(attempts.has(a.attemptId)&&exercises.has(a.exerciseId),'Dangling event');
}
