'use client';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { CheckCircle2, Circle, GraduationCap, RotateCcw, Trash2 } from 'lucide-react';
import { HistoryFilters, HistoryPagination } from './HistoryControls';
import './practice-workspace.css';
export interface PracticeHistoryRow {id:string;title:string;kind:string;kindLabel:string;icon:ReactNode;level:string;duration:number;progress?:number;complete:boolean;meta?:string}
const normalized=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLocaleLowerCase('vi');
export default function PracticeHistory({name,rows,activeId,kinds=[],levels,onOpen,onDelete,onToggle}:{name:string;rows:PracticeHistoryRow[];activeId?:string|null;kinds?:{value:string;label:string}[];levels:string[];onOpen:(id:string)=>void;onDelete:(event:MouseEvent<HTMLButtonElement>,id:string)=>void;onToggle:(event:MouseEvent<HTMLButtonElement>,id:string)=>void}) {
  const [query,setQuery]=useState(''),[kind,setKind]=useState('all'),[level,setLevel]=useState('all'),[progress,setProgress]=useState('all'),[page,setPage]=useState(1);
  const filtered=rows.filter(r=>normalized(`${r.title} ${r.level} ${r.kindLabel}`).includes(normalized(query.trim()))&&(kind==='all'||r.kind===kind)&&(level==='all'||r.level===level)&&(progress==='all'||(progress==='complete'?r.complete:progress==='not_started'?!r.complete&&!(r.progress&&r.progress>0):!r.complete&&!!r.progress&&r.progress>0)));
  const pages=Math.max(1,Math.ceil(filtered.length/8)),current=Math.min(page,pages),active=!!query||kind!=='all'||level!=='all'||progress!=='all';
  return <section className="practice-history" aria-label={`${name} history`}>
    <h2>History</h2>
    <HistoryFilters query={query} onQuery={v=>{setQuery(v);setPage(1)}} searchLabel="Tìm bài học" active={active}>
      {kinds.length>0&&<label>Dạng bài<select aria-label="Dạng bài" value={kind} onChange={e=>{setKind(e.target.value);setPage(1)}}><option value="all">Tất cả dạng bài</option>{kinds.map(k=><option key={k.value} value={k.value}>{k.label}</option>)}</select></label>}
      <label>Cấp độ<select aria-label="Cấp độ" value={level} onChange={e=>{setLevel(e.target.value);setPage(1)}}><option value="all">Mọi cấp độ</option>{levels.map(l=><option key={l} value={l}>{l}</option>)}</select></label>
      <label>Tiến trình<select aria-label="Tiến trình" value={progress} onChange={e=>{setProgress(e.target.value);setPage(1)}}><option value="all">Mọi tiến trình</option><option value="not_started">Chưa bắt đầu</option><option value="in_progress">Đang học</option><option value="complete">Đã hoàn thành</option></select></label>
    </HistoryFilters>
    <p className="practice-history-count" role="status">{filtered.length} bài học · Trang {current}/{pages}</p>
    {!filtered.length&&<div className="practice-history-empty"><h3>{rows.length?'Không tìm thấy bài phù hợp':'Chưa có bài học đã lưu'}</h3><p>{rows.length?'Thử đổi từ khóa hoặc bộ lọc.':'Bài học của bạn sẽ xuất hiện tại đây.'}</p>{active&&<button type="button" data-intent="ghost" onClick={()=>{setQuery('');setKind('all');setLevel('all');setProgress('all');setPage(1)}}><RotateCcw size={16}/>Xóa bộ lọc</button>}</div>}
    <ul className="practice-history-results">{filtered.slice((current-1)*8,current*8).map(r=><li key={r.id}><article data-active={r.id===activeId}>
      <button type="button" data-intent="ghost" className="practice-history-open" aria-label={`Mở bài ${r.title}`} aria-current={r.id===activeId?'true':undefined} onClick={()=>onOpen(r.id)}>
        <h3 title={r.title}>{r.title}</h3><span className="practice-history-badges"><span>{r.icon}{r.kindLabel}</span><span><GraduationCap size={14}/>{r.level}</span></span>
        <span className="practice-history-meta">{r.duration} phút{r.meta?` · ${r.meta}`:''}</span>
        <progress max={100} value={Math.min(100,Math.max(0,r.progress??0))} aria-label={`Tiến trình ${r.title}`}/><span className="practice-history-status">{r.complete?'Đã hoàn thành':r.progress?`${r.progress}% · Đang học`:'Chưa bắt đầu'}</span>
      </button>
      <div className="practice-history-actions"><button type="button" data-intent="ghost" aria-label={`${r.complete?'Đánh dấu chưa hoàn thành':'Đánh dấu hoàn thành'} ${r.title}`} title={r.complete?'Đánh dấu chưa hoàn thành':'Đánh dấu hoàn thành'} onClick={e=>onToggle(e,r.id)}>{r.complete?<CheckCircle2 size={18} className="text-success"/>:<Circle size={18}/>}</button><button type="button" data-intent="ghost" aria-label={`Xóa bài ${r.title}`} title="Xóa bài học" onClick={e=>onDelete(e,r.id)}><Trash2 size={16}/></button></div>
    </article></li>)}</ul>
    <HistoryPagination current={current} pages={pages} onPage={setPage}/>
  </section>;
}
