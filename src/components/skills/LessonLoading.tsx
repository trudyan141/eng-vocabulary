'use client';
import {useEffect,useState} from 'react';
import {Check,Loader2} from 'lucide-react';
import type {GenerationStage} from '@/lib/learning/generation';
import './lesson-feedback.css';
const stages=[['opening','Đọc thông tin bài'],['generating','Chuẩn bị nội dung'],['validating','Kiểm tra nội dung'],['saving','Lưu & mở bài']] as const;
export default function LessonLoading({stage,message,onCancel}:{stage:GenerationStage;message:string;onCancel:()=>void}){
 const [seconds,setSeconds]=useState(0);
 useEffect(()=>{const start=Date.now();const timer=setInterval(()=>setSeconds(Math.floor((Date.now()-start)/1000)),1000);return()=>clearInterval(timer)},[]);
 const current=stage==='waiting'?1:Math.max(0,stages.findIndex(([id])=>id===stage));
 return <section className="lesson-loading" aria-busy="true" aria-labelledby="lesson-loading-title"><h1 id="lesson-loading-title">Đang chuẩn bị bài luyện</h1><p role="status">{message}</p>
 <progress className="lesson-loading-progress" aria-label="Tiến độ chuẩn bị bài"/>
 <ol className="lesson-loading-steps">{stages.map(([id,label],index)=><li key={id} aria-current={index===current?'step':undefined} data-state={index<current?'done':index===current?'current':'pending'}>{index<current?<Check size={17} aria-hidden="true"/>:index===current?<Loader2 className="animate-spin" size={17} aria-hidden="true"/>:<span aria-hidden="true" className="lesson-loading-dot"/>}<span>{label}</span></li>)}</ol>
 <p className="lesson-loading-elapsed">Đã chờ {seconds} giây{seconds>=15?' · Vẫn đang xử lý. Bạn có thể huỷ và dùng bài biên soạn.':''}</p>
 <p className="club-sub">AI không cung cấp phần trăm hoàn thành. Mỗi yêu cầu AI có giới hạn 45 giây; toàn bộ lượt mở bài tối đa 90 giây. Nếu có lỗi, thông báo sẽ xuất hiện tại đây.</p>
 <button data-intent="secondary" type="button" className="club-button secondary" onClick={onCancel}>Huỷ tạo bài</button></section>;
}
