import type { Assessment } from './types';
import {LEVELS} from './types';
import {fixedForm,manifestFor} from './assessment-fixed-bank';
import {FIXED_ALGORITHM,FIXED_FORMAT,SCORE_FIELDS,type FixedState,type FixedSummary,type FixedTaskResult,type FixedManifest} from './assessment-fixed-types';
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const bounded=(v:unknown,max=3000)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const number=(v:unknown,min=0,max=100)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const integer=(v:unknown,min:number,max:number)=>number(v,min,max)&&Number.isInteger(v);
export function validFixedSummary(v:unknown):v is FixedSummary{return obj(v)&&LEVELS.includes(v.level as never)&&bounded(v.feedback)&&bounded(v.suggestion)&&['rules','gemini'].includes(String(v.source))&&(v.source!=='gemini'||bounded(v.model,200))&&['pronunciation','fluency'].every(k=>v[k]===undefined||number(v[k]))}
export function validFixedTaskResult(v:unknown):v is FixedTaskResult{return obj(v)&&bounded(v.taskId,300)&&Array.isArray(v.attemptIds)&&v.attemptIds.length<=2&&v.attemptIds.every(id=>bounded(id,300))&&obj(v.scores)&&SCORE_FIELDS.every(k=>number((v.scores as Record<string,unknown>)[k]))&&bounded(v.feedback)&&bounded(v.suggestion)&&bounded(v.model,200)}
function matchingManifest(value:unknown,expected:FixedManifest){if(!obj(value)||value.formVersion!==expected.formVersion||value.rubricVersion!==expected.rubricVersion)return false;return (['passageIds','questionIds','taskIds','turnIds','audioHashes'] as const).every(key=>Array.isArray(value[key])&&JSON.stringify(value[key])===JSON.stringify(expected[key]));}
export type FixedAssessment=Assessment&{assessmentFormat:typeof FIXED_FORMAT;fixedForm:FixedState};
export function isFixed(a:Assessment|undefined|null):a is FixedAssessment{return a?.assessmentFormat===FIXED_FORMAT&&!!a.fixedForm}
export function assertFixedAssessment(value:unknown):asserts value is FixedAssessment {
 if(!obj(value)||value.assessmentFormat!==FIXED_FORMAT||!obj(value.fixedForm))throw Error('Phiên đánh giá cố định không hợp lệ.');
 const a=value as unknown as FixedAssessment,f=a.fixedForm,form=fixedForm(a.bankVersion);
 if(!form||a.selectionBankVersion!==undefined||a.algorithmVersion!==FIXED_ALGORITHM||a.startLevel!=='A1'||!obj(f.manifest)||!matchingManifest(f.manifest,manifestFor(form))||!integer(f.revision,0,Number.MAX_SAFE_INTEGER)||!obj(f.listening)||!obj(f.speaking))throw Error('Bộ đề hoặc phiên bản đã thay đổi.');
 if(!['draft','finalized'].includes(a.state)||!['device','listening','speaking','results'].includes(a.step)||!Array.isArray(a.responses)||a.responses.length>24||a.responses.length%2!==0||!integer(f.listening.cursor,0,12)||f.listening.cursor!==a.responses.length/2||!obj(f.listening.plays)||(f.listening.result!==null&&!validFixedSummary(f.listening.result))||(f.listening.completedAt!==null&&!number(f.listening.completedAt,0,Number.MAX_SAFE_INTEGER)))throw Error('Tiến độ phần Nghe không hợp lệ.');
 for(const [id,n]of Object.entries(f.listening.plays))if(!f.manifest.passageIds.includes(id)||!integer(n,0,2))throw Error('Số lượt nghe không hợp lệ.');
 const questions=form.passages.flatMap(p=>p.questions);
 a.responses.forEach((r,i)=>{const q=questions[i];if(!obj(r)||r.itemId!==q.id||r.level!==q.level||r.tag!==q.tag||(r.response!=='__skip__'&&!q.options.some(o=>o.id===r.response))||r.correct!==(r.response===q.answerOptionId))throw Error('Câu trả lời không khớp bộ đề.')});
 if(!Array.isArray(f.speaking.turns)||f.speaking.turns.length>12||!integer(f.speaking.cursor,0,12)||f.speaking.cursor!==f.speaking.turns.length||!Array.isArray(f.speaking.results)||f.speaking.results.length>6||new Set(f.speaking.results.map(r=>r.taskId)).size!==f.speaking.results.length||(f.speaking.summary!==null&&!validFixedSummary(f.speaking.summary)))throw Error('Tiến độ phần Nói không hợp lệ.');
 const attempts=new Set<string>();
 f.speaking.turns.forEach((t,i)=>{if(!obj(t)||t.turnId!==f.manifest.turnIds[i]||!bounded(t.attemptId,300)||attempts.has(t.attemptId)||!['submitted','skipped'].includes(t.status)||!number(t.durationMs,0,120000)||typeof t.audioAvailable!=='boolean'||(t.status==='skipped'&&(t.audioAvailable||t.recording!==undefined))||(t.status==='submitted'&&(!t.audioAvailable||t.durationMs<100))||(t.recording!==undefined&&(!(t.recording instanceof Blob)||!t.recording.type.startsWith('audio/')||!t.recording.size||t.recording.size>5*1024*1024)))throw Error('Lượt thu âm không hợp lệ.');attempts.add(t.attemptId)});
 for(const r of f.speaking.results){const index=form.speaking.findIndex(t=>t.id===r.taskId),turns=f.speaking.turns.slice(index*2,index*2+2);if(index<0||turns.length!==2||!validFixedTaskResult(r)||!turns.some(t=>t.status==='submitted')||JSON.stringify(r.attemptIds)!==JSON.stringify(turns.map(t=>t.attemptId)))throw Error('Kết quả Nói không khớp bản thu.')}
 if((a.step==='device'&&a.responses.length)||(a.step==='listening'&&f.listening.cursor===12)||(['speaking','results'].includes(a.step)&&(f.listening.cursor!==12||!f.listening.result))||(a.state==='finalized'&&a.step!=='results'))throw Error('Bước đánh giá không khớp tiến độ.');
}
