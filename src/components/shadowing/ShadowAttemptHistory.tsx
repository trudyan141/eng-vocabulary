'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {shadowAttemptHistory,type ShadowHistoryCursor} from '@/lib/shadowing/repository';
import {exerciseHref} from '@/lib/learning/curriculum';
import type {Attempt,Exercise} from '@/lib/learning/types';
export default function ShadowAttemptHistory({exercise}:{exercise:Exercise}){
 const [rows,setRows]=useState<Attempt[]>([]),[next,setNext]=useState<ShadowHistoryCursor|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let active=true;void shadowAttemptHistory(exercise.id).then(p=>{if(active){setRows(p.rows);setNext(p.next)}}).catch(()=>{if(active)setError('Chưa tải được các buổi đã lưu.')}).finally(()=>{if(active)setBusy(false)});return()=>{active=false}},[exercise.id]);
 async function more(){if(!next||busy)return;setBusy(true);try{const p=await shadowAttemptHistory(exercise.id,next);setRows(old=>[...old,...p.rows]);setNext(p.next)}catch{setError('Chưa tải thêm được. Hãy thử lại.')}finally{setBusy(false)}}
 return <div>{rows.map(a=><p key={a.id}><Link className="shadow-plain" href={exerciseHref(exercise).replace('/skills/training','/speaking/shadowing')+`&attemptId=${encodeURIComponent(a.id)}`}>{new Date(a.createdAt).toLocaleString('vi-VN')} · {a.answers.filter(x=>x.status==='submitted').length} câu luyện · {a.status==='incomplete'?'Còn câu bỏ qua':'Đã lưu buổi'}</Link></p>)}{!rows.length&&!busy?<p>Chưa có buổi hoàn tất đã lưu.</p>:null}{error?<p role="alert">{error}</p>:null}{busy?<p role="status">Đang tải…</p>:null}{next?<button data-intent="secondary" className="club-button secondary" disabled={busy} onClick={()=>void more()}>Tải thêm 5 buổi</button>:null}</div>;
}
