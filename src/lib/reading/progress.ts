import { LEVELS,isTombstone,type QuestionKind,type ReadingActivity,type ReadingRecord,type ReadingSession,type ReadingStored } from './types';
export function sessionScore(record:ReadingRecord,session:ReadingSession){
 const set=record.questionSets.find(q=>q.id===session.questionSetId);
 if(!set)return {hasQuiz:false,total:0,answered:0,firstCorrect:0,latestCorrect:0,complete:false,firstPercent:null,independentFirstPassPercent:null,assisted:false,wrongKinds:[] as QuestionKind[]};
 const valid=set.questions.filter(q=>!session.questionFlags.some(f=>f.questionId===q.id&&f.kind==='reported'));
 const firsts=valid.map(q=>({q,events:session.answerEvents.filter(a=>a.questionId===q.id).sort((a,b)=>a.ordinal-b.ordinal)}));
 const answered=firsts.filter(r=>r.events[0]).length,complete=valid.length>0&&answered===valid.length;
 const firstCorrect=firsts.filter(r=>r.events[0]?.optionId===r.q.correctOptionId).length,latestCorrect=firsts.filter(r=>r.events.at(-1)?.optionId===r.q.correctOptionId).length;
 const latestFirst=Math.max(0,...firsts.map(r=>r.events[0]?.at||0));
 const assisted=firsts.some(r=>r.events[0]?.helpUsed)||session.helpEvents.some(h=>h.at<=latestFirst);
 const firstPercent=complete?Math.round(firstCorrect/valid.length*100):null;
 return {hasQuiz:true,total:valid.length,answered,firstCorrect,latestCorrect,complete,firstPercent,assisted,independentFirstPassPercent:complete&&valid.length>=3&&!assisted&&!session.repeatExposure?firstPercent:null,wrongKinds:firsts.filter(r=>r.events[0]&&r.events[0].optionId!==r.q.correctOptionId).map(r=>r.q.kind)};
}
const priority:ReadingActivity['kind'][]=['quiz','assistance','listen','read'];
/** Sweep distinct boundaries: each millisecond has exactly one activity owner. */
export function readingActivityTime(rows:ReadingActivity[]){
 const events=new Map<number,Map<ReadingActivity['kind'],number>>();
 for(const r of rows){if(!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.end<=r.start||r.end-r.start>60000)continue;for(const [at,delta]of [[r.start,1],[r.end,-1]]){const e=events.get(at)||new Map();e.set(r.kind,(e.get(r.kind)||0)+delta);events.set(at,e)}}
 const totals={read:0,listen:0,assistance:0,quiz:0,total:0},counts=new Map<ReadingActivity['kind'],number>();let previous:number|undefined;
 for(const at of [...events.keys()].sort((a,b)=>a-b)){if(previous!==undefined){const kind=priority.find(k=>(counts.get(k)||0)>0);if(kind){totals[kind]+=at-previous;totals.total+=at-previous}}for(const [kind,delta]of events.get(at)!)counts.set(kind,(counts.get(kind)||0)+delta);previous=at}return totals;
}
export function readingRecommendation(records:ReadingStored[],level:typeof LEVELS[number]){
 const eligible=records.filter((r):r is ReadingRecord=>!isTombstone(r)).flatMap(record=>record.sessions.filter(s=>s.cefrLevel===level&&s.endedAt!==null).map(session=>({record,session,score:sessionScore(record,session)}))).filter(r=>r.score.independentFirstPassPercent!==null).sort((a,b)=>b.session.startedAt-a.session.startedAt||a.session.id.localeCompare(b.session.id));
 const seen=new Set<string>();const recent=eligible.filter(r=>!seen.has(r.record.id)&&Boolean(seen.add(r.record.id))).slice(0,3);
 if(recent.length<3)return {ready:false as const,level,message:'Chưa đủ dữ liệu để gợi ý mức. Cần 3 bài khác nhau cùng trình độ, hoàn tất câu hỏi lần đầu không trợ giúp.',storyIds:[] as string[],focus:null};
 const index=LEVELS.indexOf(level),easy=recent.filter(r=>r.session.selfRating?.value==='easy').length,hard=recent.filter(r=>r.session.selfRating?.value==='hard').length;
 let next=level,message='Giữ mức hiện tại và luyện thêm dạng câu còn khó.';
 if(recent.every(r=>r.score.independentFirstPassPercent!>=80)&&easy>=2&&hard===0){next=LEVELS[Math.min(LEVELS.length-1,index+1)];message=next===level?'Bạn có thể tiếp tục ở mức này với chủ đề mới.':'Có thể thử tăng một mức; bạn tự quyết định trước bài tiếp theo.'}
 else if(recent.filter(r=>r.score.independentFirstPassPercent!<60).length>=2||hard>=2){next=LEVELS[Math.max(0,index-1)];message=next===level?'Thử bài ngắn hơn ở mức hiện tại.':'Có thể thử giảm một mức hoặc chọn bài ngắn hơn.'}
 const counts=new Map<QuestionKind,number>();for(const row of recent)for(const k of row.score.wrongKinds)counts.set(k,(counts.get(k)||0)+1);
 const order:QuestionKind[]=['gist','detail','vocabulary','reference','inference'];const focus=order.reduce<QuestionKind|null>((best,k)=>(counts.get(k)||0)>(best?counts.get(best)||0:0)?k:best,null);
 return {ready:true as const,level:next,message,storyIds:recent.map(r=>r.record.id),focus};
}
export function readingStatistics(records:ReadingStored[]){const active=records.filter((r):r is ReadingRecord=>!isTombstone(r));const sessions=active.flatMap(r=>r.sessions.map(s=>({s,score:sessionScore(r,s)})));return {readStories:active.filter(r=>r.readMarks.at(-1)?.isRead).length,quizSessions:sessions.filter(r=>r.score.complete).length,independent:sessions.filter(r=>r.score.independentFirstPassPercent!==null).length,reviewedContexts:new Set(active.flatMap(r=>r.reviews.map(v=>`${r.id}:${v.contextId}`))).size,time:readingActivityTime(active.flatMap(r=>r.sessions.flatMap(s=>s.activity)))}}
export function clozeTerms(text:string,words:string[],seed:string){const clean=(s:string)=>s.trim().toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');const present=new Set(text.split(/\s+/).map(clean));const hash=(s:string)=>Array.from(seed+s).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);return [...new Set(words.map(clean))].filter(w=>w&&!/\s/.test(w)&&present.has(w)).sort((a,b)=>hash(a)-hash(b)||a.localeCompare(b)).slice(0,8)}
