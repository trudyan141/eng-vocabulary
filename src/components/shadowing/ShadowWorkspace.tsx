'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useRouter,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {Headphones,Settings2} from 'lucide-react';
import PracticeWorkspace from '@/components/practice/PracticeWorkspace';
import PracticeSampleCards from '@/components/practice/PracticeSampleCards';
import Popup from '@/components/ui/Popup';
import ShadowHistory from './ShadowHistory';
import ShadowLessonView from './ShadowLessonView';
import ShadowLoading from './ShadowLoading';
import {useSettings} from '@/hooks/useSettings';
import {useShadowLesson} from '@/hooks/useShadowLesson';
import {createShadowExercise} from '@/lib/shadowing/repository';
import {exerciseHref,standalone} from '@/lib/learning/curriculum';
import {base,contentKey,type CEFRLevel,type Content,type Exercise} from '@/lib/learning/types';
import {putRecord,latestProfile} from '@/lib/learning/repository';
import {parseSubtitles,mediaFingerprint} from '@/lib/shadowing/media';
import {assertContent} from '@/lib/learning/schema';
import './shadowing.css';
const samples=[{id:'daily',title:'Một ngày học cùng bạn',detail:'Bài biên soạn · nghe và bám từng câu'},{id:'new',title:'Tự tin thử điều mới',detail:'Chọn mức luyện vừa sức trước khi bắt đầu'}];
export default function ShadowWorkspace(){
 const params=useSearchParams(),router=useRouter(),query=params.toString(),{settings,loading}=useSettings();
 const learning=useShadowLesson(query,!loading,settings.geminiApiKey||'',settings.geminiSkillsModel||'');
 const [topic,setTopic]=useState(''),[level,setLevel]=useState<CEFRLevel>((params.get('level') as CEFRLevel)||'A2'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[history,setHistory]=useState(false),[options,setOptions]=useState(false),[mediaFile,setMediaFile]=useState<File|null>(null);
 const intent=useRef<string|null>(null),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 useEffect(()=>{if(params.has('level'))return;let live=true;void latestProfile().then(p=>{if(live&&p){const bands=[p.listening,p.speaking].filter(Boolean) as CEFRLevel[];const levels:CEFRLevel[]=['A1','A2','B1','B2','C1','C2'];if(bands.length)setLevel(levels[Math.min(...bands.map(l=>levels.indexOf(l)))])}});return()=>{live=false}},[params]);
 const open=useCallback((e:Exercise,source?:string)=>{window.dispatchEvent(new Event('learning-stop-audio'));const q=new URLSearchParams(exerciseHref(e).split('?')[1]);if(source)q.set('source',source);router.push(`/speaking/shadowing?${q}`);setHistory(false)},[router]);
 async function create(curated=false,sampleTopic?:string){if(busy)return;setBusy(true);setError('');intent.current ||= crypto.randomUUID();try{const e=await createShadowExercise(sampleTopic||topic,level,intent.current,curated?'curated':'ai');if(alive.current){intent.current=null;open(e,curated?'curated':undefined)}}catch(e){if(alive.current)setError(e instanceof Error?e.message:'Chưa tạo được bài.')}finally{if(alive.current)setBusy(false)}}
 async function importMedia(file:File,subtitles:File){if(busy)return;setBusy(true);setError('');try{
  if(!/^(audio|video)\//.test(file.type)||file.size>100*1024*1024)throw new Error('Chọn audio/video tối đa 100 MiB, kèm phụ đề của đoạn ngắn.');
  const cues=parseSubtitles(await subtitles.text()),fingerprint=await mediaFingerprint(file);if(!alive.current)return;const e=await createShadowExercise(file.name.slice(0,300),level,intent.current||(intent.current=crypto.randomUUID()),'local-media');
  const content:Content={...base(contentKey(e)),exerciseId:e.id,specVersion:e.specVersion,type:'shadow_master',difficulty:level,source:'local-media',model:'local-subtitle',promptVersion:'local-media-1',title:file.name.slice(0,300),media:{version:1,fingerprint,name:file.name.slice(0,300),mime:file.type,size:file.size},items:cues.map(c=>({kind:'speech',id:c.id,prompt:'Nói bám theo đoạn mẫu.',script:c.text,targetWords:[],forbiddenWords:[],roundSeconds:null,rubric:'Tự nghe so sánh; chưa đo phát âm.',mediaStart:c.start,mediaEnd:c.end,shadowing:{meaning:'',focus:'Nghe cách người nói ngắt câu và nhấn ý.',chunks:[c.text]}}))};assertContent(content,e);await putRecord('skillContents',content);if(alive.current){setMediaFile(file);intent.current=null;open(e)}
 }catch(e){if(alive.current)setError(e instanceof Error?e.message:'Chưa nhập được media.')}finally{if(alive.current)setBusy(false)}}
 useEffect(()=>{if(params.get('type')!=='shadow_master'||params.has('exerciseId'))return;let active=true;void standalone('shadow_master',level).then(e=>{if(active)open(e)}).catch(()=>{if(active)setError('Chưa mở được bài cũ. Hãy chọn lại từ lịch sử.')});return()=>{active=false}},[params,level,open]);
 const mediaInput=useRef<HTMLInputElement>(null),subtitleInput=useRef<HTMLInputElement>(null);
 return <PracticeWorkspace name="Shadowing" showHistory={!params.has('exerciseId')} backHref="/practice" active={!!params.get('exerciseId')} historyOpen={history} onHistoryOpen={()=>{window.dispatchEvent(new Event('learning-stop-audio'));setHistory(true)}} onHistoryClose={()=>setHistory(false)} onNew={()=>{window.dispatchEvent(new Event('learning-stop-audio'));void learning.queue.current.then(()=>{router.push('/speaking/shadowing');intent.current=null}).catch(()=>setError('Bài hiện tại chưa lưu xong. Thử lưu lại trước khi mở bài mới.'))}} history={<ShadowHistory revision={query} onOpen={e=>open(e)}/> }>
  <div className="shadow-workspace">
  {learning.loading?<ShadowLoading stage={learning.stage}/>:null}
  {learning.error?<div className="club-note" role="alert"><p>{learning.error}</p><button className="club-button secondary" data-intent="secondary" onClick={learning.reload}>Thử mở lại</button><Link href="/speaking/shadowing">Chọn bài khác</Link></div>:null}
  {learning.lesson?<ShadowLessonView key={learning.lesson.exercise.id+params.get('attemptId')} learning={learning} mediaFile={mediaFile} onMediaFile={setMediaFile}/>:!params.get('exerciseId')?<>
   <header className="shadow-intro"><Headphones size={36} aria-hidden="true"/><h1>Shadowing · Nói theo mẫu</h1><p>Nghe một đoạn ngắn, nói bám theo giọng mẫu, rồi nghe lại chính mình.</p></header>
   <form className="shadow-setup" onSubmit={e=>{e.preventDefault();void create(!settings.geminiApiKey)}}>
    <label htmlFor="shadow-topic">Bạn muốn luyện chủ đề gì?</label><textarea id="shadow-topic" value={topic} onChange={e=>{setTopic(e.target.value);intent.current=null}} maxLength={500} placeholder="Ví dụ: giới thiệu bản thân trong buổi phỏng vấn…" rows={3}/>
    <div className="shadow-setup-actions"><label>Mức luyện<select aria-label="Mức luyện Shadowing" value={level} onChange={e=>{setLevel(e.target.value as CEFRLevel);intent.current=null}}>{['A1','A2','B1','B2','C1','C2'].map(l=><option key={l}>{l}</option>)}</select></label><button data-intent="primary" className="club-button" disabled={busy||loading||!topic.trim()||!settings.geminiApiKey}>{busy?'Đang lưu…':'Tạo bài shadowing'}</button></div>
    {!settings.geminiApiKey?<p className="club-sub">Chọn bài biên soạn bên dưới để luyện ngay. Tạo theo chủ đề riêng cần Gemini trong <Link href="/settings">Cài đặt</Link>.</p>:null}
   </form>
   <section aria-label="Bài mẫu Shadowing"><h2>Thử một bài ngắn</h2><p className="club-sub">Bài biên soạn theo mức {level}, không phải nội dung AI cá nhân hóa.</p><PracticeSampleCards samples={samples} disabled={busy} onSelect={id=>void create(true,id==='daily'?'Thói quen học mỗi ngày':'Tự tin thử điều mới')}/></section>
   <button data-intent="ghost" className="shadow-plain" onClick={()=>setOptions(true)}><Settings2 size={18}/>Luyện từ audio hoặc video của bạn</button>
   <Popup open={options} onClose={()=>setOptions(false)} title="Luyện với media của bạn">{error?<p role="alert">{error}</p>:null}<p>Chọn audio/video bạn có quyền dùng và phụ đề SRT/VTT của đoạn ngắn, tối đa 20 câu. File chỉ dùng trên thiết bị này.</p><label>Audio hoặc video<input ref={mediaInput} onChange={()=>{intent.current=null}} type="file" accept="audio/*,video/*"/></label><label>Phụ đề<input ref={subtitleInput} onChange={()=>{intent.current=null}} type="file" accept=".srt,.vtt"/></label><button data-intent="primary" className="club-button" disabled={busy} onClick={()=>{const f=mediaInput.current?.files?.[0],s=subtitleInput.current?.files?.[0];if(!f||!s){setError('Chọn đủ media và phụ đề trước nhé.');return;}void importMedia(f,s)}}>Nhập để luyện</button></Popup>
  </>:null}
  {error&&!options?<p className="club-note" role="alert">{error}</p>:null}
  </div>
 </PracticeWorkspace>;
}
