'use client';
import { learningStorage } from '@/lib/cloud/storage';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Trash2, CheckCircle2, Circle, MessagesSquare, MessageCircle, List, GraduationCap } from 'lucide-react';
import {toast} from 'sonner';
import { deleteSpeaking, readSpeakingArchive } from '@/services/speakingStorage';
import { filterSpeakingHistory, type SpeakingHistoryRow, type HistoryProgress } from '@/lib/speaking-history';
import './speaking-workspace.css';
import PracticeHistoryPage from '@/components/practice/PracticeHistoryPage';
import {HistoryLessonCard,HistoryLessonGrid,HistoryBadge} from '@/components/practice/HistoryLessonCards';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
const names: Record<string,string> = { roleplay:'Roleplay', opinions:'Opinions', custom_qa:'Your questions' };
const pageSize = 8;
export default function SpeakingHistory({embedded=false,activeId,refreshKey,onOpen,onDeleted,onArchive}:{embedded?:boolean;activeId?:string;refreshKey?:number;onOpen?:(id:string)=>Promise<void>;onDeleted?:(id:string)=>void;onArchive?:()=>Promise<void>}) {
    const [deleting,setDeleting]=useState<string|null>(null),[confirm,setConfirm]=useState<string|null>(null),[deleteError,setDeleteError]=useState('');
    const remove=async(id:string)=>{setDeleting(id);setDeleteError('');try{await deleteSpeaking(id);const data=readSpeakingArchive(learningStorage);setRows(data.rows);setWarnings(data.warnings);setConfirm(null);onDeleted?.(id);toast.success('Đã xóa buổi Speaking')}catch{setDeleteError('Chưa xóa được. Dữ liệu vẫn được giữ; thử lại.')}finally{setDeleting(null)}};
    const [rows,setRows]=useState<SpeakingHistoryRow[]>([]), [loading,setLoading]=useState(true), [warnings,setWarnings]=useState(0);
    const [query,setQuery]=useState(''), [mode,setMode]=useState('all'), [status,setStatus]=useState('all'), [progress,setProgress]=useState<HistoryProgress>('all'), [page,setPage]=useState(1);
    useEffect(() => {
        // Hydrate browser-only storage and URL together after mounting.
        const timer = window.setTimeout(() => {
        const params=new URLSearchParams(embedded?'':window.location.search);
        setQuery(params.get('q')||'');setMode(params.get('mode')||'all');setStatus(params.get('status')||'all');setProgress((params.get('progress')||'all') as HistoryProgress);setPage(Math.max(1,Math.floor(Number(params.get('page'))||1)));
        const load=()=>{try { const data=readSpeakingArchive(learningStorage);setRows(data.rows);setWarnings(data.warnings); } catch { setWarnings(1); } setLoading(false);};
        load();
        }, 0);
        const refresh=()=>{try{const data=readSpeakingArchive(learningStorage);setRows(data.rows);setWarnings(data.warnings)}catch{setWarnings(1)}};
        window.addEventListener('storage',refresh);return()=>{window.clearTimeout(timer);window.removeEventListener('storage',refresh)};
    },[embedded]);
    useEffect(()=>{if(refreshKey===undefined)return;const timer=window.setTimeout(()=>{try{const data=readSpeakingArchive(learningStorage);setRows(data.rows);setWarnings(data.warnings)}catch{setWarnings(1)}},0);return()=>window.clearTimeout(timer)},[refreshKey]);
    const filtered=filterSpeakingHistory(rows,query,mode,status,progress), pages=Math.max(1,Math.ceil(filtered.length/pageSize)), current=Math.min(page,pages);
    useEffect(()=>{
        if(loading||embedded)return;
        const params=new URLSearchParams();if(query)params.set('q',query);if(mode!=='all')params.set('mode',mode);if(status!=='all')params.set('status',status);if(progress!=='all')params.set('progress',progress);if(current>1)params.set('page',String(current));
        window.history.replaceState(null,'',`/speaking/history${params.size?'?'+params:''}`);
    },[query,mode,status,progress,current,loading,embedded]);
    const Card=embedded?'article':HistoryLessonCard,Grid=embedded?'ul':HistoryLessonGrid;
    const content=<section className={embedded?'sp-history-rail':'sp-archive'} aria-label="Speaking history">
      {embedded&&<h2>History</h2>}
      <HistoryFilters className="sp-history-filter-toggle" query={query} onQuery={v=>{setQuery(v);setPage(1)}} searchLabel="Tìm buổi học" expanded={!embedded} wide={!embedded} panel={!embedded} active={!!query||mode!=='all'||status!=='all'||progress!=='all'}>
      <label>Dạng bài<select aria-label="History mode" value={mode} onChange={e=>{setMode(e.target.value);setPage(1)}}><option value="all">Tất cả dạng bài</option>{Object.entries(names).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
      <label>Buổi học<select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="all">Tất cả buổi</option><option value="active">Đang luyện</option><option value="ended">Đã kết thúc</option></select></label>
      <label>Tiến trình<select value={progress} onChange={e=>{setProgress(e.target.value as HistoryProgress);setPage(1)}}><option value="all">Mọi tiến trình</option><option value="not_started">Chưa trả lời / đạt mục tiêu</option><option value="in_progress">Đang hoàn thành</option><option value="complete">Hoàn thành 100%</option><option value="review">Có câu cần ôn</option></select></label>
      </HistoryFilters>
      {warnings>0&&<p role="alert">Có {warnings} bản ghi không đọc được. Dữ liệu gốc được giữ nguyên; các buổi còn lại vẫn mở được.</p>}
      <p role="status" className="sp-note">{loading?'Đang tải lịch sử…':`${filtered.length} buổi học · Trang ${current}/${pages}`}</p>
      {!loading&&!filtered.length&&<div className="sp-history-empty"><h2>{rows.length?'Không tìm thấy buổi phù hợp':'Chưa có buổi học đã lưu'}</h2><p>{rows.length?'Thử đổi từ khóa hoặc bộ lọc.':'Bắt đầu một bài luyện, tiến trình sẽ xuất hiện tại đây.'}</p><Link href="/speaking/roleplay?new=1">Chọn dạng bài luyện</Link></div>}
      {deleteError&&<p role="alert">{deleteError}</p>}
      <Grid className="sp-history-results">{filtered.slice((current-1)*pageSize,current*pageSize).map(r=><li key={r.id}><Card data-active={r.id===activeId}>
        <div className="sp-history-card-main">
          <Link href={`/speaking/roleplay?session=${encodeURIComponent(r.id)}`} aria-label={`Mở buổi ${r.title}`} aria-current={r.id===activeId?'page':undefined} aria-disabled={!r.readable} onClick={e=>{if(!r.readable){e.preventDefault();return}if(onOpen){e.preventDefault();void onOpen(r.id)}}} className="sp-history-card-link">
            <h2 title={r.title}>{r.title}</h2>{r.percent===100?<CheckCircle2 size={18} className="sp-history-done" aria-label="Hoàn thành"/>:<Circle size={18} className="sp-history-state" aria-label={r.isCompleted?'Đã kết thúc':'Đang luyện'}/>}
            <span className="sp-history-badges">
              <HistoryBadge className="sp-history-badge sp-history-mode" data-mode={r.speakingType}>{r.speakingType==='roleplay'?<MessagesSquare size={14} aria-hidden="true"/>:r.speakingType==='opinions'?<MessageCircle size={14} aria-hidden="true"/>:<List size={14} aria-hidden="true"/>}{names[r.speakingType]||'Speaking'}</HistoryBadge>
              <HistoryBadge className="sp-history-badge sp-history-level"><GraduationCap size={14} aria-hidden="true"/>{r.mode} {r.level}</HistoryBadge>
            </span>
            <span className="sp-history-meta">{r.isCompleted?'Đã kết thúc':'Đang luyện'} · {r.attempts} lần trả lời{r.review?` · ${r.review} cần ôn`:''}</span>
            <div className="sp-history-progress">{r.percent===null?<span>Chưa có dữ liệu tiến trình</span>:<><progress aria-label={`Tiến trình ${r.title}`} max={100} value={r.percent}/><span>{r.answered}/{r.total} {r.speakingType==='roleplay'?'mục tiêu':'câu hỏi'} · {r.percent}%</span></>}</div>
          </Link>
          {!r.readable&&<span className="sp-note">Thiếu bản đầy đủ</span>}
        </div>
        <div className="sp-history-delete">{confirm===r.id?<div role="group" aria-label={`Xác nhận xóa ${r.title}`}><span>Xóa buổi này?</span><button data-intent="danger" disabled={!!deleting} onClick={()=>void remove(r.id)}>Xóa</button><button data-intent="secondary" disabled={!!deleting} onClick={()=>setConfirm(null)}>Giữ lại</button></div>:<button data-intent="ghost" className="sp-delete-icon" aria-label={`Xóa buổi ${r.title}`} title="Xóa buổi học" onClick={()=>setConfirm(r.id)}><Trash2 size={16}/></button>}</div>
      </Card></li>)}</Grid>
      <HistoryPagination className="sp-history-pagination" current={current} pages={pages} onPage={setPage}/>
      {embedded&&<Link className="sp-history-full" aria-label="Lịch sử" href="/speaking/history" onClick={onArchive?e=>{e.preventDefault();void onArchive()}:undefined}>Xem toàn bộ lịch sử <ArrowUpRight size={15}/></Link>}
    </section>;
    return embedded?content:<PracticeHistoryPage name="Speaking" backHref="/speaking/roleplay?new=1" newHref="/speaking/roleplay?new=1">{content}</PracticeHistoryPage>;
}
