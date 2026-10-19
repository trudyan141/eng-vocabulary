'use client';
import './cloud-learning.css';
import {useEffect,useState} from 'react';
import ActivityTimeline from './ActivityTimeline';
import {getDB,getRawDB} from '@/services/storage';
import {learningStorage} from '@/lib/cloud/storage';
import {currentScope} from '@/lib/cloud/scope';
import {projectAppProgress,type ProgressActivity} from '@/lib/cloud/progress';
import {entityActivities,refreshActivityTimeline} from '@/lib/cloud/activity-timeline';
import type {StudyEvent} from '@/lib/cloud/practice';
import type {ActiveInterval} from '@/lib/learning/active-time';
import {useCloud} from './CloudProvider';
async function load(period:string){
 await getDB();const db=await getRawDB(),events:StudyEvent[]=[],intervals:ActiveInterval[]=[],rows:ProgressActivity[]=[];let words=0;
 const tx=db.transaction('cloudEntities');let cursor=await tx.store.index('by-scope').openCursor(currentScope());
 while(cursor){const entity=cursor.value;
  if(!entity.deleted){
   if(entity.kind==='words')words++;
   if(entity.kind==='events'){const e=entity.value as StudyEvent;events.push({id:e.id,feature:e.feature,resourceId:'',type:e.type,at:e.at,start:e.start,end:e.end,wordId:e.wordId,score:e.score,assisted:e.assisted})}
   if(entity.kind==='skillActivity')intervals.push(...(entity.value as {activeIntervals:ActiveInterval[]}).activeIntervals||[]);
   if(entity.kind==='readingLearning'){const record=entity.value as {sessions?:{activity:ActiveInterval[]}[]};for(const session of record.sessions||[])intervals.push(...session.activity||[])}
   for(const activity of entityActivities(entity)){
    if(entity.kind==='local'&&(learningStorage.getItem(`speaking_deleted_${activity.id}`)||learningStorage.getItem(`dictation_deleted_${activity.id}`)))continue;
    rows.push({...activity,title:'',detail:'',href:''});
   }
  }
  cursor=await cursor.continue();
 }
 await tx.done;
 const now=Date.now(),start=new Date(now);start.setHours(0,0,0,0);if(period!=='all')start.setDate(start.getDate()-Number(period)+1);
 const projected=projectAppProgress(events,intervals,rows,Intl.DateTimeFormat().resolvedOptions().timeZone,now,period==='all'?Number.NEGATIVE_INFINITY:start.getTime());
 await refreshActivityTimeline();const {activities,...summary}=projected;
 return {...summary,activityCount:activities.length,features:[...new Set(activities.map(a=>a.feature))],since:period==='all'?0:start.getTime(),refreshedAt:Date.now(),words};
}
export default function AppProgress(){const [data,setData]=useState<Awaited<ReturnType<typeof load>>|null>(null),[error,setError]=useState(''),[filter,setFilter]=useState('all'),[period,setPeriod]=useState('7');const cloud=useCloud();useEffect(()=>{let active=true;const refresh=()=>{void load(period).then(d=>{if(active){setData(d);setError('')}}).catch(()=>{if(active)setError('Chưa đọc được tiến bộ. Dữ liệu vẫn được giữ.')})};refresh();window.addEventListener('cloud-local-change',refresh);window.addEventListener('cloud-remote-change',refresh);return()=>{active=false;window.removeEventListener('cloud-local-change',refresh);window.removeEventListener('cloud-remote-change',refresh)}},[cloud?.status.lastSync,period]);
 if(error)return <section className="club-panel"><p role="alert">{error}</p></section>;if(!data)return <p role="status">Đang tổng hợp tiến bộ…</p>;
 return <section className="club-panel mb-6 cloud-section" aria-label="Tiến bộ toàn ứng dụng"><h2>Mọi phần bạn đã luyện</h2><label className="club-form-row">Khoảng thời gian<select className="club-select" value={period} onChange={e=>setPeriod(e.target.value)}><option value="7">7 ngày gần đây</option><option value="30">30 ngày gần đây</option><option value="all">Từ khi bắt đầu</option></select></label><div className="club-metrics"><div><strong>{Math.floor(data.activeMs/60000)}</strong><span>Phút luyện tập</span></div><div><strong>{data.streak}</strong><span>Ngày liên tiếp · mọi thời điểm</span></div><div><strong>{data.reviews}</strong><span>Lượt ôn thẻ tự đánh giá</span></div><div><strong>{data.words}</strong><span>Từ trong bộ sưu tập</span></div></div><p className="club-note">{data.activityCount?'Bạn đang tiến bộ từng ngày.':'Bắt đầu với một bài luyện nhỏ nhé.'} · {data.lookups} lượt tra từ · {data.pronunciationAttempts} lượt luyện phát âm · {data.answers} lượt kiểm tra viết.</p>{data.badges.length>0&&<div className="club-note" aria-label="Cột mốc đã đạt"><strong>Cột mốc của bạn</strong><p>{data.badges.map(b=>b.label).join(' · ')}</p></div>}<label className="club-form-row">Phần học<select className="club-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tất cả</option>{data.features.map(f=><option key={f} value={f}>{({reading:'Đọc tự tạo','reading-news':'Tin tức',listening:'Nghe',roleplay:'Roleplay',opinions:'Opinions',custom_qa:'Your questions',vocabulary:'Từ vựng',writing:'Viết',skills:'Skills'} as Record<string,string>)[f]||f}</option>)}</select></label><h3 className="mt-4">Học tiếp & lịch sử gần đây</h3><ActivityTimeline key={`${period}:${filter}`} since={data.since} feature={filter} revision={data.refreshedAt}/></section>;
}
