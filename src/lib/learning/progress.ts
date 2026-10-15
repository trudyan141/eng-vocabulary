import {mergeIntervals,intervalMs,type ActiveInterval} from './active-time';
import {LEVELS,type Attempt,type Activity,type Exercise,type Profile} from './types';
export const PROGRESS_RULE='progress-1',ADAPTATION_RULE='adaptation-1';
const formatters=new Map<string,Intl.DateTimeFormat>();
export function localDate(stamp:number,timezone:string){let f=formatters.get(timezone);if(!f){f=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'});if(formatters.size>20)formatters.clear();formatters.set(timezone,f)}return f.format(new Date(stamp))}
function previousDate(date:string){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
export function projectProgress(attempts:Attempt[],events:Activity[],timezone:string,now=Date.now()){
 const unique=[...new Map(attempts.map(a=>[a.id,a])).values()],byId=new Map(unique.map(a=>[a.id,a]));const accepted=[...new Map(events.filter(e=>byId.has(e.attemptId)).map(e=>[e.attemptId,e])).values()];
 const acceptedIntervals=mergeIntervals(accepted.flatMap(e=>e.activeIntervals||[])),perDate=new Map<string,ActiveInterval[]>();for(const interval of acceptedIntervals){let cursor=interval.start;while(cursor<interval.end){const date=localDate(cursor,timezone);let end=interval.end;if(localDate(end-1,timezone)!==date){let low=cursor,high=Math.min(end,cursor+90000000);while(high-low>1){const mid=Math.floor((low+high)/2);if(localDate(mid,timezone)===date)low=mid;else high=mid}end=high}perDate.set(date,[...(perDate.get(date)||[]),{start:cursor,end}]);cursor=end}}
 const days=new Map<string,{ms:number;completed:boolean;ids:string[]}>();for(const e of accepted){const day=localDate(e.createdAt,timezone),old=days.get(day)||{ms:0,completed:false,ids:[]},attempt=byId.get(e.attemptId)!;if(!e.activeIntervals?.length)old.ms+=Math.min(e.activeMs,attempt.activeMs);old.completed||=attempt.status==='completed'&&attempt.answers.every(a=>a.status!=='skipped');old.ids.push(e.id);days.set(day,old)}
 for(const [date,intervals] of perDate){const old=days.get(date)||{ms:0,completed:false,ids:[]};old.ms+=intervalMs(intervals);days.set(date,old)}
 const qualified=[...days].filter(([,v])=>v.ms>=300000||v.completed).map(([key])=>key).sort();let date=localDate(now,timezone);if(!qualified.includes(date))date=previousDate(date);let streak=0;while(qualified.includes(date)){streak++;date=previousDate(date)}
 const answers=unique.flatMap(a=>a.answers),objective=answers.filter(a=>a.score!==null&&['correct','incorrect'].includes(a.status)&&!a.assisted),correct=objective.filter(a=>a.status==='correct').length;
 const completed=unique.filter(a=>a.status==='completed'),badges:{id:string;title:string;ruleVersion:string;evidenceIds:string[]}[]=[];
 if(completed.length)badges.push({id:'first-lesson',title:'Bước nhỏ đầu tiên',ruleVersion:PROGRESS_RULE,evidenceIds:[completed[0].id]});if(qualified.length>=5)badges.push({id:'five-study-days',title:'Năm ngày chăm chỉ',ruleVersion:PROGRESS_RULE,evidenceIds:qualified.slice(0,5).flatMap(d=>days.get(d)!.ids)});
 const contextual=new Map<string,string>();for(const a of unique)for(const answer of a.answers)if(answer.evaluationSource==='ai')for(const word of answer.contextWords||[])contextual.set(word.toLowerCase(),a.id);if(contextual.size>=5)badges.push({id:'five-context-words',title:'Năm từ đã trở thành câu chuyện',ruleVersion:PROGRESS_RULE,evidenceIds:[...new Set([...contextual.values()])]});
 return{activeMs:[...days.values()].reduce((s,d)=>s+d.ms,0),streak,qualified,days,completed:completed.length,traversed:unique.length,correct,total:objective.length,assisted:answers.filter(a=>a.assisted).length,skipped:answers.filter(a=>a.status==='skipped').length,unscored:answers.filter(a=>a.score===null&&a.status==='submitted').length,badges};
}
export function adaptationProposal(profile:Profile,attempts:Attempt[],specs:Exercise[],qualifiedDays:number){
 if(qualifiedDays<3)return null;const ids=new Map(specs.map(e=>[e.id,e]));
 for(const target of ['gist','detail','connected','context'] as const){
 const listening=attempts.filter(a=>ids.get(a.exerciseId)?.target===target&&['speed_listener','connected_speech','dictation_pro','vocab_in_context'].includes(ids.get(a.exerciseId)!.type)).sort((a,b)=>b.createdAt-a.createdAt).slice(0,10);
 const all=listening.flatMap(a=>a.answers),scorable=all.filter(a=>a.score!==null&&['correct','incorrect'].includes(a.status)&&!a.assisted),current=profile.practiceAdjustments?.[target]||profile.listening;if(scorable.length<5||!current)continue;
 const correct=scorable.filter(a=>a.status==='correct').length,rate=correct/scorable.length,hints=all.filter(a=>a.assisted).length/Math.max(1,all.length),shift=rate>=.85&&hints<=.2?1:rate<.6?-1:0,index=LEVELS.indexOf(current),to=LEVELS[Math.min(5,Math.max(0,index+shift))];if(!shift||to===current)continue;
 return{ruleVersion:ADAPTATION_RULE,target,from:current,to,correct,total:scorable.length,hints,evidenceIds:listening.map(a=>a.id),reason:`${target}: ${correct}/${scorable.length} câu nghe tự làm đúng, ${Math.round(hints*100)}% có hỗ trợ; gợi ý ${shift>0?'tăng':'giảm'} một band luyện tập. Các nhóm khác và kết quả CEFR đã đo giữ nguyên.`};
 }return null;
}
