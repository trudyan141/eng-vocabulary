import { assertSpan } from './blocks';
import { LEVELS, isTombstone, type QuestionSet, type ReadingBackup, type ReadingMaterial, type ReadingRecord, type ReadingStored } from './types';
const fail=()=>{throw Error('Dữ liệu học Reading không hợp lệ hoặc vượt giới hạn.');};
const text=(v:unknown,max=200)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const time=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const integer=(v:unknown)=>time(v)&&Number.isInteger(v);
const localDate=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
function array(v:unknown,max=10000):asserts v is unknown[]{if(!Array.isArray(v)||v.length>max)fail()}
function object(v:unknown):asserts v is Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))fail()}
function fields(value:object,allowed:string[]){if(Object.keys(value).some(key=>!allowed.includes(key)))fail()}
function unique(rows:{id:string}[]){const ids=new Set<string>();for(const r of rows){if(!text(r.id)||ids.has(r.id))fail();ids.add(r.id)}}
export const questionCount=(level:string)=>level==='A1'||level==='A2'?3:level==='B1'||level==='B2'?4:5;
export function assertQuestionSet(value:unknown,material?:ReadingMaterial,level?:string):asserts value is QuestionSet{
 object(value);fields(value,['id','contentHash','revision','source','generatedAt','questions']);const set=value as unknown as QuestionSet;
 if(!text(set.id)||!hash(set.contentHash)||!integer(set.revision)||set.revision<1||!time(set.generatedAt)||!['ai','curated'].includes(set.source))fail();
 array(set.questions,5);if(set.questions.length<3||level&&set.questions.length!==questionCount(level))fail();unique(set.questions);
 for(const q of set.questions){object(q);fields(q,['id','kind','stem','options','correctOptionId','hintVi','explanationVi','evidence']);if(!text(q.stem,500)||!['gist','detail','vocabulary','reference','inference'].includes(q.kind)||!text(q.hintVi,2000)||!text(q.explanationVi,2000))fail();array(q.options,4);if(q.options.length<3)fail();unique(q.options);const labels=new Set<string>();for(const o of q.options){object(o);if(!text(o.text,500)||labels.has(o.text.trim().toLowerCase()))fail();labels.add(o.text.trim().toLowerCase())}if(!q.options.some(o=>o.id===q.correctOptionId))fail();array(q.evidence,5);if(!q.evidence.length)fail();for(const e of q.evidence){object(e);if(!text(e.blockId)||!integer(e.start)||!integer(e.end)||e.end<=e.start||!text(e.quote,1000))fail();if(material)assertSpan(e,material)}}
 const kinds=new Set(set.questions.map(q=>q.kind));if(!['gist','detail','vocabulary'].every(k=>kinds.has(k as typeof set.questions[number]['kind'])))fail();
 if(level&&['B1','B2'].includes(level)&&!set.questions.some(q=>q.kind==='reference'||q.kind==='detail'&&q.id!==set.questions.find(i=>i.kind==='detail')?.id))fail();
 if(level&&['C1','C2'].includes(level)&&(!kinds.has('reference')||!kinds.has('inference')))fail();
 if(material&&set.contentHash!==material.contentHash)fail();
}
export function assertReadingStored(value:unknown,material?:ReadingMaterial):asserts value is ReadingStored{
 object(value);if(!text(value.id)||value.schemaVersion!==1||!hash(value.contentHash))fail();
 if('deletedAt' in value){if(!time(value.deletedAt)||Object.keys(value).some(k=>!['id','schemaVersion','deletedAt','contentHash'].includes(k)))fail();return}
 fields(value,['id','schemaVersion','contentHash','revision','createdAt','updatedAt','bookmark','readMarks','questionSets','sessions','contexts','reviews']);
 const r=value as unknown as ReadingRecord;
 if(!integer(r.revision)||!time(r.createdAt)||!time(r.updatedAt)||new TextEncoder().encode(JSON.stringify(r)).length>5*1024*1024)fail();
 if(material&&r.contentHash!==material.contentHash)fail();
 array(r.readMarks);array(r.questionSets,100);array(r.sessions,1000);array(r.contexts);array(r.reviews);
 unique(r.readMarks);unique(r.questionSets);unique(r.sessions);unique(r.contexts);unique(r.reviews);
 for(const mark of r.readMarks){object(mark);if(typeof mark.isRead!=='boolean'||!time(mark.at))fail()}
 if(r.bookmark){if(!text(r.bookmark.blockId)||!integer(r.bookmark.offset)||!time(r.bookmark.updatedAt))fail();if(material){const b=material.blocks.find(b=>b.id===r.bookmark?.blockId);if(!b||r.bookmark.offset>b.text.length)fail()}}
 for(const set of r.questionSets)assertQuestionSet(set,material);
 for(const s of r.sessions){
  object(s);fields(s,['id','storyId','contentHash','studyMode','cefrLevel','questionSetId','startedAt','updatedAt','endedAt','repeatExposure','draftAnswers','answerEvents','helpEvents','questionFlags','activity','selfRating','summaryDraft','clozeDraft']);if(s.storyId!==r.id||s.contentHash!==r.contentHash||!LEVELS.includes(s.cefrLevel)||!['leisure','guided'].includes(s.studyMode)||!time(s.startedAt)||!time(s.updatedAt)||s.endedAt!==null&&!time(s.endedAt)||typeof s.repeatExposure!=='boolean')fail();
  const set=r.questionSets.find(q=>q.id===s.questionSetId);if(s.questionSetId!==null&&!set)fail();
  object(s.draftAnswers);array(s.answerEvents);array(s.helpEvents);array(s.questionFlags);array(s.activity);unique(s.answerEvents);unique(s.helpEvents);unique(s.questionFlags);unique(s.activity);
  const seen=new Set<string>();
  for(const a of s.answerEvents){object(a);const q=set?.questions.find(q=>q.id===a.questionId);if(a.questionSetId!==set?.id||!q||!q.options.some(o=>o.id===a.optionId)||!integer(a.ordinal)||a.ordinal<1||!time(a.at)||typeof a.helpUsed!=='boolean')fail();const key=`${a.questionId}:${a.ordinal}`;if(seen.has(key))fail();seen.add(key)}
  for(const q of set?.questions||[]){const ordinals=s.answerEvents.filter(a=>a.questionId===q.id).map(a=>a.ordinal).sort((a,b)=>a-b);if(ordinals.some((n,i)=>n!==i+1))fail()}
  for(const [id,d]of Object.entries(s.draftAnswers)){object(d);if(!set?.questions.some(q=>q.id===id&&(d.optionId===null||q.options.some(o=>o.id===d.optionId)))||!integer(d.revision)||!time(d.updatedAt))fail()}
  for(const e of s.helpEvents){object(e);if(!text(e.kind,100)||!time(e.at)||e.blockId&&material&&!material.blocks.some(b=>b.id===e.blockId)||e.questionId&&!set?.questions.some(q=>q.id===e.questionId))fail()}
  for(const flag of s.questionFlags){object(flag);if(!set?.questions.some(q=>q.id===flag.questionId)||!['reported','skipped'].includes(flag.kind)||!time(flag.at))fail()}
  for(const a of s.activity){object(a);if(!time(a.start)||!time(a.end)||a.end<a.start||a.end-a.start>60000||!['read','listen','assistance','quiz'].includes(a.kind))fail()}
  if(s.clozeDraft){object(s.clozeDraft);object(s.clozeDraft.answers);if(!text(s.clozeDraft.seed)||typeof s.clozeDraft.checked!=='boolean'||!time(s.clozeDraft.updatedAt)||Object.keys(s.clozeDraft.answers).length>8||!Object.entries(s.clozeDraft.answers).every(([k,v])=>text(k)&&typeof v==='string'&&v.length<=300))fail()}
  if(s.summaryDraft&&(!text(s.summaryDraft.text||' ',2000)&&s.summaryDraft.text!==''||!time(s.summaryDraft.updatedAt)))fail();
  if(s.selfRating&&(!['easy','right','hard'].includes(s.selfRating.value)||!time(s.selfRating.at)))fail();
 }
 for(const c of r.contexts){object(c);fields(c,['id','kind','normalizedText','selectedText','meaningVi','storyId','contentHash','blockId','start','end','quote','sentence','savedWordId','createdAt','reviewDueLocalDate','savedTimeZone']);if(!text(c.id)||!['word','phrase'].includes(c.kind)||!text(c.normalizedText,300)||!text(c.selectedText,300)||!text(c.meaningVi,2000)||!text(c.sentence,5000)||c.storyId!==r.id||c.contentHash!==r.contentHash||!time(c.createdAt)||!localDate(c.reviewDueLocalDate)||!text(c.savedTimeZone)||c.savedWordId!==undefined&&!text(c.savedWordId)||c.quote!==c.selectedText)fail();if(material)assertSpan(c,material);else if(!integer(c.start)||!integer(c.end)||c.end<=c.start||!text(c.blockId))fail()}
 for(const review of r.reviews){object(review);if(!r.contexts.some(c=>c.id===review.contextId)||!time(review.reviewedAt))fail()}
}
export function assertReadingBackup(value:unknown):asserts value is ReadingBackup{object(value);if(value.schemaVersion!==1)fail();array(value.records);for(const r of value.records)assertReadingStored(r);unique(value.records as ReadingStored[])}
/** Stable-key comparison makes immutable conflict checks independent of property order. */
export function stableJSON(value:unknown):string{
 if(Array.isArray(value))return `[${value.map(stableJSON).join(',')}]`;
 if(value&&typeof value==='object')return '{'+Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${JSON.stringify(k)}:${stableJSON(v)}`).join(',')+'}';
 return JSON.stringify(value);
}
export function immutableUnion<T extends {id:string}>(local:T[],incoming:T[]):T[]{const rows=new Map(local.map(r=>[r.id,r]));for(const row of incoming){const previous=rows.get(row.id);if(previous&&stableJSON(previous)!==stableJSON(row))throw Error('Xung đột dữ liệu Reading cùng ID.');if(!previous)rows.set(row.id,row)}return [...rows.values()]}
export function mergeReadingRecord(local:ReadingStored|undefined,incoming:ReadingStored):ReadingStored{
 assertReadingStored(incoming);if(!local)return isTombstone(incoming)?incoming:{...incoming,readMarks:[...incoming.readMarks].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))};assertReadingStored(local);
 if(isTombstone(local))return local;
 if(isTombstone(incoming))throw Error('Backup có lệnh xóa bài đang tồn tại. Dữ liệu local được giữ.');
 if(local.contentHash!==incoming.contentHash)throw Error('Nội dung Reading cùng ID khác nhau.');
 const sessions=local.sessions.map(s=>{
  const other=incoming.sessions.find(o=>o.id===s.id);if(!other)return s;
  for(const k of ['storyId','contentHash','startedAt','studyMode','cefrLevel','questionSetId','repeatExposure'] as const)if(s[k]!==other[k])throw Error('Xung đột phiên Reading.');
  return {...other,...s,endedAt:s.endedAt??other.endedAt,draftAnswers:{...other.draftAnswers,...s.draftAnswers},selfRating:s.selfRating??other.selfRating,summaryDraft:s.summaryDraft??other.summaryDraft,clozeDraft:s.clozeDraft??other.clozeDraft,answerEvents:immutableUnion(s.answerEvents,other.answerEvents),helpEvents:immutableUnion(s.helpEvents,other.helpEvents),questionFlags:immutableUnion(s.questionFlags,other.questionFlags),activity:immutableUnion(s.activity,other.activity)};
 });
 const result:ReadingRecord={...incoming,...local,revision:Math.max(local.revision,incoming.revision)+1,updatedAt:Math.max(local.updatedAt,incoming.updatedAt),bookmark:local.bookmark??incoming.bookmark,readMarks:[...immutableUnion(local.readMarks,incoming.readMarks).filter(m=>!local.readMarks.some(l=>l.id===m.id)).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)),...local.readMarks],questionSets:immutableUnion(local.questionSets,incoming.questionSets),contexts:immutableUnion(local.contexts,incoming.contexts),reviews:immutableUnion(local.reviews,incoming.reviews),sessions:[...sessions,...incoming.sessions.filter(s=>!local.sessions.some(l=>l.id===s.id))]};assertReadingStored(result);return result;
}
