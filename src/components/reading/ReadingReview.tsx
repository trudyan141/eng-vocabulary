'use client';
import Button from '@/components/ui/Button';
import {useEffect,useState} from 'react';
import {readingExcerpt} from '@/lib/reading/blocks';
import {getWord} from '@/services/storage';
import type {SavedWord} from '@/types';
import type {ReadingRecord,ReadingSession} from '@/lib/reading/types';
export default function ReadingReview({record,commit,readOnly,onSource}:{record:ReadingRecord;commit:(op:(r:ReadingRecord,s:ReadingSession)=>void)=>Promise<ReadingRecord>;readOnly:boolean;onSource:(context:ReadingRecord['contexts'][number])=>void}){
 const [showAll,setShowAll]=useState(false),[revealed,setRevealed]=useState<Record<string,boolean>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [words,setWords]=useState<Record<string,SavedWord|undefined>>({});
 useEffect(()=>{let active=true;void Promise.all(record.contexts.filter(c=>c.savedWordId).map(async c=>[c.id,await getWord(c.savedWordId!)] as const)).then(rows=>{if(active)setWords(Object.fromEntries(rows))}).catch(()=>{});return()=>{active=false}},[record.contexts]);
 const now=new Date();const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
 const rows=record.contexts.filter(c=>showAll||c.reviewDueLocalDate<=today&&!record.reviews.some(r=>r.contextId===c.id));
 return <section className="reading-panel reading-review"><h2>Ôn từ và cụm trong câu gốc</h2><p>Mục mới lưu đến hạn từ ngày mai. Đây là ôn nhẹ trong Reading; lịch flashcard hiện tại được giữ riêng.</p><Button type="button" variant="ghost" onClick={()=>setShowAll(v=>!v)}>{showAll?'Chỉ xem mục đến hạn':'Xem tất cả mục đã lưu'}</Button>
  {!rows.length&&<p>{record.contexts.length?'Chưa có mục đến hạn. Bạn có thể xem tất cả để ôn lại thủ công.':'Chưa lưu ngữ cảnh nào. Quay lại bài và chọn vài từ hoặc cụm hữu ích.'}</p>}
  <ul className="reading-context-list">{rows.map(c=><li key={c.id}><p>{readingExcerpt(c.sentence,c.start,c.end).before}<strong> ____ </strong>{readingExcerpt(c.sentence,c.start,c.end).after}</p><Button type="button" variant="ghost" onClick={()=>setRevealed(v=>({...v,[c.id]:true}))}>Hiện từ/cụm và nghĩa</Button>{revealed[c.id]&&<><div className="reading-context-heading"><strong>{c.selectedText}</strong>{words[c.id]&&(words[c.id]?.ukIpa||words[c.id]?.usIpa)&&<span>{[words[c.id]?.ukIpa,words[c.id]?.usIpa].filter(Boolean).join(' · ')}</span>}<span>{c.kind==='phrase'?'Cụm từ':'Từ đơn'} · {c.meaningVi}</span></div><p>{readingExcerpt(c.sentence,c.start,c.end).before}{c.quote}{readingExcerpt(c.sentence,c.start,c.end).after}</p>{c.kind==='word'&&c.savedWordId&&!words[c.id]&&<p>Từ đã xóa hoặc chưa tải được. Có thể mở câu gốc để lưu lại.</p>}</>}<Button type="button" variant="ghost" onClick={()=>onSource(c)}>Về câu gốc{c.kind==='word'&&c.savedWordId&&!words[c.id]?' / lưu lại từ':''}</Button><p>{record.reviews.some(r=>r.contextId===c.id)?'Đã ôn':'Đến hạn: '+c.reviewDueLocalDate}</p><Button type="button" variant="secondary" disabled={readOnly||busy||!revealed[c.id]} onClick={()=>{setBusy(true);setError('');void commit(r=>{if(!r.reviews.some(v=>v.contextId===c.id))r.reviews.push({id:`review:${c.id}`,contextId:c.id,reviewedAt:Date.now()})}).catch(e=>setError(e instanceof Error?e.message:'Chưa lưu được việc ôn.')).finally(()=>setBusy(false))}}>Đã ôn</Button></li>)}</ul>{error&&<p role="alert">{error}</p>}
 </section>;
}
