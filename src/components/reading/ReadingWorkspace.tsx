'use client';
import {useCallback,useEffect,useRef,useState,type CSSProperties} from 'react';
import dynamic from 'next/dynamic';
import type {GeneratedStory} from '@/types/reading';
import type {SavedWord} from '@/types';
import {useSettings} from '@/hooks/useSettings';
import {useReadingSession} from '@/hooks/useReadingSession';
import {useReadingActivity} from '@/hooks/useReadingActivity';
import {useAudioPlayback} from '@/components/ui/AudioPlaybackStatus';
import Switch from '@/components/ui/Switch';
import Popup from '@/components/ui/Popup';
import IconAction from '@/components/ui/IconAction';
import Button from '@/components/ui/Button';
import {readingTips} from '@/lib/reading/tips';
import {Settings2,Lightbulb,Languages} from 'lucide-react';
import {DEFAULT_READING_PREFERENCES} from '@/lib/reading/spec';
import type {ReadingSpan,ReadingView,ReadingContext,QuestionSet,HelpEvent,ReadingRecord,ReadingSession} from '@/lib/reading/types';
import {normalizedTerm,assertSpan} from '@/lib/reading/blocks';
import {curatedQuestionSet} from '@/lib/reading/curated';
import {assertQuestionSet} from '@/lib/reading/schema';
import {fetchJSON} from '@/lib/http';
import {claimReadingLease,renewReadingLease,markReading,effectiveRead,saveReadingContext,localTomorrow,ReadingProjectionError,projectReadState} from '@/services/readingLearningStorage';
import {stopCurrentAudio} from '@/services/tts';
import ReadingAssistance from './ReadingAssistance';
import ReadingQuiz from './ReadingQuiz';
import ReadingSummary from './ReadingSummary';
import ReadingReview from './ReadingReview';
import ReadingCloze from './ReadingCloze';
const ArticleReader=dynamic(()=>import('./ArticleReader'));
export default function ReadingWorkspace({story,initialView='read',legacyRead,onBack,onView}:{story:GeneratedStory;initialView?:ReadingView;legacyRead:boolean;onBack:()=>void;onView:(v:ReadingView)=>void}){
 const {settings,updateSettings,loading:settingsLoading}=useSettings(),preferences=settings.reading||DEFAULT_READING_PREFERENCES;
 const learning=useReadingSession(story);const {state,session,commit:storeCommit}=learning;
 const pendingHelp=useRef<HelpEvent[]>([]);
 const commit=useCallback(async(operation:(r:ReadingRecord,s:ReadingSession)=>void,revision?:number,fence?:{id:string;owner:string;epoch:number})=>{const queued=[...pendingHelp.current];const record=await storeCommit((r,s)=>{for(const event of queued)if(!s.helpEvents.some(h=>h.id===event.id))s.helpEvents.push(event);operation(r,s)},revision,fence);const saved=new Set(queued.map(e=>e.id));pendingHelp.current=pendingHelp.current.filter(e=>!saved.has(e.id));return record},[storeCommit]);
 const [view,setView]=useState<ReadingView>(initialView),[selection,setSelection]=useState<ReadingSpan|null>(null),[popup,setPopup]=useState<'settings'|'help'|'tips'|null>(null),[questionBusy,setQuestionBusy]=useState(false),[message,setMessage]=useState('');
 const helpOpen=popup==='help';
 const setHelpOpen=(open:boolean)=>setPopup(open?'help':null);
 const [projection,setProjection]=useState<boolean|null>(null);
 const [tipIndex,setTipIndex]=useState(0),[helpBlockId,setHelpBlockId]=useState('');
 const [readPending,setReadPending]=useState(false);const markId=useRef<{id:string;isRead:boolean}|null>(null),questionGuard=useRef(false),questionAbort=useRef<AbortController|null>(null),anchor=useRef<ReadingSpan|null>(null),container=useRef<HTMLDivElement>(null),latest=useRef({state,session,commit});latest.current={state,session,commit};
 const [audioState,setAudioState]=useState({speaking:false,paused:false});
 const playback=useAudioPlayback();
 useReadingActivity(commit,view==='quiz'?'quiz':helpOpen?'assistance':playback.phase==='playing'?'listen':'read',Boolean(state?.fence)&&!audioState.paused&&view!=='summary'&&view!=='review');
 useEffect(()=>()=>{questionAbort.current?.abort();stopCurrentAudio()},[]);
 const go=useCallback((next:ReadingView)=>{questionAbort.current?.abort();stopCurrentAudio();setAudioState({speaking:false,paused:false});setView(next);onView(next);setMessage('')},[onView]);
 const help=useCallback(async(kind:string,blockId?:string)=>{pendingHelp.current.push({id:crypto.randomUUID(),kind,blockId,at:Date.now()});if(latest.current.state?.fence)await latest.current.commit(()=>{})},[]);
 const showEvidence=(spans:ReadingSpan[])=>{go('read');setTimeout(()=>{const current=latest.current.state;if(!current)return;for(const span of spans){try{assertSpan(span,current.material)}catch{continue}const node=container.current?.querySelector<HTMLElement>(`[data-reading-block="${span.blockId}"]`);if(node){node.scrollIntoView({block:'center',behavior:'auto'});node.classList.add('reading-help-anchor');setTimeout(()=>node.classList.remove('reading-help-anchor'),5000);break}}},100)};
 useEffect(()=>{
  if(!latest.current.state?.fence||view!=='read')return;const node=container.current,scroller=node?.closest('.practice-workspace-main');if(!node||!scroller)return;
  let timer:ReturnType<typeof setTimeout>|undefined;
  const save=()=>{const old=latest.current;if(!old.state?.fence)return;const blocks=[...node.querySelectorAll<HTMLElement>('[data-reading-block]')];const top=scroller.getBoundingClientRect().top+100;const block=blocks.find(b=>b.getBoundingClientRect().bottom>top)||blocks.at(-1);if(!block?.dataset.readingBlock)return;const blockId=block.dataset.readingBlock;void old.commit(r=>{if(r.bookmark?.updatedAt!==old.state?.record.bookmark?.updatedAt)throw Error('Vị trí đã đổi ở cửa sổ khác.');r.bookmark={blockId,offset:0,updatedAt:Date.now()}}).catch(()=>setMessage('Chưa lưu được vị trí đọc. Bạn vẫn có thể tiếp tục và thử lại.'))};
  const scroll=()=>{clearTimeout(timer);timer=setTimeout(save,500)};scroller.addEventListener('scroll',scroll);return()=>{clearTimeout(timer);save();scroller.removeEventListener('scroll',scroll)};
 },[state?.sessionId,view]);
 const resumed=useRef(false);
 useEffect(()=>{if(!state||resumed.current||view!=='read')return;resumed.current=true;const bookmark=state.record.bookmark;if(bookmark){const timer=setTimeout(()=>container.current?.querySelector<HTMLElement>(`[data-reading-block="${bookmark.blockId}"]`)?.scrollIntoView({block:'center',behavior:'auto'}),500);return()=>clearTimeout(timer)}},[state,view]);
 const toggleRead=async()=>{if(!state||readPending)return;setReadPending(true);markId.current??={id:crypto.randomUUID(),isRead:!effectiveRead(state.record,legacyRead)};const next=markId.current.isRead;try{const record=await markReading(story.id,state.material,next,markId.current.id);learning.adopt(record);markId.current=null;setMessage(next?'Đã lưu trạng thái đọc xong.':'Đã bỏ đánh dấu đọc xong.')}catch(e){if(e instanceof ReadingProjectionError){learning.adopt(e.record);setProjection(e.isRead)}setMessage(e instanceof Error?e.message:'Chưa lưu được việc đọc.')}finally{setReadPending(false)}};
 const saveContext=async(span:ReadingSpan,meaning:string,word?:SavedWord)=>{if(!state?.fence)throw Error('Chọn Tiếp quản để lưu vào phiên này.');assertSpan(span,state.material);const block=state.material.blocks.find(b=>b.id===span.blockId)!;const context:ReadingContext={...span,id:crypto.randomUUID(),kind:word?'word':'phrase',normalizedText:normalizedTerm(span.quote),selectedText:span.quote,meaningVi:meaning,storyId:story.id,contentHash:state.material.contentHash,sentence:block.text,createdAt:Date.now(),reviewDueLocalDate:localTomorrow(),savedTimeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'};const result=await saveReadingContext(story.id,state.material,context,word);learning.adopt(result.record);return result};
 const saveWord=async(word:SavedWord)=>{const span=anchor.current;if(!span)throw Error('Chọn từ trong bài để lưu kèm câu gốc.');if(!word.vietnameseMeaning?.trim()){if(!state?.fence)throw Error('Chọn Tiếp quản để lưu từ.');await saveReadingContext(story.id,state.material,null,word);setMessage('Đã lưu từ vào sổ từ vựng. Chưa lưu ngữ cảnh ôn vì thiếu nghĩa tiếng Việt.');return true}await saveContext(span,word.vietnameseMeaning,word);return true};
 const createQuestions=async(another=false)=>{
  if(!state?.fence||!session||questionGuard.current)return;if(settingsLoading){setMessage('Đang đọc Cài đặt. Thử lại khi tải xong.');return;}questionGuard.current=true;setQuestionBusy(true);setMessage('');const controller=new AbortController();questionAbort.current=controller;
  const revision=another?Math.max(0,...state.record.questionSets.map(q=>q.revision))+1:state.record.questionSets.at(-1)?.revision||1;
  let jobFence: {id:string;owner:string;epoch:number}|undefined;let heartbeat:ReturnType<typeof setInterval>|undefined;
  try{
   let set=another&&story.materialSource!=='curated'?undefined:state.record.questionSets.at(-1);
   if(!set){const owner=crypto.randomUUID(),job=await claimReadingLease(`questions:${state.material.contentHash}:${revision}`,owner,'question-job');if(!job.acquired)throw Error('Câu hỏi đang được tạo ở cửa sổ khác. Chờ hoàn tất rồi mở lại bài.');jobFence={id:job.lease.id,owner,epoch:job.lease.epoch};const fence=jobFence;heartbeat=setInterval(()=>{void renewReadingLease(fence).then(ok=>{if(!ok)controller.abort()}).catch(()=>controller.abort())},15000);
    if(story.materialSource==='curated')set=await curatedQuestionSet(story,revision);
    else {const {response,data}=await fetchJSON<{success:boolean;questionSet?:QuestionSet;error?:string}>('/api/reading/questions',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':settings.geminiApiKey||'','x-gemini-model':settings.geminiSkillsModel||''},body:JSON.stringify({schemaVersion:1,requestId:crypto.randomUUID(),storyId:story.id,...state.material,cefrLevel:story.cefrLevel,revision}),signal:controller.signal},55000);if(!response.ok||!data.success||!data.questionSet)throw Error(data.error||'Chưa tạo được câu hỏi.');set=data.questionSet}
   }
   controller.signal.throwIfAborted();assertQuestionSet(set,state.material,story.cefrLevel);const savedSet=set;
   await commit((r,s)=>{if(s.id!==session.id||r.contentHash!==savedSet.contentHash)throw Error('Phiên học đã thay đổi.');if(!r.questionSets.some(q=>q.id===savedSet.id)){if(r.questionSets.some(q=>q.revision>=savedSet.revision))throw Error('Bộ câu hỏi đã đổi ở cửa sổ khác. Mở lại bài.');r.questionSets.push(savedSet)}if(another){s.endedAt=Date.now()}else s.questionSetId=savedSet.id},undefined,jobFence);
   if(another)await learning.restart();
   setView('quiz');onView('quiz');
  }catch(e){if(!controller.signal.aborted)setMessage(e instanceof Error?e.message:'Chưa tạo được câu hỏi. Bài đọc vẫn giữ nguyên.')}finally{if(heartbeat)clearInterval(heartbeat);if(jobFence)await renewReadingLease(jobFence,true).catch(()=>{});questionGuard.current=false;setQuestionBusy(false)}
 };
 const finish=async()=>{try{await commit((_,s)=>{s.endedAt??=Date.now()});go('summary')}catch(e){setMessage(e instanceof Error?e.message:'Chưa lưu được phiên học.')}};
 const selectDOM=()=>{const selected=window.getSelection();if(!selected?.rangeCount||selected.isCollapsed){setMessage('Bôi đen một từ/cụm trong bài hoặc dùng ô tra theo đoạn.');setHelpOpen(true);return}const range=selected.getRangeAt(0),node=range.startContainer.parentElement?.closest<HTMLElement>('[data-reading-text]');const block=state?.material.blocks.find(b=>b.id===node?.dataset.readingText);if(!node||!block||!node.contains(range.endContainer))return;const quote=selected.toString().trim();if(!quote||quote.length>300){setMessage('Chọn từ/cụm tối đa 300 ký tự trong một đoạn.');return}const before=range.cloneRange();before.selectNodeContents(node);before.setEnd(range.startContainer,range.startOffset);let start=before.toString().length+(selected.toString().length-selected.toString().trimStart().length);if(block.text.slice(start,start+quote.length)!==quote)start=block.text.indexOf(quote);if(start<0)return;const span={blockId:block.id,start,end:start+quote.length,quote};setHelpBlockId(span.blockId);setSelection(span);anchor.current=span;setHelpOpen(true);void help('selection',block.id)};
 const updatePreference=async(patch:Partial<typeof preferences>)=>{try{await updateSettings({reading:{...preferences,...patch}})}catch{setMessage('Chưa lưu được tùy chọn đọc. Thử lại.')}};
 return <div className="reading-learning" ref={container} data-reading-focus style={{'--reading-font-size':`${preferences.fontSize}px`,'--reading-line-height':preferences.lineHeight} as CSSProperties}>
  <div className="reading-learning-header"><nav className="reading-learning-tabs" aria-label="Các bước học Reading">{([['read','Đọc'],['quiz','Hiểu bài'],['summary','Tổng kết']] as const).map(([key,label])=><Button key={key} type="button" variant="ghost" aria-current={view===key?'page':undefined} onClick={()=>go(key)}>{label}</Button>)}</nav><div className="reading-learning-toolbar">
   <IconAction label="Hiển thị" onClick={()=>setPopup('settings')}><Settings2 size={18}/></IconAction>
   <IconAction label="Tra từ/cụm" onMouseDown={e=>e.preventDefault()} onClick={selectDOM}><Languages size={18}/></IconAction>
   <IconAction label="Mẹo đọc" onClick={()=>setPopup('tips')}><Lightbulb size={18}/></IconAction>
  </div></div>
  <Popup open={popup==='settings'} onClose={()=>setPopup(null)} title="Hiển thị bài đọc"><div className="reading-popup-fields"><label htmlFor="reading-font">Cỡ chữ<select id="reading-font" aria-label="Cỡ chữ" value={preferences.fontSize} onChange={e=>void updatePreference({fontSize:Number(e.target.value) as typeof preferences.fontSize})}>{[18,20,22,24].map(n=><option key={n} value={n}>{n}px</option>)}</select></label><label htmlFor="reading-line-height">Giãn dòng<select id="reading-line-height" aria-label="Giãn dòng" value={preferences.lineHeight} onChange={e=>void updatePreference({lineHeight:Number(e.target.value) as typeof preferences.lineHeight})}>{[1.6,1.8,2].map(n=><option key={n} value={n}>{n}</option>)}</select></label><Switch label="Nhấn từ đã chọn" checked={preferences.highlightSavedTerms} onCheckedChange={checked=>void updatePreference({highlightSavedTerms:checked})}>Nhấn từ hữu ích</Switch></div><div className="app-popup-actions"><Button type="button" onClick={()=>setPopup(null)}>Xong</Button></div></Popup>
  <Popup open={popup==='tips'} onClose={()=>setPopup(null)} title="Mẹo đọc"><label htmlFor="reading-tip">Bạn muốn luyện gì?<select id="reading-tip" value={tipIndex} onChange={e=>setTipIndex(Number(e.target.value))}>{readingTips.map((t,i)=><option value={i} key={t.title}>{t.title}</option>)}</select></label><p>{readingTips[tipIndex].text}</p></Popup>
  <Popup open={popup==='help'&&Boolean(state)} onClose={()=>setPopup(null)} title="Trợ giúp đọc">{state&&<ReadingAssistance key={`${story.id}:${helpBlockId}`} initialBlockId={helpBlockId} material={state.material} selection={selection} onSelection={value=>{setSelection(value);anchor.current=value}} onHelp={help} onSave={async(span,meaning)=>{await saveContext(span,meaning)}} readOnly={!state.fence}/>}</Popup>

  {learning.loading&&<p role="status">Đang mở tiến độ học…</p>}{(learning.error||message)&&<p role="status" className="practice-notice">{message||learning.error}</p>}{projection!==null&&<Button type="button" variant="secondary" onClick={()=>{void projectReadState(story.id,projection).then(()=>{setProjection(null);markId.current=null;setMessage('Đã đồng bộ lịch sử.')}).catch(()=>setMessage('Chưa đồng bộ được lịch sử. Dữ liệu học vẫn đã lưu.'))}}>Đồng bộ lịch sử</Button>}
  {state&&!state.fence&&<p>Phiên đang chỉ đọc ở cửa sổ này. <Button type="button" variant="secondary" onClick={()=>void learning.takeover()}>Tiếp quản</Button></p>}
  {questionBusy&&<p role="status">Đang chuẩn bị câu hỏi… <Button type="button" variant="ghost" onClick={()=>questionAbort.current?.abort()}>Hủy</Button></p>}
  {view==='read'&&<>{story.readingSpec?.studyMode==='guided'&&<p className="reading-task">Đọc lấy ý chính trước, rồi thử phần Hiểu bài.</p>}
   <ArticleReader onPlaybackChange={setAudioState} title={story.title} content={story.content} source={`${story.materialSource==='curated'?'Bài mẫu':'AI Generated'} • ${story.cefrLevel}${story.mode==='conversation'?' • Conversation':''}`} author={story.materialSource==='curated'?'CoachMyEnglish':'Gemini AI'} pubDate={story.createdAt} imageUrl={story.imageUrl} vocabulary={story.vocabularyWords} highlightedWords={preferences.highlightSavedTerms?[...story.vocabularyWords.map(v=>v.word),...(state?.record.contexts.map(c=>c.selectedText)||[])]:[]} mode={story.mode} conversationLines={story.conversationLines} cefrLevel={story.cefrLevel} readingBlocks={state?.material.blocks} onReadingHelp={(kind,index,word)=>{if(word&&state){const block=state.material.blocks[index??0];const start=block?.text.toLowerCase().indexOf(word.toLowerCase())??-1;if(block&&start>=0)anchor.current={blockId:block.id,start,end:start+word.length,quote:block.text.slice(start,start+word.length)}}void help(kind,state?.material.blocks[index??0]?.id).catch(()=>setMessage('Chưa lưu được việc dùng trợ giúp. Kết quả chưa dùng để gợi ý mức.'))}} onOpenCloze={()=>go('cloze')} onSaveReadingWord={state?saveWord:undefined} renderBlockTools={state?index=><IconAction label={`Trợ giúp đoạn ${index+1}`} onClick={()=>{const b=state.material.blocks[index];setHelpBlockId(b.id);setSelection(null);setHelpOpen(true)}}><Languages size={16}/></IconAction>:undefined}/>
   <div className="reading-actions reading-completion-actions"><Button type="button" variant="secondary" disabled={!state?.fence||readPending} onClick={()=>void toggleRead()}>{state&&effectiveRead(state.record,legacyRead)?'Bỏ đánh dấu đã đọc':'Đã đọc xong'}</Button><Button type="button" variant="primary" disabled={!state} onClick={()=>go('quiz')}>Kiểm tra hiểu bài</Button></div></>}
  {view==='quiz'&&state&&session&&<ReadingQuiz key={`${session.id}:${session.questionSetId}`} record={state.record} session={session} commit={commit} onEvidence={spans=>{void help('evidence').then(()=>showEvidence(spans)).catch(()=>setMessage('Chưa lưu được việc xem trợ giúp. Hãy thử lại.'))}} onFinish={()=>void finish()} onCreate={another=>void createQuestions(another)} busy={questionBusy} readOnly={!state.fence}/>}
  {view==='summary'&&state&&session&&<ReadingSummary key={session.id} record={state.record} session={session} commit={commit} isRead={effectiveRead(state.record,legacyRead)} readOnly={!state.fence} onRead={()=>void toggleRead()} onReview={()=>go('review')} onReadAgain={()=>go('read')} onQuiz={()=>go('quiz')} onNext={onBack}/>}
  {view==='cloze'&&state&&session&&<ReadingCloze key={session.id} material={state.material} record={state.record} session={session} words={story.vocabularyWords.map(v=>v.word)} commit={commit} onBack={()=>go('read')} readOnly={!state.fence}/>}
  {view==='review'&&state&&<ReadingReview onSource={context=>showEvidence([context])} record={state.record} commit={commit} readOnly={!state.fence}/>}
 </div>;
}
