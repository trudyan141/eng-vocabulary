import {assertSpeakingSession,type SpeakingSession} from '@/lib/speaking-learning';
import {mergeReadingRecord} from '@/lib/reading/schema';
import type {ReadingStored} from '@/lib/reading/types';
/** Only merge evidence whose identities agree. Ambiguous drafts/first checks remain explicit conflicts. */
export function mergeConcurrentEntity(kind:string,key:string,local:unknown,remote:unknown):unknown|null{
 if(JSON.stringify(local)===JSON.stringify(remote))return local;
 try{
 if(kind==='local'&&key.startsWith('roleplay_session')){
  assertSpeakingSession(local);assertSpeakingSession(remote);const a=local,b=remote;
  if(a.id!==b.id||a.learning.currentQuestionId!==b.learning.currentQuestionId||a.isCompleted!==b.isCompleted||a.completedAt!==b.completedAt||a.learning.questions.length!==b.learning.questions.length)return null;
  if(a.learning.questions.some(q=>!b.learning.questions.some(r=>r.id===q.id&&r.text===q.text&&r.draft===q.draft)))return null;
  const attempts=new Map(a.learning.attempts.map(v=>[v.id,v]));for(const next of b.learning.attempts){const old=attempts.get(next.id);if(!old){attempts.set(next.id,next);continue}if(old.text!==next.text||old.originalText!==next.originalText||old.questionId!==next.questionId||old.hintLevel!==next.hintLevel)return null;if(old.reply&&next.reply&&old.reply!==next.reply)return null;if(old.feedback&&next.feedback&&JSON.stringify(old.feedback)!==JSON.stringify(next.feedback))return null;if(old.assessment&&next.assessment&&JSON.stringify(old.assessment)!==JSON.stringify(next.assessment))return null;if(old.audioRef&&next.audioRef&&JSON.stringify(old.audioRef)!==JSON.stringify(next.audioRef))return null;attempts.set(next.id,{...old,...(next.assessment?{assessment:next.assessment,assessmentStatus:next.assessmentStatus,assessmentError:next.assessmentError}:{}),...(next.audioRef?{audioRef:next.audioRef}:{}),...(next.reply?{reply:next.reply,replyStatus:next.replyStatus}:{}),...(next.feedback?{feedback:next.feedback,feedbackStatus:next.feedbackStatus}:{})})}
  const messages=new Map(a.messages.map(v=>[v.id,v]));for(const next of b.messages){const old=messages.get(next.id);if(old&&JSON.stringify(old)!==JSON.stringify(next))return null;messages.set(next.id,next)}
  const result:SpeakingSession={...a,revision:Math.max(a.revision,b.revision)+1,updatedAt:Math.max(a.updatedAt,b.updatedAt),messages:[...messages.values()].sort((x,y)=>x.timestamp-y.timestamp||x.id.localeCompare(y.id)),learning:{...a.learning,recap:undefined,attempts:[...attempts.values()].sort((x,y)=>x.createdAt-y.createdAt||x.id.localeCompare(y.id))}};assertSpeakingSession(result);return result;
 }
 if(kind==='readingLearning'){
  const a=local as ReadingStored,b=remote as ReadingStored;if('deletedAt' in a||'deletedAt' in b)return null;
  if(JSON.stringify(a.bookmark)!==JSON.stringify(b.bookmark)||a.readMarks.at(-1)?.isRead!==b.readMarks.at(-1)?.isRead)return null;
  for(const s of a.sessions){const t=b.sessions.find(r=>r.id===s.id);if(t&&(JSON.stringify(s.draftAnswers)!==JSON.stringify(t.draftAnswers)||JSON.stringify(s.clozeDraft)!==JSON.stringify(t.clozeDraft)))return null}
  return mergeReadingRecord(a,b);
 }
 }catch{return null}
 return null;
}
