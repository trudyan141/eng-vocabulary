import {intervalMs,type ActiveInterval} from '@/lib/learning/active-time';
import {localDate} from '@/lib/learning/progress';
import type {StudyEvent,PracticeDraft} from './practice';
export interface ProgressActivity {id:string;feature:string;title:string;at:number;href:string;completed:boolean;detail:string}
export function projectAppProgress(events:StudyEvent[],intervals:ActiveInterval[],activities:ProgressActivity[],zone:string,now=Date.now(),since=Number.NEGATIVE_INFINITY){
 const validActivities=activities.filter(a=>Number.isFinite(a.at)&&a.at>=0&&a.at<=now+60000);
 const uniqueEvents=[...new Map(events.map(e=>[e.id,e])).values()];
 const accepted=uniqueEvents.filter(e=>e.type==='active'&&Number.isFinite(e.start)&&Number.isFinite(e.end)&&e.end!>e.start!&&e.end!-e.start!<=20000).map(e=>({start:e.start!,end:e.end!}));
 const all=[...intervals,...accepted].filter(r=>r.end>=r.start&&r.end<=now+60000);const total=intervalMs(all.map(r=>({start:Math.max(r.start,since),end:r.end})).filter(r=>r.end>r.start));
 const daily=new Map<string,ActiveInterval[]>();for(const r of all){let start=r.start;while(start<r.end){const day=localDate(start,zone);let end=r.end;if(localDate(end-1,zone)!==day){let low=start,high=end;while(high-low>1){const mid=Math.floor((low+high)/2);if(localDate(mid,zone)===day)low=mid;else high=mid}end=high}daily.set(day,[...(daily.get(day)||[]),{start,end}]);start=end}}
 const days=new Set([...daily].filter(([,v])=>intervalMs(v)>=300000).map(([day])=>day));
 for(const a of validActivities)if(a.completed)days.add(localDate(a.at,zone));let date=localDate(now,zone);const previous=(v:string)=>{const d=new Date(`${v}T12:00:00Z`);d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};if(!days.has(date))date=previous(date);let streak=0;while(days.has(date)){streak++;date=previous(date)}
 const completions=[...new Map(validActivities.filter(a=>a.completed).map(a=>[a.id,a])).values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
 const usedWords=[...new Set(uniqueEvents.filter(e=>e.at<=now+60000&&e.at>=0&&e.type==='answer'&&e.score===100&&!e.assisted&&e.wordId).map(e=>e.wordId!))].sort();
 const badges=[];if(completions.length)badges.push({id:'first-completed',label:'Hoàn tất bài đầu tiên',ruleVersion:'app-progress-1',evidenceIds:[completions[0].id]});if(usedWords.length>=5)badges.push({id:'five-context-words',label:'Luyện viết độc lập với 5 từ',ruleVersion:'app-progress-1',evidenceIds:usedWords.slice(0,5)});if(days.size>=5)badges.push({id:'five-study-days',label:'Tích lũy 5 ngày học',ruleVersion:'app-progress-1',evidenceIds:[...days].sort().slice(0,5)});
 const periodEvents=uniqueEvents.filter(e=>e.at>=since&&e.at<=now+60000);
 return {badges,activeMs:total,streak,days:days.size,lookups:periodEvents.filter(e=>e.type==='lookup').length,reviews:periodEvents.filter(e=>e.type==='review').length,pronunciationAttempts:periodEvents.filter(e=>e.type==='pronunciation').length,answers:periodEvents.filter(e=>e.type==='answer').length,activities:[...new Map(validActivities.filter(a=>a.at>=since).map(a=>[a.id,a])).values()].sort((a,b)=>b.at-a.at),ruleVersion:'app-progress-1'};
}
export const practiceActivity=(r:PracticeDraft):ProgressActivity=>({id:`practice:${r.id}`,feature:r.feature,title:r.title,at:r.updatedAt,href:r.href,completed:false,detail:'Bản nháp đã lưu · học tiếp'});
