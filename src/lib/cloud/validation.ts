import {assertAssessment} from '@/lib/speaking-assessment/validation';
import {assertReadAloudAttempt,assertReadAloudPassage} from '@/lib/read-aloud/schema';
import {assertCloudValue,LEGACY_KEYS,localOnly} from './types';
import {assertSpeakingSession} from '@/lib/speaking-learning';
import {parseDictationSession} from '@/lib/dictation/schema';
import {assertReadingStored} from '@/lib/reading/schema';
import {assertStored} from '@/lib/learning/schema';
import {STORES,type SkillStore} from '@/lib/learning/types';
const kinds=new Set(['local','words','flashcards','settings','readingLearning','readAloudPassage','readAloudAttempt','events','practice','news',...STORES.filter(k=>k!=='skillGeneration')]);
export function validateSyncEntity(kind:string,key:string,value:unknown,deleted:boolean){
 if(!kinds.has(kind)||!key||key.length>1000||localOnly(kind,key))throw Error('Loại dữ liệu không được đồng bộ.');if(kind==='local'&&!LEGACY_KEYS.test(key))throw Error('Unknown learning key');if(deleted)return;assertCloudValue(value);
 // Legacy deletion writers store String(Date.now()); the scoped projection
 // parses it as a number. These markers remain active values so other devices
 // can suppress deleted sessions after pulling them.
 if(kind==='local'&&/^(speaking|dictation)_deleted_.+/.test(key)){
  if(typeof value!=='number'||!Number.isSafeInteger(value)||value<=0)throw Error('Invalid deletion marker');
  return;
 }
 const v=value as Record<string,unknown>;if(!v||typeof v!=='object')throw Error('Invalid record');
 if(kind==='readingLearning')assertReadingStored(v);
 if(kind==='readAloudPassage')assertReadAloudPassage(v);
 if(kind==='readAloudAttempt')assertReadAloudAttempt(v);
 if(STORES.includes(kind as SkillStore))assertStored(kind as SkillStore,v);
 if(['events','practice','news','readingLearning','readAloudPassage','readAloudAttempt'].includes(kind)&&v.id!==key)throw Error('Record identity mismatch');
 if(kind==='practice'&&(typeof v.feature!=='string'||typeof v.title!=='string'||!safePath(v.href)||!Number.isFinite(v.updatedAt)))throw Error('Invalid practice draft');
 if(kind==='events'){if(typeof v.feature!=='string'||typeof v.resourceId!=='string'||!Number.isFinite(v.at)||!['active','review','answer','pronunciation','saved','lookup'].includes(String(v.type))||(v.href!==undefined&&!safePath(v.href)))throw Error('Invalid activity');if(v.type==='active'&&(!Number.isFinite(v.start)||!Number.isFinite(v.end)||Number(v.end)<=Number(v.start)||Number(v.end)-Number(v.start)>20000))throw Error('Invalid interval');if(v.type==='review'&&![0,1,2,3].includes(Number(v.rating)))throw Error('Invalid review rating')}
 if(kind==='news'&&(typeof v.url!=='string'||!safeHttp(v.url)||typeof v.content!=='string'||typeof v.contentHash!=='string'||!/^[-a-f0-9]{64}$/.test(v.contentHash)||typeof v.read!=='boolean'||!Number.isFinite(v.bookmark)||Number(v.bookmark)<0))throw Error('Invalid saved news');
 if(kind==='local'&&key==='custom_news_sources'){if(!Array.isArray(value)||value.some(s=>!s||typeof s.id!=='string'||typeof s.name!=='string'||!safeHttp(s.url)))throw Error('Invalid sources')}
 if(kind==='words'&&(v.id!==key||typeof v.word!=='string'||!Array.isArray(v.meanings)))throw Error('Invalid word');
 if(kind==='flashcards'&&(v.wordId!==key||!Number.isFinite(v.dueDate)))throw Error('Invalid flashcard');
 if(kind==='local'&&key==='ipa-pronunciation-scores')for(const row of Object.values(v)){if(row&&typeof row==='object'&&'assessment' in row&&row.assessment!==undefined){assertAssessment(row.assessment);if(row.assessment.preset!=='ipa'||row.assessment.overallScore!==(row as {score?:number}).score)throw Error('Invalid IPA assessment');}}
 if(kind==='local'&&key.startsWith('roleplay_session')&&v.schemaVersion!==undefined)assertSpeakingSession(v);
 if(kind==='local'&&key.startsWith('dictation_sessions_'))parseDictationSession(v);
}

function safePath(value:unknown){return typeof value==='string'&&value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\')&&!/[\r\n]/.test(value)}
function safeHttp(value:unknown){try{return typeof value==='string'&&['http:','https:'].includes(new URL(value).protocol)}catch{return false}}
