import {RUBRICS,LEVELS} from './rubrics';
import {assessmentScore} from './scoring';
import type {SpeakingAssessment,AssessmentSubject,SpeakingAudioRef,AssessmentRecap} from './types';
export const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown,max:number,empty=false):v is string=>typeof v==='string'&&v.length<=max&&(empty||!!v.trim());
const score=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=100;
export function validSubject(v:unknown):v is AssessmentSubject{return record(v)&&['feature','attemptId','submissionId'].every(k=>str(v[k],400))&&Object.entries(v).every(([k,x])=>!/api.?key|token|secret|password|credential/i.test(k)&&(str(x,400)||Array.isArray(x)&&x.length<=12&&x.every(i=>str(i,400))))}
export function assertAssessment(v:unknown):asserts v is SpeakingAssessment {
 const fail=()=>{throw new Error('Kết quả cần được đánh giá lại.')};
 if(!record(v)||v.version!=='speaking-assessment-1'||!str(v.resultId,400)||!validSubject(v.subject)||typeof v.inputHash!=='string'||!/^([a-f0-9]{64})$/.test(v.inputHash)||!str(v.model,200)||typeof v.assessedAt!=='number'||!Number.isFinite(v.assessedAt)||v.assessedAt<0||typeof v.preset!=='string'||!Object.hasOwn(RUBRICS,v.preset))return fail();
 const a=v as unknown as SpeakingAssessment,rubric=RUBRICS[a.preset];
 if(a.rubricVersion!==rubric.version||!['audio','text'].includes(a.source)||(a.source==='text')!==(a.preset==='content')||!['usable','partial','insufficient'].includes(a.quality)||!Array.isArray(a.criteria)||a.criteria.length!==Object.keys(rubric.weights).length||new Set(a.criteria.map(c=>c.id)).size!==a.criteria.length)return fail();
 let corrections=0;
 for(const c of a.criteria){if(!record(c)||!Object.hasOwn(rubric.weights,c.id)||!(c.score===null||score(c.score))||!str(c.positive,400,true)||!str(c.advice,600,true)||!str(c.practice,600,true)||!Array.isArray(c.corrections)||c.corrections.length>2)return fail();corrections+=c.corrections.length;for(const x of c.corrections)if(!record(x)||!str(x.original,500,true)||!str(x.corrected,500)||!str(x.explanation,800))return fail()}
 const raw=assessmentScore(a.preset,a.criteria);
 if(a.guard!==undefined&&(!record(a.guard)||!str(a.guard.kind,100)||!score(a.guard.cap)||a.preset!=='scripted'&&!(a.preset==='productive'&&a.subject.feature==='shadowing')))return fail();
 const expected=raw===null?null:a.guard?Math.min(raw,a.guard.cap):raw;
 if(a.overallScore!==expected||a.quality==='usable'&&a.criteria.some(c=>c.score===null)||a.quality==='partial'&&(!a.criteria.some(c=>c.score===null)||!a.criteria.some(c=>c.score!==null))||a.quality==='insufficient'&&(a.criteria.some(c=>c.score!==null)||corrections>0||a.estimatedLevel!==null||a.rewrite!==null)||corrections>6)return fail();
 if(!(a.estimatedLevel===null||LEVELS.includes(a.estimatedLevel))||['ipa','scripted','dialogue'].includes(a.preset)&&a.estimatedLevel!==null||!str(a.strength,400,true)||!Array.isArray(a.priorities)||a.priorities.length>3||!a.priorities.every(p=>record(p)&&Object.hasOwn(rubric.weights,p.criterionId)&&str(p.action,600))||!(a.rewrite===null||str(a.rewrite,3000))||a.targetLevel!==undefined&&!str(a.targetLevel,100))return fail();
 if(a.upgrade!==undefined){const u=a.upgrade;if(!record(u)||!LEVELS.includes(u.fromLevel)||u.toLevel!==LEVELS[Math.min(LEVELS.indexOf(u.fromLevel)+1,5)]||!str(u.text,3000)||!str(u.why,800)||a.preset==='ipa'||a.quality==='insufficient')return fail()}
 if(a.originSubject!==undefined&&!validSubject(a.originSubject))return fail();
 if(a.contextWords!==undefined&&(!Array.isArray(a.contextWords)||a.contextWords.length>20||!a.contextWords.every(w=>str(w,100))))return fail();
 if(JSON.stringify(a).length>32768)return fail();
}

export function validSpeakingAudioRef(v:unknown):v is SpeakingAudioRef {
 if(!record(v))return false;
 return [v.key,v.takeId,v.submissionId].every(x=>typeof x==='string'&&x.length>0&&x.length<=1000)&&typeof v.durationMs==='number'&&Number.isFinite(v.durationMs)&&v.durationMs>=100&&v.durationMs<=180000;
}
export function assertRecap(v:unknown):asserts v is AssessmentRecap {
 if(!record(v)||v.version!=='speaking-assessment-1'||typeof v.inputHash!=='string'||!/^[a-f0-9]{64}$/.test(v.inputHash)||!str(v.model,200)||typeof v.assessedAt!=='number'||!Number.isFinite(v.assessedAt)||!str(v.strength,400,true)||!(v.estimatedLevel===null||LEVELS.includes(v.estimatedLevel as never))||!Array.isArray(v.priorities)||v.priorities.length>3||!v.priorities.every(p=>record(p)&&typeof p.criterionId==='string'&&str(p.action,600))||!Array.isArray(v.groups)||v.groups.length>100)throw Error('Bấm Đánh giá lại tổng kết để tiếp tục.');
 for(const group of v.groups){if(!record(group)||typeof group.preset!=='string'||!Object.hasOwn(RUBRICS,group.preset)||!['audio','text'].includes(String(group.source))||!Array.isArray(group.criteria)||!Array.isArray(group.members)||!Number.isInteger(group.total)||!Number.isInteger(group.graded)||Number(group.graded)<0||Number(group.graded)>Number(group.total)||group.members.length!==group.total||!group.members.every(m=>record(m)&&str(m.resultId,400)&&typeof m.inputHash==='string'&&/^[a-f0-9]{64}$/.test(m.inputHash))||!(group.overallScore===null||score(group.overallScore))||!group.criteria.every(c=>record(c)&&typeof c.id==='string'&&(c.score===null||typeof c.score==='number'&&Number.isFinite(c.score)&&c.score>=0&&c.score<=100)))throw Error('Bấm Đánh giá lại tổng kết để tiếp tục.');}
 if(v.ieltsEstimate!==undefined){const b=v.ieltsEstimate;if(!record(b)||!Array.isArray(b.criteria)||b.criteria.length!==4||!b.criteria.every(n=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=9)||b.overall!==Math.round(b.criteria.reduce((s,n)=>s+n,0)/4*2)/2)throw Error('Bấm Đánh giá lại tổng kết để tiếp tục.')}
}
