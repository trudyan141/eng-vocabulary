'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Headphones,Mic,Play,Square,Settings2,Volume2,Trash2,Download,LoaderCircle,RotateCcw,ArrowRight} from 'lucide-react';
import CaptureReview from '@/components/speaking/CaptureReview';
import type {ModelAudioRoute,ReferenceCapture,CaptureComparison} from '@/lib/shadowing/reference-capture';
import ShadowMicComparison from './ShadowMicComparison';
import {readShadowHeadphones,rememberShadowHeadphones} from '@/lib/shadowing/capture-preferences';
import {shadowGradingBlock,shadowFeedbackBlock,shadowSourceDecision} from '@/lib/shadowing/capture-policy';
import type { RecordingReport } from '@/lib/capture-quality';
import ShadowAttemptHistory from './ShadowAttemptHistory';
import ShadowFeedback from './ShadowFeedback';
import {saveArchivedShadowFeedback} from '@/lib/shadowing/repository';
import {exerciseHref} from '@/lib/learning/curriculum';
import Popup from '@/components/ui/Popup';
import Switch from '@/components/ui/Switch';
import type {TTSSettings} from '@/types';
import {useSettings} from '@/hooks/useSettings';
import type {useShadowLesson} from '@/hooks/useShadowLesson';
import {ShadowAudioController,openRawCapture,waitForTail,MAX_TAKES_PER_ITEM,MAX_SESSION_BYTES,SHADOW_MODEL_VOLUME,type AudioPhase} from '@/lib/shadowing/audio-controller';
import {speakSentence,stopCurrentAudio,playURL,getVoices,getTTSVolume} from '@/services/tts';
import {recordingStartCue,recordingStopCue} from '@/services/recordingFeedback';
import {kawaiiSound} from '@/components/manga/KawaiiSound';
import {type Answer,type SpeechItem,type Checkpoint} from '@/lib/learning/types';
import {defaultShadowState,finishShadow} from '@/lib/shadowing/repository';
import {hasShadowEvidence} from '@/lib/shadowing/validation';
import {mergeIntervals,intervalMs} from '@/lib/learning/active-time';
import type {ShadowAnswer,ShadowTake,ShadowRating} from '@/lib/shadowing/types';
import {mediaFingerprint} from '@/lib/shadowing/media';
import {restartCheckpoint} from '@/lib/learning/repository';
import {focusCopy} from '@/lib/shadowing/policy';
import {useShadowGrading} from '@/hooks/useShadowGrading';
import type {ShadowAudioFeedback} from '@/lib/shadowing/types';
function downloadRecording(blob:Blob,n:number){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`shadowing-${n+1}.${blob.type.includes('mp4')?'m4a':blob.type.includes('wav')?'wav':'webm'}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const preferenceWriteWarning='Chưa ghi nhớ được lựa chọn tai nghe. Lựa chọn vẫn áp dụng cho bài đang mở.';
class ShadowHeadphonesRequired extends Error {}
type Learning=ReturnType<typeof useShadowLesson>;
const blank:ShadowAnswer={version:1,takes:[],difficult:false,rating:null,retell:''};
const phaseCopy:Record<AudioPhase,string>={idle:'Sẵn sàng',preparing:'Đang chuẩn bị…',listening:'Đang phát mẫu…',shadowing:'Đang thu · nói bám theo mẫu',finishing:'Nói hết câu nhé…'};
export default function ShadowLessonView({learning,mediaFile,onMediaFile}:{learning:Learning;mediaFile:File|null;onMediaFile:(f:File)=>void}){
 const {lesson,persist,current,refresh,setError,saved}=learning,{settings}=useSettings();
 const [phase,setPhase]=useState<AudioPhase>('idle'),[options,setOptions]=useState(false),[record,setRecord]=useState(true),[meaning,setMeaning]=useState(false),[notice,setNotice]=useState(''),[pending,setPending]=useState<ShadowTake|null>(null),[saveBusy,setSaveBusy]=useState(false),[runBusy,setRunBusy]=useState(false),[mediaURL,setMediaURL]=useState(''),[range,setRange]=useState<{a:number;b:number}|null>(null),[loop,setLoop]=useState(false),[retell,setRetell]=useState(false),[headphones,setHeadphones]=useState(readShadowHeadphones),[attemptHistory,setAttemptHistory]=useState(false);
 const [captureError,setCaptureError]=useState('');
 function chooseHeadphones(value:boolean){setHeadphones(value);setCaptureError('');setError('');const remembered=rememberShadowHeadphones(value);if(!remembered)setNotice(preferenceWriteWarning);return remembered;}
 const [measurement,setMeasurement]=useState<{takeId:string;report:RecordingReport}|null>(null);
 const [micCheck,setMicCheck]=useState(false),[comparison,setComparison]=useState<CaptureComparison|null>(null),[checkError,setCheckError]=useState('');
 const [checkKind,setCheckKind]=useState<'concurrent'|'solo'>('concurrent');
 const [readback,setReadback]=useState(false);
 const operationEpoch=useRef(0),finishRetell=useRef<(()=>void)|null>(null);
 const controller=useRef<ShadowAudioController|null>(null),alive=useRef(true),video=useRef<HTMLVideoElement>(null);
 const [retellDraft,setRetellDraft]=useState('');
 const stop=()=>{operationEpoch.current++;if(alive.current){setRunBusy(false);setPhase('idle')}controller.current?.stop();stopCurrentAudio();video.current?.pause();if(typeof document!=='undefined')document.documentElement.dataset.audioBusy='false';};
 useEffect(()=>{alive.current=true;const cancel=()=>stop();const hidden=()=>{if(document.hidden)stop()};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')stop()};window.addEventListener('learning-stop-audio',cancel);document.addEventListener('visibilitychange',hidden);document.addEventListener('keydown',escape);return()=>{alive.current=false;stop();window.removeEventListener('learning-stop-audio',cancel);document.removeEventListener('visibilitychange',hidden);document.removeEventListener('keydown',escape)}},[]);
 const mediaRef=lesson?.content.media;
 useEffect(()=>{let active=true;let url='';if(!mediaRef||!mediaFile){setMediaURL('');return;}
  void mediaFingerprint(mediaFile).then(hash=>{if(active){if(hash!==mediaRef.fingerprint){setNotice('File không khớp mẫu đã lưu. Hãy chọn lại đúng file gốc.');setMediaURL('')}else{url=URL.createObjectURL(mediaFile);setMediaURL(url)}}});return()=>{active=false;if(url)URL.revokeObjectURL(url)};
 },[mediaFile,mediaRef]);
 const cp=lesson!.checkpoint,item=lesson!.content.items[cp.cursor] as SpeechItem,state=cp.shadowing||defaultShadowState;
 const existing=cp.answers.find(a=>a.itemId===item.id),answer=existing?.shadowing||blank;
 useEffect(()=>{setRetellDraft(answer.retell);setPending(null);setMeaning(false);setRange(null)},[item.id,answer.retell]);
 useEffect(()=>{setMicCheck(false);setComparison(null);setCheckError('')},[item.id]);
 const working=phase!=='idle'||saveBusy||runBusy;
 const needsSoloGrading=answer.takes.some(t=>t.kind==='recorded'&&shadowGradingBlock(t))&&!answer.takes.some(t=>t.captureMode==='solo'&&t.mode==='echo');
 const applyFeedback=useCallback(async(takeId:string,feedback:ShadowAudioFeedback)=>{
  const latest=current.current;
  if(!latest||latest.checkpoint.attemptId!==cp.attemptId)return;
  if(latest.historical||latest.checkpoint.completed){await saveArchivedShadowFeedback(cp.attemptId,takeId,feedback);await refresh();return;}
  const c=latest.checkpoint,old=c.answers.find(a=>a.itemId===item.id);
  if(!old?.shadowing?.takes.some(t=>t.id===takeId))return;
  await persist({answers:c.answers.map(a=>a.itemId===item.id?{...old,shadowing:{...old.shadowing!,takes:old.shadowing!.takes.map(t=>t.id===takeId?{...t,audioFeedback:feedback}:t)}}:a)});
 },[current,persist,item.id,cp.attemptId,refresh]);
 const grading=useShadowGrading({sessionKey:cp.attemptId+':'+item.id,enabled:(cp.completed||state.phase==='compare')&&saved&&!working,auto:!cp.completed&&!lesson!.historical,takes:cp.completed?cp.answers.flatMap(a=>a.shadowing?.takes||[]):answer.takes,script:item.script,apiKey:settings.geminiApiKey||'',model:settings.geminiSkillsModel||'',onFeedback:applyFeedback});
 async function write(patch:Partial<ShadowAnswer>,checkpointPatch:Partial<Checkpoint>={}){
  const latest=current.current!;const c=latest.checkpoint,old=c.answers.find(a=>a.itemId===item.id),shadowing={...(old?.shadowing||blank),...patch};
  const next:Answer={itemId:item.id,text:old?.text||'',choice:null,status:hasShadowEvidence(shadowing,item.id)?'submitted':'skipped',score:null,explanation:'Lượt luyện có bằng chứng hoặc tự xác nhận; phát âm và ngữ điệu chưa đo.',assisted:false,activeMs:old?.activeMs||0,evaluationSource:'unscored',rubricVersion:'shadow-evidence-1',shadowing};
  await persist({...checkpointPatch,answers:[...c.answers.filter(a=>a.itemId!==item.id),next]});
 }
 async function addTake(take:ShadowTake,checkpointPatch:Partial<Checkpoint>={}){
  const c=current.current!.checkpoint,old=c.answers.find(a=>a.itemId===item.id)?.shadowing||blank;
  if(old.takes.length>=MAX_TAKES_PER_ITEM)throw new Error('Đã có 5 lượt cho câu này. Xóa một lượt nếu muốn thu thêm.');
  const bytes=c.answers.flatMap(a=>a.shadowing?.takes||[]).reduce((n,t)=>n+(t.recording instanceof Blob?t.recording.size:0),0)+(take.recording?.size||0);
  if(bytes>MAX_SESSION_BYTES)throw new Error('Bản thu của buổi này vượt 25 MiB. Hãy xuất hoặc xóa một lượt trước.');
  await write({takes:[...old.takes,take]},checkpointPatch);
 }
 async function playMedia(signal:AbortSignal,started:()=>void,sourceItem=item,sourceRange=range,sourceRate=state.rate,shouldLoop=loop&&!record,volume=1,modelRoute?:ModelAudioRoute){
  const el=modelRoute&&mediaURL?new Audio(mediaURL):video.current;if(!el||!mediaURL)throw new Error('Chọn lại file mẫu trên thiết bị để luyện.');
  const a=sourceRange?.a??sourceItem.mediaStart??0,b=sourceRange?.b??sourceItem.mediaEnd??0;
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||Number.isFinite(el.duration)&&b>el.duration)throw new Error('Mốc A–B nằm ngoài file. Hãy sửa thời gian hoặc phụ đề.');
  const previousVolume=el.volume;el.volume=volume;const releaseRoute=modelRoute?.connect(el,volume);
  el.currentTime=a;el.playbackRate=sourceRate;el.preservesPitch=true;
  await new Promise<void>((resolve,reject)=>{
   let began=false;const clean=()=>{el.pause();releaseRoute?.();el.volume=previousVolume;el.removeEventListener('playing',playing);el.removeEventListener('timeupdate',time);el.removeEventListener('ended',end);el.removeEventListener('error',error);signal.removeEventListener('abort',cancel)};
   const playing=()=>{if(!began){began=true;started()}};const end=()=>{clean();resolve()};const error=()=>{clean();reject(new Error('Không phát được file này. Thử định dạng khác nhé.'))};const cancel=()=>{clean();reject(new DOMException('Đã dừng','AbortError'))};
   const time=()=>{if(el.currentTime>=b){if(shouldLoop)el.currentTime=a;else end()}};
   el.addEventListener('playing',playing);el.addEventListener('timeupdate',time);el.addEventListener('ended',end);el.addEventListener('error',error);signal.addEventListener('abort',cancel,{once:true});if(signal.aborted)return cancel();void el.play().catch(error);
  });
 }
 async function run(mode:'listen'|'echo'|'shadow'|'retell'|'diagnostic'|'mic-only'|'readback',useHeadphones=headphones){
  if(working)return;if((mode==='shadow'||mode==='retell'||mode==='readback')&&answer.takes.length>=MAX_TAKES_PER_ITEM){setNotice('Đã có 5 lượt. Xóa hoặc tải một bản thu trước khi thu thêm.');return;}setError('');setCaptureError('');setNotice('');setPending(null);window.dispatchEvent(new Event('learning-stop-audio'));kawaiiSound.stop();document.documentElement.dataset.audioBusy='true';
  const ticket=++operationEpoch.current;setRunBusy(true);
  const diagnostic=mode==='diagnostic'||mode==='mic-only',speaker=diagnostic||mode==='shadow'&&record&&!useHeadphones,capture=diagnostic||mode==='retell'||mode==='readback'||mode==='shadow'&&record;
  if(diagnostic){setComparison(null);setCheckError('');setCheckKind(mode==='mic-only'?'solo':'concurrent')}
  const timeOrigin=Date.now(),mono=performance.now();let actualVoice=settings.tts.selectedVoice,modelRoute:ModelAudioRoute|undefined,referenceCapture:ReferenceCapture|undefined;
  const task=new ShadowAudioController({capture:async signal=>{if(speaker){if(mode!=='mic-only'&&!mediaRef&&settings.tts.provider==='browser')throw new ShadowHeadphonesRequired('Giọng thiết bị chưa hỗ trợ tách tiếng mẫu khi dùng loa ngoài. Chọn giọng Edge trong Cài đặt hoặc dùng tai nghe.');const {openReferenceCapture}=await import('@/lib/shadowing/reference-capture');const capture=await openReferenceCapture(signal,{compare:diagnostic});referenceCapture=capture;modelRoute=capture.modelRoute;return capture;}await recordingStartCue();return openRawCapture(signal,mode==='shadow'?'headphones':mode==='readback'?'unprocessed':'standard')},play:async(signal,start)=>{
   if(mode==='mic-only'){start();await waitForTail(signal,5000)}
   else if(mode==='retell'||mode==='readback'){start();await new Promise<void>((resolve,reject)=>{const done=()=>{clearTimeout(timer);signal.removeEventListener('abort',cancel);finishRetell.current=null;resolve()};const cancel=()=>{clearTimeout(timer);finishRetell.current=null;reject(new DOMException('Đã dừng','AbortError'))};const timer=setTimeout(done,30_000);finishRetell.current=done;signal.addEventListener('abort',cancel,{once:true})});}
   else if(mediaRef)await playMedia(signal,start,item,range,state.rate,loop&&!record&&!diagnostic,speaker?SHADOW_MODEL_VOLUME:1,modelRoute);
   else {if(settings.tts.provider==='browser'&&!actualVoice){const voices=await getVoices('browser',settings.tts);actualVoice=voices[0]?.id;}if(signal.aborted)throw new DOMException('Đã dừng','AbortError');await speakSentence(item.script,{...settings.tts,selectedVoice:actualVoice,speed:state.rate},speaker?{volume:Math.min(getTTSVolume(),SHADOW_MODEL_VOLUME)}:undefined,start,false,modelRoute);}
  },stopPlayback:()=>{stopCurrentAudio();video.current?.pause()},now:()=>timeOrigin+(performance.now()-mono),tail:mode==='mic-only'||mode==='readback'?signal=>waitForTail(signal,0):waitForTail},p=>{if(alive.current)setPhase(p)});
  controller.current=task;
  try{const result=await task.run(capture);const comparison=referenceCapture?.takeComparison();if(!alive.current||ticket!==operationEpoch.current)return;
   if(diagnostic){if(!comparison)throw new Error('Chưa có đủ bản thu để đối chiếu. Thử lại với câu ngắn hơn.');setComparison(comparison);return}
   const take:ShadowTake={id:crypto.randomUUID(),itemId:item.id,mode:mode==='listen'||mode==='readback'?'echo':mode,kind:capture?'recorded':'self-reported',...(capture?{captureMode:speaker?'speaker':mode==='shadow'?'headphones':'solo'}:{}),...(result.sourceCheck?{sourceCheck:result.sourceCheck}:{}),at:Date.now(),playbackStart:mode==='retell'||mode==='readback'?null:result.playbackStart,playbackEnd:mode==='retell'||mode==='readback'?null:result.playbackEnd,captureStart:result.captureStart,captureEnd:result.captureEnd,audioReference:JSON.stringify([lesson!.content.id,item.id,settings.tts.provider,actualVoice||'auto-device-unresolved',settings.tts.provider==='elevenlabs'?settings.tts.elevenLabsModel||'':settings.tts.provider==='puter'?settings.tts.puterModel||settings.tts.puterEngine||'':'',state.rate,range,settings.tts.puterEngine||'']),quality:!result.audio||!result.report||result.report.signal.level==='unknown'?'unknown':result.report.signal.level==='quiet'?'silence':'signal-present',...(result.audio?{recording:result.audio}:{})};
   if(!alive.current||ticket!==operationEpoch.current)return;
   if(result.report)setMeasurement({takeId:take.id,report:result.report});
   const c=current.current!.checkpoint,intervals=mergeIntervals([...(c.activeIntervals||[]),{start:result.playbackStart,end:result.captureEnd??result.playbackEnd}]);const timing={activeIntervals:intervals,activeMs:intervalMs(intervals)};
   if(mode==='shadow'||mode==='retell'||mode==='readback'){
    if(capture){await addTake(take,{...timing,shadowing:{...state,phase:'compare'}});if(mode==='readback')setReadback(false);recordingStopCue();if(take.quality!=='signal-present')setNotice('Tín hiệu hơi nhỏ. Nghe lại bản thu hoặc thu lại gần micro hơn.');}
    else setNotice('Bạn đã nói bám theo mẫu chứ? Xác nhận bên dưới để lưu lượt luyện không thu.');
    if(mode==='shadow'&&(!capture||take.quality!=='signal-present'))setPending({...take,id:crypto.randomUUID(),kind:'self-reported',recording:undefined,quality:'unknown'});
    if(!capture)await persist({...timing,shadowing:{...state,phase:'compare'}});
   }else{await persist(timing);setNotice('');}
  }catch(e){if(alive.current&&!(e instanceof Error&&e.name==='AbortError')){const message=e instanceof Error?e.message:'Chưa thực hiện được lượt luyện.';if(diagnostic)setCheckError(message);else if(e instanceof ShadowHeadphonesRequired)setCaptureError(message);else setError(message)}}
  finally{referenceCapture=undefined;modelRoute=undefined;if(mode==='readback'&&alive.current)setReadback(false);if(alive.current&&controller.current===task){setRunBusy(false);setPhase('idle');document.documentElement.dataset.audioBusy='false'}}
 }
 async function transition(phase:typeof state.phase){stop();setSaveBusy(true);try{await persist({shadowing:{...state,phase}})}finally{if(alive.current)setSaveBusy(false)}}
 async function next(){stop();setSaveBusy(true);try{if(cp.cursor+1===lesson!.content.items.length){await finishShadow(lesson!.exercise,lesson!.content,current.current!.checkpoint);await refresh()}else await persist({cursor:cp.cursor+1,shadowing:{...state,phase:'listen'}})}catch(e){setError(e instanceof Error?e.message:'Chưa lưu được tiến độ.')}finally{if(alive.current)setSaveBusy(false)}}
 async function replayReference(take:ShadowTake){
  stop();window.dispatchEvent(new Event('learning-stop-audio'));kawaiiSound.stop();document.documentElement.dataset.audioBusy='true';
  try{
   const ref:unknown=JSON.parse(take.audioReference);if(!Array.isArray(ref)||ref[0]!==lesson!.content.id||ref[1]!==take.itemId||!['browser','edge','elevenlabs','murf','speechma','puter'].includes(ref[2])||typeof ref[3]!=='string'||![.8,1,1.25].includes(ref[5]))throw new Error('Mẫu của lượt cũ chưa có đủ thông tin giọng. Dùng nút Nghe mẫu hiện tại để luyện lại.');
   const sourceItem=lesson!.content.items.find(i=>i.id===take.itemId) as SpeechItem|undefined;if(!sourceItem)throw new Error('Không tìm thấy câu mẫu của bản thu.');
   // Resynthesize the saved source text with today's Settings; the learner recording stays original.
   const config:TTSSettings=settings.tts;
   const t=new ShadowAudioController({capture:openRawCapture,play:async(signal,start)=>{if(mediaRef)await playMedia(signal,start,sourceItem,ref[6]&&typeof ref[6].a==='number'&&typeof ref[6].b==='number'?ref[6]:null,ref[5],false);else await speakSentence(sourceItem.script,config,undefined,start,false)},stopPlayback:()=>{stopCurrentAudio();video.current?.pause()},now:Date.now,tail:waitForTail},p=>{if(alive.current)setPhase(p)});controller.current=t;await t.run(false);
  }catch(e){if(alive.current&&e instanceof Error&&e.name!=='AbortError')setNotice(e.message)}finally{if(alive.current)document.documentElement.dataset.audioBusy='false'}
 }
 async function replay(blob:Blob){stop();window.dispatchEvent(new Event('learning-stop-audio'));const ticket=++operationEpoch.current,url=URL.createObjectURL(blob);kawaiiSound.stop();document.documentElement.dataset.audioBusy='true';setPhase('listening');try{await playURL(url)}catch(e){if(alive.current&&ticket===operationEpoch.current&&e instanceof Error&&e.name!=='AbortError')setError('Không phát được bản thu.')}finally{URL.revokeObjectURL(url);if(alive.current&&ticket===operationEpoch.current){setPhase('idle');document.documentElement.dataset.audioBusy='false'}}}
 const archivedRecordings=cp.answers.flatMap(a=>(a.shadowing?.takes||[]).filter(t=>t.kind==='recorded'));
 if(cp.completed)return <section className="shadow-summary"><Headphones size={42} aria-hidden="true"/><h1>Kết quả buổi Shadowing</h1><p>{cp.answers.filter(a=>a.status==='submitted').length}/{lesson!.content.items.length} câu đã luyện · {Math.floor(cp.activeMs/60000)} phút thực</p><p className="club-sub">Điểm và góp ý nằm dưới từng bản thu đã chấm.</p><h2>Bản thu của buổi này</h2>{archivedRecordings.map((t,n)=><div className="shadow-take" key={t.id}><div className="shadow-archive-heading"><span>{lesson!.content.items.find(i=>i.id===t.itemId)?.script}</span><div className="shadow-take-actions">{!mediaRef?<button data-intent="ghost" aria-label={`Nghe mẫu của bản thu đã lưu ${n+1}`} onClick={()=>void replayReference(t)}><Headphones size={17}/></button>:null}{t.recording instanceof Blob?<button data-intent="ghost" aria-label={`Nghe bản thu đã lưu ${n+1}`} onClick={()=>void replay(t.recording!)}><Play size={18}/></button>:<small>Bản thu ở thiết bị ban đầu</small>}{t.recording instanceof Blob?<button data-intent="ghost" aria-label={`Tải bản thu đã lưu ${n+1}`} onClick={()=>downloadRecording(t.recording!,n)}><Download size={17}/></button>:null}</div></div><ShadowFeedback feedback={t.audioFeedback} blockedReason={t.kind==='recorded'?shadowFeedbackBlock(t):null} retell={t.mode==='retell'}/>{t.recording instanceof Blob&&(!shadowGradingBlock(t)||shadowSourceDecision(t)==='uncertain')?<div className="shadow-grade-status">{grading.states[t.id]?.message&&<p role="status">{grading.states[t.id].message}</p>}<button data-intent="secondary" className="shadow-plain" disabled={grading.pending} onClick={()=>void grading.retry(t,shadowSourceDecision(t)==='uncertain',lesson!.content.items.find(i=>i.id===t.itemId)?.script||'')}>{grading.states[t.id]?.phase==='pending'?'Đang đánh giá…':grading.states[t.id]?.needsSave?'Lưu kết quả':'Đánh giá lại'}</button></div>:null}</div>)}<h2>Những câu muốn luyện lại</h2>{cp.answers.filter(a=>a.shadowing?.difficult).map(a=><button data-intent="ghost" className="shadow-plain" key={a.itemId} disabled={lesson!.historical} onClick={()=>{setSaveBusy(true);void restartCheckpoint(cp).then(async()=>{await refresh();await persist({cursor:lesson!.content.items.findIndex(i=>i.id===a.itemId)})}).catch(e=>setError(String(e))).finally(()=>setSaveBusy(false))}}>{lesson!.content.items.find(i=>i.id===a.itemId)?.script}</button>)}<div className="club-inline"><Link data-intent="primary" className="club-button" href={lesson!.exercise.roadmapId?'/skills/roadmap':'/practice'}>Về {lesson!.exercise.roadmapId?'ngày học':'luyện tập'}</Link><button className="club-button secondary" data-intent="secondary" disabled={saveBusy||lesson!.historical} onClick={()=>void restartCheckpoint(cp).then(refresh).catch(e=>setError(String(e)))}>Luyện lại bài</button></div>{lesson!.historical?<Link className="shadow-plain" href={exerciseHref(lesson!.exercise)}>Mở bài hiện tại để luyện tiếp</Link>:null}<button data-intent="ghost" className="shadow-plain" onClick={()=>setAttemptHistory(true)}>Các buổi đã lưu của bài này</button><Popup open={attemptHistory} onClose={()=>setAttemptHistory(false)} title="Các buổi Shadowing đã lưu"><ShadowAttemptHistory exercise={lesson!.exercise}/></Popup></section>;
 return <section className="shadow-lesson" aria-label="Bài Shadowing">
  <header className="shadow-lesson-heading"><div><h1>{lesson!.content.title}</h1><p className="club-sub">{lesson!.exercise.difficulty} · {lesson!.content.source==='ai'?'AI theo chủ đề':mediaRef?'Media của bạn · file trên thiết bị':'Bài biên soạn'} · Câu {cp.cursor+1}/{lesson!.content.items.length}</p></div><button data-intent="ghost" aria-label="Tùy chọn Shadowing" title="Tùy chọn Shadowing" onClick={()=>{stop();setOptions(true)}}><Settings2 size={22}/></button></header>

  <ol className="shadow-steps" aria-label="Các bước luyện">{(['listen','echo','shadow','compare'] as const).map((p,i)=><li key={p} aria-current={state.phase===p?'step':undefined}>{i+1}. {['Nghe hiểu','Nhại câu','Nói bám','So sánh'][i]}</li>)}</ol>
  <div className="shadow-model"><p className="shadow-focus">{item.shadowing?.focus||focusCopy[lesson!.exercise.shadowing?.focus||'general']}</p>{state.showText?<p className="shadow-script" lang="en">{item.script}</p>:<p className="shadow-script">Lắng nghe giọng mẫu và nói bám theo.</p>}{item.shadowing?.meaning?<><button data-intent="ghost" className="shadow-plain" onClick={()=>setMeaning(v=>!v)}>{meaning?'Ẩn nghĩa':'Xem nghĩa tiếng Việt'}</button>{meaning?<p>{item.shadowing.meaning}</p>:null}</>:null}</div>
  {mediaRef?<div className="shadow-media">{mediaURL?<video ref={video} src={mediaURL} preload="metadata" playsInline aria-label="Mẫu media trên thiết bị"/>:<p>Chọn lại đúng file gốc để phát mẫu; media không được đồng bộ.</p>}<label>File mẫu<input type="file" accept="audio/*,video/*" onChange={e=>{stop();const f=e.target.files?.[0];if(f)onMediaFile(f)}}/></label></div>:null}

  <p className="shadow-audio-state sr-only" role="status">{phaseCopy[phase]} · {saved?'Đã lưu':'Chưa lưu xong'}</p>
  {state.phase!=='compare'&&working?<button data-intent="danger" className="club-button" disabled={saveBusy} onClick={stop}><Square size={18}/>Dừng</button>:state.phase!=='compare'?<div className="shadow-primary-actions">
   {state.phase==='listen'?<><button data-intent="primary" className="club-button" onClick={()=>void run('listen')}><Play size={18}/>Nghe mẫu</button><button data-intent="ghost" className="shadow-plain" onClick={()=>void transition(lesson!.exercise.shadowing?.support==='echo'?'echo':'shadow')}>{lesson!.exercise.shadowing?.support==='echo'?'Luyện nhại từng câu':'Sẵn sàng nói bám'}</button></>:state.phase==='echo'?<><button data-intent="primary" className="club-button" onClick={()=>void run('echo')}><Headphones size={18}/>Nghe rồi nhại</button><button data-intent="ghost" className="shadow-plain" onClick={()=>void transition('shadow')}>Sẵn sàng nói bám</button></>:state.phase==='shadow'?(captureError?null:<button data-intent="primary" className="club-button" onClick={()=>void run('shadow')}>{record?<Mic size={18}/>:<Play size={18}/>}Bắt đầu nói theo{record?' và thu':''}</button>):<button data-intent="primary" className="club-button" onClick={()=>void next()}>{cp.cursor+1===lesson!.content.items.length?'Lưu tổng kết':'Câu tiếp theo'}</button>}
  </div>:working?<button data-intent="danger" className="club-button" disabled={saveBusy} onClick={stop}><Square size={18}/>Dừng</button>:null}
  {captureError?<div className="club-note" role="alert"><p>{captureError}</p><button type="button" data-intent="primary" className="club-button" disabled={working} onClick={()=>{const remembered=chooseHeadphones(true);void run('shadow',true).then(()=>{if(!remembered&&alive.current)setNotice(preferenceWriteWarning)})}}>Dùng tai nghe và thu</button></div>:null}
  {notice?<p className="club-note" role="status">{notice}</p>:null}
  {pending?<button data-intent="secondary" className="club-button secondary" disabled={working} onClick={()=>{setSaveBusy(true);void addTake(pending).then(()=>{setPending(null);setNotice('')}).catch(e=>setError(String(e))).finally(()=>setSaveBusy(false))}}>Tôi đã nói bám theo mẫu</button>:null}
  {state.phase==='shadow'?<p className="club-small">{headphones?'Đeo tai nghe rồi nói bám theo mẫu. Chế độ tai nghe giữ giọng thu tự nhiên, không lọc tiếng vọng.':'Dùng tai nghe nếu bản thu còn lẫn tiếng mẫu.'}</p>:null}
  {state.phase==='compare'?<div className="shadow-compare">
   <section className="shadow-results-panel" aria-label="Bản thu và kết quả"><div className="shadow-compare-heading"><h2>Bản thu & kết quả</h2><button data-intent="ghost" className="shadow-plain" disabled={working} onClick={()=>void run('listen')}><Volume2 size={18}/>Nghe mẫu</button></div>
   {!settings.geminiApiKey?<Link className="shadow-plain" href="/settings#gemini-settings">Thêm Gemini key để chấm điểm</Link>:null}
   <div className="shadow-takes">{answer.takes.map((t,n)=><article className="shadow-take" key={t.id} aria-label={`Bản thu lượt ${n+1}`}>
    <div className="shadow-take-heading"><strong>Lượt {n+1} · {t.mode==='retell'?'Kể lại ý':t.kind==='self-reported'?'Tự xác nhận':t.mode==='echo'?'Đọc riêng':'Nói bám'}</strong>
     <div className="shadow-take-actions" role="group" aria-label={`Thao tác lượt ${n+1}`}>
      {t.mode!=='retell'?<button data-intent="ghost" disabled={working} aria-label={`Nghe mẫu của lượt ${n+1}`} title="Nghe mẫu" onClick={()=>void replayReference(t)}><Headphones size={18}/></button>:null}
      {t.recording instanceof Blob?<>
       <button data-intent="ghost" disabled={working} aria-label={`Nghe lượt ${n+1}`} title="Nghe bản thu" onClick={()=>void replay(t.recording!)}><Play size={18}/></button>
       <CaptureReview iconOnly audio={t.recording} report={measurement?.takeId===t.id?measurement.report:null}/>
       <button data-intent="ghost" disabled={working} aria-label={`Tải bản thu lượt ${n+1}`} title="Tải bản thu" onClick={()=>downloadRecording(t.recording!,n)}><Download size={18}/></button>
      </>:null}
      <button data-intent="ghost" aria-label={`Xóa lượt ${n+1}`} title="Xóa bản thu" disabled={working} onClick={()=>{grading.cancel(t.id);void write({takes:answer.takes.filter(x=>x.id!==t.id)}).catch(()=>{})}}><Trash2 size={18}/></button>
     </div>
    </div>
    <ShadowFeedback feedback={t.audioFeedback} blockedReason={t.kind==='recorded'?shadowFeedbackBlock(t):null} retell={t.mode==='retell'}/>
    {t.recording instanceof Blob&&(!shadowGradingBlock(t)||shadowSourceDecision(t)==='uncertain')?<>
     {grading.states[t.id]?.phase==='pending'?<div className="shadow-grade-status" role="status"><LoaderCircle className="audio-loading" size={16}/><span>Gemini đang chấm…</span><button data-intent="ghost" className="shadow-plain" onClick={()=>grading.cancel(t.id)}>Dừng chấm</button></div>:grading.states[t.id]?.phase==='error'&&grading.states[t.id].needsSave?(saved?null:<p className="shadow-grade-wait">Điểm đã có nhưng chưa lưu xong. Bấm “Thử lưu lại” bên dưới.</p>):grading.states[t.id]?.phase==='error'?<div className="shadow-grade-error"><p role="status">{grading.states[t.id].message}</p><button data-intent="ghost" className="shadow-plain" disabled={working||!saved||grading.pending} onClick={()=>void grading.retry(t,shadowSourceDecision(t)==='uncertain')}><RotateCcw size={16}/>Đánh giá lại lượt {n+1}</button></div>:shadowSourceDecision(t)==='uncertain'&&!t.audioFeedback?.sourceReview?<button data-intent="ghost" className="shadow-plain" title="Bạn xác nhận có giọng mình trong bản thu; kết quả là điểm tham khảo." disabled={working||!saved||grading.pending||!settings.geminiApiKey} onClick={()=>void grading.retry(t,true)}>Có giọng tôi · chấm bản này</button>:t.audioFeedback&&t.audioFeedback.rubricVersion!=='qualitative-audio-1'&&(t.audioFeedback.practiceScore===null||t.audioFeedback.practiceScore===0)?<button data-intent="ghost" className="shadow-plain" disabled={working||!saved||grading.pending} onClick={()=>void grading.retry(t,shadowSourceDecision(t)==='uncertain')}><RotateCcw size={16}/>Đánh giá lại lượt {n+1}</button>:!t.audioFeedback&&settings.geminiApiKey?<button data-intent="secondary" className="shadow-plain" disabled={working||!saved||grading.pending} onClick={()=>void grading.retry(t,shadowSourceDecision(t)==='uncertain')}>Đánh giá lại</button>:null}
    </>:!(t.recording instanceof Blob)?<p className="club-small">{t.kind==='recorded'?'Mở trên thiết bị đã thu để nghe và chấm.':'Lượt tự xác nhận chưa có âm thanh để chấm.'}</p>:null}
   </article>)}</div></section>
   <section className="shadow-practice-panel" aria-label="Luyện thêm câu này">
    <div className="shadow-panel-heading"><h2>Luyện thêm</h2><div className="club-inline">{needsSoloGrading?<button data-intent="secondary" className="club-button secondary" disabled={working||grading.pending} onClick={()=>setReadback(true)}><Mic size={18}/>Thu giọng riêng để chấm</button>:null}<button data-intent={needsSoloGrading?"ghost":"secondary"} className={needsSoloGrading?"shadow-plain":"club-button secondary"} disabled={working||grading.pending} onClick={()=>void transition('shadow')}><Mic size={18}/>Thu thêm lượt</button></div></div>
    <div className="shadow-self-review"><Switch label="Đánh dấu câu khó" checked={answer.difficult} onCheckedChange={v=>void write({difficult:v}).catch(()=>{})}>Lưu câu để ôn lại</Switch><label>Bạn theo kịp mức nào?<select aria-label="Tự đánh giá lượt luyện" value={answer.rating||''} onChange={e=>void write({rating:(e.target.value||null) as ShadowRating|null}).catch(()=>{})}><option value="">Chưa chọn</option><option value="comfortable">Theo kịp</option><option value="okay">Hơi khó nhưng theo được</option><option value="too-hard">Quá khó</option></select></label></div>
    <button data-intent="ghost" className="shadow-plain" disabled={working||grading.pending} onClick={()=>setRetell(true)}><RotateCcw size={18}/>Thử nói lại ý bằng lời mình</button>
   </section>
   <div className="shadow-compare-footer"><button data-intent="primary" className="club-button" disabled={working||grading.pending} onClick={()=>void next()}>{cp.cursor+1===lesson!.content.items.length?'Lưu tổng kết':'Câu tiếp theo'}<ArrowRight size={18}/></button></div>
  </div>:null}
  {!saved&&!working?<button data-intent="secondary" className="club-button secondary" onClick={()=>void persist({}).catch(()=>{})}>Thử lưu lại</button>:null}
  <Popup open={options} onClose={()=>setOptions(false)} title="Tùy chọn luyện"><Switch label="Hiện lời mẫu" checked={state.showText} onCheckedChange={v=>void persist({shadowing:{...state,showText:v}}).catch(()=>{})}>Hiện lời mẫu</Switch><Switch label="Dùng tai nghe khi nói bám" checked={headphones} onCheckedChange={chooseHeadphones}>Dùng tai nghe khi nói bám</Switch><p>Tai nghe giữ giọng thu tự nhiên khi mẫu đang phát. Khi dùng loa, app đối chiếu mic với tiếng mẫu trước khi tự chấm. Nếu chưa tách rõ, bạn có thể nghe lại và yêu cầu điểm tham khảo hoặc thu giọng riêng. Giọng thiết bị cần tai nghe khi nói bám.</p><button data-intent="ghost" className="shadow-plain" onClick={()=>{setOptions(false);setComparison(null);setCheckError('');setMicCheck(true)}}>Kiểm tra mic khi nói bám</button><Switch label="Thu âm lượt nói" checked={record} onCheckedChange={setRecord}>Thu âm lượt nói</Switch><label>Tốc độ<select aria-label="Tốc độ Shadowing" value={state.rate} onChange={e=>{stop();void persist({shadowing:{...state,rate:Number(e.target.value)}}).catch(()=>{})}}>{[0.8,1,1.25].map(v=><option key={v} value={v}>{v}×</option>)}</select></label>{mediaRef?<><label>A (giây)<input type="number" min="0" step="0.1" value={range?.a??item.mediaStart??0} onChange={e=>setRange({a:Number(e.target.value),b:range?.b??item.mediaEnd??0})}/></label><label>B (giây)<input type="number" min="0" step="0.1" value={range?.b??item.mediaEnd??0} onChange={e=>setRange({a:range?.a??item.mediaStart??0,b:Number(e.target.value)})}/></label><Switch label="Lặp A–B khi nghe không thu" checked={loop} onCheckedChange={setLoop}>Lặp A–B khi nghe không thu</Switch></>:null}<p>Echo: nghe hết rồi nhại. Shadowing: nói bám khi mẫu vẫn đang chạy. Mỗi lượt chỉ tập trung một điểm; không cần giống mẫu hoàn toàn.</p><p>Giọng đọc lấy từ <Link href="/settings">Cài đặt</Link>. Bản thu được lưu trên thiết bị. Khi có Gemini API key, các lượt đủ điều kiện được gửi Gemini để chấm tự động. Bản cũ có thể yêu cầu chấm tham khảo sau khi bạn xác nhận có giọng mình.</p></Popup>
  <Popup open={micCheck} onClose={()=>{stop();setComparison(null);setCheckError('');setMicCheck(false)}} title="Kiểm tra mic khi nói bám">
   <section className="capture-review">
    {checkError?<p role="alert">{checkError}</p>:null}
    {comparison?<ShadowMicComparison value={comparison} withModel={checkKind==='concurrent'}/>:<><p>Đọc cùng mẫu để thu mic gốc, tiếng mẫu và bản sau khử vọng trong cùng một lượt, tối đa 30 giây. Nếu mic gốc cũng rè, thử thu mic riêng trong 5 giây, app không phát mẫu. Chỉ nghe trên máy; không lưu hoặc gửi chấm điểm.</p><p className="shadow-script" lang="en">{item.script}</p></>}
    {working?<><p role="status">{checkKind==='solo'&&phase==='shadowing'?'Đang thu mic riêng — đọc câu trong 5 giây.':phaseCopy[phase]}</p><button data-intent="danger" className="club-button" onClick={stop}><Square size={18} aria-hidden="true"/>Dừng kiểm tra</button></>:<div className="club-inline"><button data-intent="primary" className="club-button" onClick={()=>void run('diagnostic')}><Mic size={18} aria-hidden="true"/>{comparison?'Thu kiểm tra lại':'Thu kiểm tra khi mẫu phát'}</button><button data-intent="secondary" className="club-button secondary" onClick={()=>void run('mic-only')}>Thu mic riêng · 5 giây</button></div>}
   </section>
  </Popup>
  <Popup open={readback} onClose={()=>{stop();setReadback(false)}} title="Thu giọng riêng"><section className="capture-review">{notice?<p role="status">{notice}</p>:null}
   <p className="shadow-script" lang="en">{item.script}</p><p>Đọc câu này khi không có tiếng mẫu. Bấm Xong khi đọc hết, tối đa 30 giây.</p>
   {working?<><p role="status">{phase==='shadowing'?'Đang thu giọng riêng…':phaseCopy[phase]}</p><button data-intent="primary" className="club-button" disabled={phase!=='shadowing'||!finishRetell.current} onClick={()=>finishRetell.current?.()}><Square size={18}/>Xong · chấm bản thu</button></>:<button data-intent="primary" className="club-button" onClick={()=>void run('readback')}><Mic size={18}/>Bắt đầu thu giọng riêng</button>}
  </section></Popup>
  <Popup open={retell} onClose={()=>{stop();setRetell(false)}} title="Nói lại ý theo cách của bạn">{notice?<p role="status">{notice}</p>:null}{working?<button data-intent="danger" className="club-button" onClick={()=>{if(finishRetell.current)finishRetell.current();else stop()}}>Dừng thu</button>:<button data-intent="secondary" className="club-button secondary" onClick={()=>{setRecord(true);void run('retell')}}>Thu lời kể lại · 30 giây</button>}<p>Thử diễn đạt ý vừa luyện, không nhìn mẫu. Phần này tách khỏi lượt nói bám.</p><textarea aria-label="Ghi chú kể lại ý" rows={4} maxLength={20000} value={retellDraft} onChange={e=>setRetellDraft(e.target.value)}/><button data-intent="primary" className="club-button" disabled={working} onClick={()=>void write({retell:retellDraft}).then(()=>setRetell(false)).catch(()=>{})}>Lưu ghi chú</button><Link href="/speaking/roleplay?new=1">Tiếp tục luyện trò chuyện</Link></Popup>

 </section>;
}
