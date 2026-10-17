'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {pageActivities,type ActivityCursor} from '@/lib/cloud/activity-timeline';
import type {ProgressActivity} from '@/lib/cloud/progress';

export default function ActivityTimeline({since,feature,revision}:{since:number;feature:string;revision:number}){
 const [rows,setRows]=useState<ProgressActivity[]>([]),[next,setNext]=useState<ActivityCursor|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const request=useRef(0),busy=useRef(false),pages=useRef(1);
 useEffect(()=>{
  let active=true;const ticket=++request.current;busy.current=true;setLoading(true);setError('');
  void(async()=>{
   const collected:ProgressActivity[]=[];let cursor:ActivityCursor|null=null;
   for(let i=0;i<pages.current;i++){const result=await pageActivities({since,feature,before:cursor});collected.push(...result.rows);cursor=result.next;if(!cursor)break}
   if(active&&ticket===request.current){setRows(collected);setNext(cursor)}
  })().catch(()=>{if(active)setError('Chưa tải được lịch sử. Thử lại nhé.')}).finally(()=>{if(active&&ticket===request.current){busy.current=false;setLoading(false)}});
  return()=>{active=false};
 },[since,feature,revision]);
 const more=async()=>{
  if(busy.current||!next)return;busy.current=true;const ticket=request.current;setLoading(true);setError('');
  try{const result=await pageActivities({since,feature,before:next});if(ticket!==request.current)return;setRows(previous=>[...new Map([...previous,...result.rows].map(row=>[row.id,row])).values()]);setNext(result.next);pages.current++}
  catch{if(ticket===request.current)setError('Chưa tải được lịch sử. Thử lại nhé.')}
  finally{if(ticket===request.current){busy.current=false;setLoading(false)}}
 };
 return <section aria-label="Lịch sử hoạt động" className="cloud-timeline">
  <div role="list" aria-label="Hoạt động đã lưu">{rows.map(row=><div role="listitem" className="cloud-activity-row" key={row.id}>
   <div className="cloud-activity-content"><h3>{row.title}</h3><p>{row.detail} · {new Date(row.at).toLocaleString('vi-VN')}</p></div>
   <Link className="club-button secondary" href={row.href}>Mở bài</Link>
  </div>)}</div>
  {!rows.length&&!loading&&!error&&<p>Chưa có hoạt động ở phần này.</p>}
  {error&&<p role="alert">{error}</p>}{error&&!next?<button type="button" data-intent="secondary" className="club-button secondary" onClick={()=>window.dispatchEvent(new Event('cloud-remote-change'))}>Thử tải lại</button>:null}
  {next?<button type="button" data-intent="secondary" className="club-button secondary cloud-load-more" disabled={loading} onClick={()=>void more()}>{loading?'Đang tải…':'Tải thêm 5 hoạt động'}</button>:loading?<p role="status">Đang tải lịch sử…</p>:null}
 </section>;
}
