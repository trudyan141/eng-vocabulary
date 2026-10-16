'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,BookOpen,Loader2,MessageSquare,Send} from 'lucide-react';
import {useSettings} from '@/hooks/useSettings';
import {DEFAULT_READING_SPEC,DEFAULT_READING_PREFERENCES,parseReadingSpec,specConflict} from '@/lib/reading/spec';
import {LEVELS,type ReadingSpec} from '@/lib/reading/types';
import {curatedReadings} from '@/lib/reading/curated';
import Button from '@/components/ui/Button';
import {joinPracticePrompt,splitPracticePrompt} from '@/lib/practice-prompt';

interface Props {
 busy:boolean;cooldown?:boolean;phase:string;error:string;
 onGenerate:(spec:ReadingSpec,another?:boolean)=>void;
 onSample:(id:string)=>void;onCancel:()=>void;onRecover:()=>void;
 canRecover:boolean;onContinue?:()=>void;continueTitle?:string;
}
export default function ReadingSetup({busy,cooldown=false,phase,error,onGenerate,onSample,onCancel,onRecover,canRecover,onContinue,continueTitle}:Props){
 const {settings,updateSettings}=useSettings();
 const [spec,setSpec]=useState<ReadingSpec>(()=>({...DEFAULT_READING_SPEC,...settings.reading?.lastSpec,extraInstructions:''}));
 const [localError,setLocalError]=useState('');
 const [prompt,setPrompt]=useState(()=>joinPracticePrompt(spec.topic,spec.extraInstructions));
 const changePrompt=(value:string)=>{setPrompt(value);change(splitPracticePrompt(value));};
 const submitting=useRef(false);
 const change=(patch:Partial<ReadingSpec>)=>{setSpec(s=>({...s,...patch}));setLocalError('')};
 const submit=async(another=false)=>{
  if(submitting.current||busy||cooldown)return;submitting.current=true;
  try{
   const chosen=parseReadingSpec(spec),conflict=specConflict(chosen);if(conflict)throw Error(conflict);
   await updateSettings({reading:{...(settings.reading||DEFAULT_READING_PREFERENCES),lastSpec:{schemaVersion:1,format:chosen.format,studyMode:chosen.studyMode,cefrLevel:chosen.cefrLevel,durationMinutes:chosen.durationMinutes,topic:chosen.topic}}});
   onGenerate(chosen,another);
  }catch(e){setLocalError(e instanceof Error?e.message:'Chưa lưu được lựa chọn. Thử lại.')}
  finally{submitting.current=false}
 };
 return <section className="practice-setup reading-setup">
  <header><h1>Đọc một chút, hiểu thêm nhiều.</h1><p className="practice-setup-description">Chọn chủ đề bạn thích. Phần còn lại, học theo nhịp của bạn.</p></header>
  {onContinue&&<div className="reading-continue"><div><span>Đang đọc</span><strong>{continueTitle}</strong></div><Button type="button" variant="secondary" onClick={onContinue}>Đọc tiếp <ArrowRight size={16} aria-hidden="true"/></Button></div>}
  <form onSubmit={e=>{e.preventDefault();void submit()}}>
   <div className="reading-format-row"><div className="practice-mode-tabs" role="group" aria-label="Reading mode">
    <Button type="button" variant="ghost" disabled={busy} aria-pressed={spec.format==='story'} onClick={()=>change({format:'story'})}><BookOpen size={17} aria-hidden="true"/>Truyện</Button>
    <Button type="button" variant="ghost" disabled={busy} aria-pressed={spec.format==='conversation'} onClick={()=>change({format:'conversation'})}><MessageSquare size={17} aria-hidden="true"/>Hội thoại</Button>
   </div></div>
   <div className="reading-setup-fields">
    <label htmlFor="reading-level">Trình độ<select id="reading-level" value={spec.cefrLevel} disabled={busy} onChange={e=>change({cefrLevel:e.target.value as ReadingSpec['cefrLevel']})}>{LEVELS.map((level,i)=><option key={level} value={level}>{level} · {['Mới bắt đầu','Cơ bản','Trung cấp','Khá','Nâng cao','Thành thạo'][i]}</option>)}</select></label>
    <label htmlFor="reading-duration">Thời lượng<select id="reading-duration" value={spec.durationMinutes} disabled={busy} onChange={e=>change({durationMinutes:Number(e.target.value) as ReadingSpec['durationMinutes']})}>{[3,5,10].map(n=><option key={n} value={n}>Khoảng {n} phút</option>)}</select></label>
   </div>
   <div className="reading-topic-field"><label htmlFor="reading-topic">Bạn muốn đọc về điều gì?</label>
    <div className="reading-topic-composer">
     <textarea id="reading-topic" aria-label="Chủ đề Reading" rows={3} maxLength={1000} value={prompt} disabled={busy} placeholder="Ví dụ: một chuyến đi Đà Lạt, dùng từ vựng đời thường, kết thúc vui…" onChange={e=>changePrompt(e.target.value)}/>
     <Button variant="primary" className="practice-submit" aria-label="Generate reading" title={busy?'Đang tạo bài…':'Tạo bài đọc'} type="submit" disabled={busy||cooldown||!settings.geminiApiKey||!spec.topic.trim()}>{busy?<Loader2 size={20} className="animate-spin" aria-hidden="true"/>:<Send size={20} aria-hidden="true"/>}</Button>
    </div>
    <div className="reading-prompt-footer">
     <div className="reading-topics" aria-label="Gợi ý chủ đề">{['Đời sống','Du lịch','Công việc','Khoa học','Sở thích'].map(topic=><Button key={topic} type="button" variant="secondary" disabled={busy} aria-pressed={prompt===topic} onClick={()=>changePrompt(topic)}>{topic}</Button>)}</div>

    </div>
   </div>
  </form>
  {!settings.geminiApiKey&&<p className="reading-provider-note">Muốn tạo bài riêng? <Link href="/settings#gemini-settings">Thêm key trong Cài đặt</Link>. Hoặc bắt đầu với bài mẫu bên dưới.</p>}
  {busy&&<p role="status" className="reading-state">{phase||'Đang chuẩn bị…'} <Button type="button" variant="ghost" onClick={onCancel}>Hủy</Button></p>}
  {(error||localError)&&<p role="alert" className="reading-state">{localError||error}</p>}
  {canRecover&&<Button type="button" variant="secondary" onClick={onRecover} disabled={busy}>Lưu lại bài đã tạo</Button>}
  <section className="reading-sample-section" aria-label="Bài mẫu"><h2>Đọc thử ngay</h2><p>Hai bài ngắn có sẵn câu hỏi, không cần AI.</p><div className="reading-samples">{curatedReadings().map(s=><Button type="button" key={s.id} variant="ghost" disabled={busy} onClick={()=>onSample(s.id)}><span><strong>{s.title}</strong><small>Bài mẫu · {s.cefrLevel} · khoảng 3 phút</small></span><ArrowRight size={18} aria-hidden="true"/></Button>)}</div></section>
 </section>;
}
