'use client';
import {useState} from 'react';
import Button from '@/components/ui/Button';
import Popup from '@/components/ui/Popup';
import type {ReadingRecord,ReadingSession} from '@/lib/reading/types';
import {sessionScore,readingActivityTime} from '@/lib/reading/progress';
export default function ReadingSummary({record,session,commit,isRead,readOnly,onRead,onReview,onReadAgain,onNext}:{record:ReadingRecord;session:ReadingSession;commit:(op:(r:ReadingRecord,s:ReadingSession)=>void)=>Promise<ReadingRecord>;isRead:boolean;readOnly:boolean;onRead:()=>void;onReview:()=>void;onReadAgain:()=>void;onNext:()=>void}){
 const score=sessionScore(record,session),time=readingActivityTime(session.activity);
 const [text,setText]=useState(session.summaryDraft?.text||''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[popup,setPopup]=useState<'note'|'details'|null>(null);
 const save=async(op:(r:ReadingRecord,s:ReadingSession)=>void)=>{setBusy(true);setError('');try{await commit(op);return true}catch(e){setError(e instanceof Error?e.message:'Chưa lưu được. Thử lại.');return false}finally{setBusy(false)}};
 const set=record.questionSets.find(q=>q.id===session.questionSetId),reported=session.questionFlags.filter(f=>f.kind==='reported').length;
 const retries=session.answerEvents.some(a=>a.ordinal>1);
 const wrong=set?.questions.filter(q=>{const first=session.answerEvents.find(a=>a.questionId===q.id&&a.ordinal===1);return first&&first.optionId!==q.correctOptionId&&!session.questionFlags.some(f=>f.questionId===q.id&&f.kind==='reported')})||[];
 return <section className="reading-panel reading-summary"><h2>Tổng kết bài đọc</h2>
  <p>{isRead?'Đã đánh dấu đọc xong.':'Bạn có thể đánh dấu khi đã đọc xong.'}</p>
  {score.hasQuiz?<div className="reading-summary-result">{score.complete?<><strong>Lần đầu: {score.firstCorrect}/{score.total} câu đúng{score.firstPercent!==null?` (${score.firstPercent}%)`:''}</strong><span>{score.assisted?'Có trợ giúp':session.repeatExposure?'Lần đọc lại':'Lần đầu không trợ giúp'}</span>{retries&&<p>Sau thử lại: {score.latestCorrect}/{score.total} câu đúng.</p>}</>:<><strong>Phần hiểu bài chưa hoàn tất</strong><p>Đã trả lời {score.answered}/{score.total} câu. Bạn có thể quay lại làm tiếp.</p></>}</div>:<p>Đã đọc thư giãn. Chưa có kết quả câu hỏi.</p>}
  {wrong.length>0&&<div><h3>Câu cần xem lại</h3><ul>{wrong.map(q=><li key={q.id}>{q.stem}</li>)}</ul><Button type="button" variant="ghost" onClick={onReadAgain}>Đọc lại đoạn khó</Button></div>}
  <fieldset className="reading-rating" disabled={busy||readOnly}><legend>Bài này với bạn thế nào?</legend><div className="reading-actions">{([['easy','Dễ'],['right','Vừa'],['hard','Khó']] as const).map(([value,label])=><Button type="button" key={value} variant="secondary" aria-pressed={session.selfRating?.value===value} onClick={()=>void save((_,s)=>{s.selfRating={value,at:Date.now()}})}>{label}</Button>)}</div></fieldset>
  <p>{record.contexts.length?`Đã giữ lại ${record.contexts.length} ngữ cảnh từ/cụm trong bài.`:'Chọn vài từ hoặc cụm hữu ích để gặp lại trong lần ôn sau.'}</p>
  <div className="reading-actions"><Button type="button" variant="primary" onClick={onNext}>Chọn bài tiếp</Button><Button type="button" variant="secondary" onClick={onReview}>Ôn từ/cụm</Button></div>
  <div className="reading-actions"><Button type="button" variant="ghost" disabled={busy||readOnly} onClick={onRead}>{isRead?'Bỏ đánh dấu đã đọc':'Đã đọc xong'}</Button><Button type="button" variant="ghost" aria-haspopup="dialog" onClick={()=>setPopup('note')}>Ghi ý chính</Button><Button type="button" variant="ghost" aria-haspopup="dialog" onClick={()=>setPopup('details')}>Chi tiết kết quả</Button></div>
  <Popup open={popup==='note'} onClose={()=>setPopup(null)} title="Ghi ý chính"><label htmlFor="reading-summary-note">Ghi lại 1–2 ý chính (tùy chọn, không chấm điểm)<textarea id="reading-summary-note" maxLength={2000} value={text} disabled={readOnly} onChange={e=>setText(e.target.value)}/></label><div className="app-popup-actions"><Button type="button" disabled={busy||readOnly} onClick={()=>void save((_,s)=>{s.summaryDraft={text,updatedAt:Date.now()}}).then(ok=>{if(ok)setPopup(null)})}>Lưu ghi chú</Button></div>{error&&<p role="alert">{error}</p>}</Popup>
  <Popup open={popup==='details'} onClose={()=>setPopup(null)} title="Chi tiết kết quả"><p>{reported} câu được báo chưa hợp lý và loại khỏi số câu tính điểm.</p><p>Lần đầu và lần thử lại được lưu riêng. {session.repeatExposure?'Đây là lần đọc lại, không dùng để gợi ý tăng mức.':''}</p><p>Ước lượng hoạt động: đọc {Math.round(time.read/60000)} phút · nghe {Math.round(time.listen/60000)} phút · trợ giúp {Math.round(time.assistance/60000)} phút · câu hỏi {Math.round(time.quiz/60000)} phút.</p><p>Thời gian hoạt động không đo tốc độ hay mức hiểu.</p>{session.clozeDraft&&<p>Điền từ: {session.clozeDraft.checked?'đã kiểm tra':'đang làm dở'}. Kết quả tách khỏi quiz.</p>}</Popup>
  {error&&popup!=='note'&&<p role="alert">{error}</p>}
 </section>;
}
