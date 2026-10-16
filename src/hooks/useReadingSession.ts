'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import type {GeneratedStory} from '@/types/reading';
import type {ReadingMaterial,ReadingRecord,ReadingSession} from '@/lib/reading/types';
import {materialForStory} from '@/lib/reading/blocks';
import {getReadingRecord,openReadingSession,claimReadingLease,renewReadingLease,mutateReading,type SessionFence} from '@/services/readingLearningStorage';
import {isTombstone} from '@/lib/reading/types';
export function useReadingSession(story:GeneratedStory){
 const [state,setState]=useState<{material:ReadingMaterial;record:ReadingRecord;sessionId:string;fence:SessionFence|null}|null>(null);
 const [error,setError]=useState(''),[loading,setLoading]=useState(true);
 const owner=useRef(''),current=useRef(state),alive=useRef(true);current.current=state;
 useEffect(()=>{
  alive.current=true;owner.current=crypto.randomUUID();let active=true;let fence:SessionFence|null=null;
  const open=async()=>{try{const material=await materialForStory(story);const result=await openReadingSession(story,material,story.readingSpec?.studyMode||'leisure',owner.current);fence=result.fence;if(active)setState({material,record:result.record,sessionId:result.session.id,fence});else if(fence)void renewReadingLease(fence,true)}catch(e){if(active)setError(e instanceof Error?e.message:'Chưa mở được dữ liệu học. Bạn vẫn có thể đọc bài.')}finally{if(active)setLoading(false)}};void open();
  const refresh=async()=>{const old=current.current;if(!old)return;try{const record=await getReadingRecord(story.id);if(record&&!isTombstone(record)&&active)setState(s=>s?{...s,record}:s)}catch{if(active)setError('Chưa đọc lại được tiến độ. Hãy thử mở lại bài.')}};
  const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('reading-learning'):null;if(channel)channel.onmessage=()=>void refresh();
  const refreshEvent=()=>void refresh();
  window.addEventListener('reading-learning-changed',refreshEvent);
  const beat=setInterval(()=>{const f=current.current?.fence;if(f)void renewReadingLease(f).then(ok=>{if(!ok&&active){setState(s=>s?{...s,fence:null}:s);setError('Phiên đã hết hạn hoặc đang ở cửa sổ khác. Chọn Tiếp quản để tiếp tục lưu.')}}).catch(()=>{if(active)setError('Chưa gia hạn được phiên học. Hãy thử tiếp quản.')})},15000);
  return()=>{active=false;alive.current=false;clearInterval(beat);channel?.close();window.removeEventListener('reading-learning-changed',refreshEvent);const f=current.current?.fence||fence;if(f)setTimeout(()=>{void renewReadingLease(f,true).catch(()=>{})},0)};
 },[story]);
 const commit=useCallback(async(operation:(record:ReadingRecord,session:ReadingSession)=>void,expectedRevision?:number,extraFence?:SessionFence)=>{
  const s=current.current;if(!s?.fence)throw Error('Chưa lưu được: phiên đang chỉ đọc. Chọn Tiếp quản hoặc mở lại bài.');
  const record=await mutateReading(story.id,s.material,r=>{const session=r.sessions.find(v=>v.id===s.sessionId);if(!session)throw Error('Phiên học không còn hợp lệ.');operation(r,session);session.updatedAt=Date.now()},s.fence,expectedRevision,extraFence?[extraFence]:[]);
  if(alive.current)setState(old=>old?{...old,record}:old);return record;
 },[story.id]);
 const takeover=useCallback(async()=>{const s=current.current;if(!s)return;try{const claim=await claimReadingLease(`session:${s.sessionId}`,owner.current,'session-lease',true);setState(old=>old?{...old,fence:{id:claim.lease.id,owner:owner.current,epoch:claim.lease.epoch}}:old);setError('')}catch{setError('Chưa tiếp quản được phiên. Dữ liệu vẫn được giữ.')}},[]);
 const restart=useCallback(async()=>{const old=current.current;if(!old)return;if(old.fence)await renewReadingLease(old.fence,true);const result=await openReadingSession(story,old.material,story.readingSpec?.studyMode||'leisure',owner.current);setState({material:old.material,record:result.record,sessionId:result.session.id,fence:result.fence})},[story]);
 const adopt=useCallback((record:ReadingRecord)=>setState(s=>s?{...s,record}:s),[]);
 return {state,error,setError,loading,commit,takeover,adopt,restart,session:state?.record.sessions.find(s=>s.id===state.sessionId)};
}
