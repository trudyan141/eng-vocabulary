'use client';
import Button from '@/components/ui/Button';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,CircleAlert,RotateCcw} from 'lucide-react';
import Popup from '@/components/ui/Popup';
import {useEffect,useRef,useState} from 'react';
import type {ReadingRecord,ReadingSession,ReadingSpan} from '@/lib/reading/types';
import {sessionScore} from '@/lib/reading/progress';
export default function ReadingQuiz({record,session,commit,onEvidence,onFinish,onCreate,busy,readOnly}:{record:ReadingRecord;session:ReadingSession;commit:(mutation:(record:ReadingRecord,session:ReadingSession)=>void)=>Promise<ReadingRecord>;onEvidence:(e:ReadingSpan[])=>void;onFinish:()=>void;onCreate:(another?:boolean)=>void;busy:boolean;readOnly:boolean}){
 const set=record.questionSets.find(q=>q.id===session.questionSetId);const [index,setIndex]=useState(()=>Math.max(0,set?.questions.findIndex(q=>!session.answerEvents.some(a=>a.questionId===q.id))||0));
 const [chosen,setChosen]=useState<Record<string,string>>({}),[retry,setRetry]=useState<Record<string,boolean>>({}),[popup,setPopup]=useState<'hint'|'more'|null>(null),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const legend=useRef<HTMLLegendElement>(null);
 useEffect(()=>{legend.current?.focus()},[index,set?.id]);
 const guard=useRef(false),eventId=useRef<Record<string,string>>({});
 if(!set)return <section className="reading-panel reading-quiz"><h2>Kiểm tra hiểu bài</h2><p>Bài này chưa có bộ câu hỏi. Bạn vẫn đọc và lưu từ bình thường.</p><Button type="button" variant="primary" disabled={busy||readOnly} onClick={()=>onCreate()}>Tạo câu hỏi cho bài này</Button></section>;
 const q=set.questions[Math.min(index,set.questions.length-1)],answers=session.answerEvents.filter(a=>a.questionId===q.id).sort((a,b)=>a.ordinal-b.ordinal),answer=answers.at(-1),locked=Boolean(answer)&&!retry[q.id];
 const value=chosen[q.id]??session.draftAnswers[q.id]?.optionId??'';
 const score=sessionScore(record,session);
 const run=async(work:()=>Promise<unknown>)=>{if(guard.current)return;guard.current=true;setSaving(true);setError('');try{await work()}catch(e){setError(e instanceof Error?e.message:'Chưa lưu được. Thử lại.')}finally{guard.current=false;setSaving(false)}};
 const submit=()=>run(async()=>{if(!value)return;const attemptKey=`${q.id}:${answers.length+1}`;eventId.current[attemptKey]??=crypto.randomUUID();const id=eventId.current[attemptKey];await commit((_,s)=>{if(s.answerEvents.some(a=>a.id===id))return;const previous=s.answerEvents.filter(a=>a.questionId===q.id);if(!retry[q.id]&&previous.length)throw Error('Câu này đã có đáp án đầu tiên. Tải lại để xem kết quả.');s.draftAnswers[q.id]={optionId:value,revision:(s.draftAnswers[q.id]?.revision||0)+1,updatedAt:Date.now()};s.answerEvents.push({id,questionSetId:set.id,questionId:q.id,optionId:value,ordinal:previous.length+1,at:Date.now(),helpUsed:s.helpEvents.length>0})});delete eventId.current[`${q.id}:${answers.length+1}`];setRetry(r=>({...r,[q.id]:false}))});
 const flag=(kind:'reported'|'skipped')=>run(async()=>{const id=crypto.randomUUID();await commit((_,s)=>{if(!s.questionFlags.some(f=>f.questionId===q.id&&f.kind===kind))s.questionFlags.push({id,questionId:q.id,kind,at:Date.now()})});if(index<set.questions.length-1)setIndex(index+1);else onFinish()});
 return <section className="reading-panel reading-quiz" aria-label="Kiểm tra hiểu bài"><header className="reading-quiz-heading"><p role="status">Câu {index+1}/{set.questions.length}</p><span>{set.source==='curated'?'Biên soạn sẵn':'AI tạo — có thể báo câu chưa hợp lý'}</span></header>
  <fieldset disabled={readOnly||saving||locked}><legend ref={legend} tabIndex={-1}>{q.stem}</legend>{q.options.map(option=><label key={option.id}><input type="radio" name={`question-${q.id}`} value={option.id} checked={locked?answer?.optionId===option.id:value===option.id} onChange={()=>{
   setChosen(v=>({...v,[q.id]:option.id}));
  }}/><span>{option.text}</span></label>)}</fieldset>
  {!locked&&<Button type="button" variant="primary" disabled={!value||saving||readOnly} onClick={()=>void submit()}>{saving?'Đang lưu…':retry[q.id]?'Lưu lần thử lại':'Trả lời'}</Button>}
  {locked&&<div className="reading-quiz-feedback" data-correct={answer!.optionId===q.correctOptionId} role="status">
   <div className="reading-quiz-verdict">{answer!.optionId===q.correctOptionId?<CheckCircle2 size={20} aria-hidden="true"/>:<CircleAlert size={20} aria-hidden="true"/>}<strong>{answer!.optionId===q.correctOptionId?'Đúng':'Cần xem lại'}</strong></div>
   <p>{q.explanationVi}</p><p className="reading-quiz-answer">Đáp án: <strong>{q.options.find(o=>o.id===q.correctOptionId)?.text}</strong></p>
   <div className="reading-quiz-feedback-actions"><Button type="button" className="reading-quiz-utility" variant="ghost" onClick={()=>onEvidence(q.evidence)}><BookOpen size={16} aria-hidden="true"/>Xem dẫn chứng trong bài</Button><Button type="button" className="reading-quiz-utility" variant="ghost" disabled={readOnly} onClick={()=>{setRetry(r=>({...r,[q.id]:true}));setChosen(r=>({...r,[q.id]:''}));delete eventId.current[`${q.id}:${answers.length+1}`]}}><RotateCcw size={16} aria-hidden="true"/>Thử lại câu này</Button></div>
  </div>}
  <Popup open={popup==='hint'} onClose={()=>setPopup(null)} title="Gợi ý câu hỏi"><p>{q.hintVi}</p></Popup>
  <Popup open={popup==='more'} onClose={()=>setPopup(null)} title="Tùy chọn câu hỏi"><div className="reading-options-body"><Button type="button" variant="secondary" disabled={saving||readOnly} onClick={()=>{setPopup(null);void flag('reported')}}>Câu hỏi chưa hợp lý</Button><Button type="button" variant="ghost" disabled={busy||saving||readOnly} onClick={()=>{setPopup(null);onCreate(true)}}>{set.source==='curated'?'Làm lại bộ câu hỏi':'Bộ câu hỏi khác'}</Button></div></Popup>
  {error&&<p role="alert">{error}</p>}
  <footer className="reading-quiz-footer">
   <div className="reading-quiz-tools">{!locked&&<><Button type="button" className="reading-quiz-utility" variant="ghost" aria-haspopup="dialog" disabled={saving||readOnly} onClick={()=>void run(async()=>{await commit((_,s)=>{s.helpEvents.push({id:crypto.randomUUID(),kind:'quiz-hint',questionId:q.id,at:Date.now()})});setPopup('hint')})}>Gợi ý</Button><Button type="button" className="reading-quiz-utility" variant="ghost" disabled={saving||readOnly} onClick={()=>void flag('skipped')}>Bỏ qua</Button></>}<Button type="button" className="reading-quiz-utility" variant="ghost" aria-haspopup="dialog" disabled={saving} onClick={()=>setPopup('more')}>Thêm</Button><p>Đã trả lời {score.answered}/{score.total} câu hợp lệ.</p></div>
   <nav className="reading-quiz-navigation" aria-label="Điều hướng câu hỏi"><Button type="button" variant="ghost" disabled={index===0||saving} onClick={()=>setIndex(i=>i-1)}><ArrowLeft size={16} aria-hidden="true"/>Câu trước</Button>{index<set.questions.length-1?<Button type="button" variant={locked?'primary':'secondary'} disabled={saving} onClick={()=>setIndex(i=>i+1)}>Câu tiếp<ArrowRight size={16} aria-hidden="true"/></Button>:<Button type="button" variant={locked?'primary':'secondary'} disabled={saving} onClick={onFinish}>Xem tổng kết<ArrowRight size={16} aria-hidden="true"/></Button>}</nav>
  </footer>
 </section>;
}
