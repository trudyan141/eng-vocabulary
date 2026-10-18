import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import {allRecords,getRecord,learningDB} from './repository';
import {assertStored} from './schema';
import {base,LEVELS,TAGS,type Assessment,type Profile} from './types';
import {FIXED_FORMS,fixedForm,manifestFor,validateFixedBank} from './assessment-fixed-bank';
import {FIXED_ALGORITHM,FIXED_FORMAT,type FixedTestForm,type FixedTurn,type FixedSummary,type FixedTaskResult} from './assessment-fixed-types';
import {isFixed,assertFixedAssessment,type FixedAssessment,validFixedSummary,validFixedTaskResult} from './assessment-fixed-schema';
export {isFixed};
export function newFixedAssessment(form:FixedTestForm,id?:string,replacementExerciseId?:string):FixedAssessment {
 return {...base(id),...(replacementExerciseId?{replacementExerciseId}:{}),assessmentFormat:FIXED_FORMAT,bankVersion:form.id,algorithmVersion:FIXED_ALGORITHM,startLevel:'A1',state:'draft',step:'device',responses:[],currentItemId:null,speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null,fixedForm:{manifest:manifestFor(form),revision:0,listening:{cursor:0,plays:{},completedAt:null,result:null},speaking:{cursor:0,turns:[],results:[],summary:null}}};
}
export async function createFixedDiagnostic(replacementExerciseId?:string){
 validateFixedBank();const scope=currentScope();
 if(replacementExerciseId){const e=await getRecord('skillExercises',replacementExerciseId);if(!e?.assessmentSlot)throw Error('Không tìm thấy bài đánh giá trong lộ trình.')}
 const db=await learningDB();assertScopeWritable(scope);const tx=db.transaction('skillAssessments','readwrite');
 const history=(await tx.store.getAll()).filter(isFixed).sort((a,b)=>b.createdAt-a.createdAt);
 const counts=FIXED_FORMS.map(f=>history.filter(a=>a.bankVersion===f.id).length),minimum=Math.min(...counts);
 let choices=FIXED_FORMS.filter((_,i)=>counts[i]===minimum);
 if(choices.length>1)choices=choices.filter(f=>f.id!==history[0]?.bankVersion);
 const random=new Uint32Array(1);crypto.getRandomValues(random);const a=newFixedAssessment(choices[random[0]%choices.length],undefined,replacementExerciseId);
 assertScopeWritable(scope);assertStored('skillAssessments',a);await tx.store.put(a);await tx.done;return a;
}
async function mutate(id:string,edit:(a:FixedAssessment)=>void,expectedScope=currentScope()){
 const db=await learningDB();assertScopeWritable(expectedScope);const tx=db.transaction('skillAssessments','readwrite');
 try{const a=await tx.store.get(id);if(!isFixed(a))throw Error('Không tìm thấy bài đánh giá.');edit(a);assertScopeWritable(expectedScope);assertFixedAssessment(a);assertStored('skillAssessments',a);await tx.store.put(a);await tx.done;return a}catch(e){tx.abort();await tx.done.catch(()=>{});throw e}
}
function writable(a:FixedAssessment,expected:FixedAssessment){if(a.state!=='draft'||a.fixedForm.revision!==expected.fixedForm.revision)throw Error('Bài đã đổi ở tab khác. Tải lại để tiếp tục.');}
function touch(a:FixedAssessment){a.fixedForm.revision++;a.updatedAt=Date.now()}
export async function beginFixedDiagnostic(id:string){return mutate(id,a=>{if(a.step==='device'){a.step='listening';a.currentItemId=a.fixedForm.manifest.questionIds[0];touch(a)}})}
export function scoreFixedListening(a:Assessment){
 const counts=LEVELS.map(l=>a.responses.filter(r=>r.level===l&&r.correct).length);
 let index=-1;while(index<5&&counts[index+1]>=3)index++;
 const band=LEVELS[Math.max(0,index)],subscores=Object.fromEntries(TAGS.map(tag=>{const rows=a.responses.filter(r=>r.tag===tag);return[tag,{correct:rows.filter(r=>r.correct).length,total:rows.length}]})) as Profile['subscores'];
 const needsAI=counts.some((n,i)=>i>index+1&&n>=3)||counts[index+1]===2;
 const result:FixedSummary={level:band,feedback:`Bạn trả lời đúng ${a.responses.filter(r=>r.correct).length}/${a.responses.length} câu Nghe.`,suggestion:`Tiếp tục luyện nghe ở mức ${band}.`,source:'rules'};
 return {...result,counts,subscores,needsAI};
}
export async function submitFixedListening(expected:FixedAssessment,passageIndex:number,choices:string[]){return mutate(expected.id,a=>{
 if(a.fixedForm.listening.cursor>passageIndex){const rows=a.responses.slice(passageIndex*2,passageIndex*2+2);if(rows.length===2&&rows.every((r,i)=>r.response===choices[i]))return;throw Error('Câu hỏi đã được nộp.')}
 writable(a,expected);if(a.step!=='listening'||a.fixedForm.listening.cursor!==passageIndex)throw Error('Câu hỏi đã đổi.');
 const passage=fixedForm(a.bankVersion)!.passages[passageIndex];if(!passage||choices.length!==2)throw Error('Trả lời cả hai câu trước khi tiếp tục.');
 const rows=passage.questions.map((q,i)=>{if(choices[i]!=='__skip__'&&!q.options.some(o=>o.id===choices[i]))throw Error('Lựa chọn không thuộc câu hỏi.');return{itemId:q.id,level:q.level,tag:q.tag,response:choices[i],correct:choices[i]===q.answerOptionId}});
 a.responses.push(...rows);a.fixedForm.listening.cursor++;a.currentItemId=a.fixedForm.manifest.questionIds[a.responses.length]||null;
 if(a.responses.length===24){a.step='speaking';a.fixedForm.listening.completedAt=Date.now();const s=scoreFixedListening(a);a.fixedForm.listening.result={level:s.level,feedback:s.feedback,suggestion:s.suggestion,source:s.source}}
 touch(a);
})}
export async function saveFixedPlay(expected:FixedAssessment,passageId:string,count:number){return mutate(expected.id,a=>{
 if(a.state!=='draft'||a.step!=='listening'||a.fixedForm.manifest.passageIds[a.fixedForm.listening.cursor]!==passageId)throw Error('Đoạn nghe đã đổi.');
 const n=a.fixedForm.listening.plays[passageId]||0;if(count!==n+1||count>2)throw Error('Lượt nghe đã thay đổi ở tab khác.');a.fixedForm.listening.plays[passageId]=count;touch(a);
})}
export async function saveFixedTurn(expected:FixedAssessment,turn:FixedTurn,scope=currentScope()){return mutate(expected.id,a=>{
 const existing=a.fixedForm.speaking.turns.find(t=>t.attemptId===turn.attemptId);if(existing){if(existing.turnId!==turn.turnId)throw Error('Bản thu thuộc lượt khác.');return}
 writable(a,expected);if(a.step!=='speaking'||turn.turnId!==a.fixedForm.manifest.turnIds[a.fixedForm.speaking.cursor])throw Error('Lượt nói đã đổi.');
 a.fixedForm.speaking.turns.push(turn);a.fixedForm.speaking.cursor++;touch(a);
},scope)}
export async function replaceFixedTurn(expected:FixedAssessment,turn:FixedTurn,scope=currentScope()){return mutate(expected.id,a=>{
 writable(a,expected);if(a.step!=='speaking')throw Error('Bài đã kết thúc.');const i=a.fixedForm.manifest.turnIds.indexOf(turn.turnId);if(i<0||i>=a.fixedForm.speaking.turns.length)throw Error('Không tìm thấy lượt thu.');
 const taskId=a.fixedForm.manifest.taskIds[Math.floor(i/2)];a.fixedForm.speaking.turns[i]=turn;a.fixedForm.speaking.results=a.fixedForm.speaking.results.filter(r=>r.taskId!==taskId);a.fixedForm.speaking.summary=null;touch(a);
},scope)}
export async function saveFixedTaskResult(expected:FixedAssessment,result:FixedTaskResult,scope=currentScope()){return mutate(expected.id,a=>{
 writable(a,expected);if(a.step!=='speaking'||!validFixedTaskResult(result))throw Error('Kết quả Nói không hợp lệ.');
 const taskIndex=a.fixedForm.manifest.taskIds.indexOf(result.taskId),turns=a.fixedForm.speaking.turns.slice(taskIndex*2,taskIndex*2+2);
 if(taskIndex<0||turns.length!==2||JSON.stringify(result.attemptIds)!==JSON.stringify(turns.map(t=>t.attemptId)))throw Error('Kết quả thuộc bản thu cũ.');
 a.fixedForm.speaking.results=a.fixedForm.speaking.results.filter(r=>r.taskId!==result.taskId).concat(result);a.fixedForm.speaking.summary=null;touch(a);
},scope)}
export async function saveFixedSummary(expected:FixedAssessment,part:'listening'|'speaking',summary:FixedSummary,scope=currentScope()){return mutate(expected.id,a=>{
 writable(a,expected);if(!validFixedSummary(summary)||a.responses.length!==24||part==='speaking'&&!a.fixedForm.speaking.results.length)throw Error('Kết quả chưa hợp lệ.');
 if(part==='listening'){if(a.profileId)throw Error('Kết quả Nghe đã áp dụng vào lộ trình.');a.fixedForm.listening.result=summary;}else a.fixedForm.speaking.summary=summary;touch(a);
},scope)}
export async function fixedSnapshot(id:string,stage:'listening'|'complete',withoutSpeaking=false){
 const scope=currentScope(),db=await learningDB();assertScopeWritable(scope);const tx=db.transaction(['skillAssessments','skillProfiles'],'readwrite');
 try{
  const a=await tx.objectStore('skillAssessments').get(id);if(!isFixed(a)||a.responses.length!==24||!a.fixedForm.listening.result)throw Error('Hoàn tất phần Nghe trước khi xem kết quả.');
  const profiles=await tx.objectStore('skillProfiles').getAll();const old=profiles.find(p=>p.assessmentId===id&&p.assessmentStage===stage);if(old){await tx.done;return old}
  if(a.state!=='draft')throw Error('Bài đã kết thúc.');
  const spoken=a.fixedForm.speaking.summary;
  if(stage==='complete'&&!withoutSpeaking){if(a.fixedForm.speaking.cursor!==12)throw Error('Hoàn tất các lượt nói trước.');
   const form=fixedForm(a.bankVersion)!;if(form.speaking.some((t,i)=>a.fixedForm.speaking.turns.slice(i*2,i*2+2).some(v=>v.status==='submitted')&&!a.fixedForm.speaking.results.some(r=>r.taskId===t.id)))throw Error('Còn bản thu cần chấm.');
   if(a.fixedForm.speaking.results.length&&!spoken)throw Error('Chấm tổng kết phần Nói trước.')
  }
  const score=scoreFixedListening(a),p:Profile={...base(`profile:${id}:${stage}`),assessmentId:id,assessmentFormat:FIXED_FORMAT,assessmentStage:stage,listening:a.fixedForm.listening.result.level,speaking:stage==='complete'&&!withoutSpeaking?spoken?.level||null:null,subscores:score.subscores,source:'diagnostic',confidence:'provisional',acoustic:{pronunciation:stage==='complete'&&!withoutSpeaking?spoken?.pronunciation??null:null,fluency:stage==='complete'&&!withoutSpeaking?spoken?.fluency??null:null},targetListening:'B2',targetSpeaking:'B2'};
  a.profileId=p.id;if(stage==='complete'){a.state='finalized';a.step='results';a.speakingLevel=p.speaking;a.speakingFeedback=withoutSpeaking?null:spoken?.feedback||null}touch(a);assertStored('skillProfiles',p);assertStored('skillAssessments',a);assertScopeWritable(scope);await tx.objectStore('skillProfiles').put(p);await tx.objectStore('skillAssessments').put(a);await tx.done;return p;
 }catch(e){tx.abort();await tx.done.catch(()=>{});throw e}
}
export async function fixedHistory(){const rows=(await allRecords('skillAssessments')).filter(isFixed);return rows.filter(a=>a.responses.length===24).sort((a,b)=>b.updatedAt-a.updatedAt)}

/** New entry resumes only a fixed-form draft; historical links keep their original attempt. */
export async function latestFixedDraft(replacementExerciseId?:string){return (await allRecords('skillAssessments')).filter(isFixed).filter(a=>a.state==='draft'&&(!replacementExerciseId||a.replacementExerciseId===replacementExerciseId)).sort((a,b)=>b.updatedAt-a.updatedAt)[0]}
