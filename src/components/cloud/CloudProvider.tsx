'use client';
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import Image from 'next/image';
import {getRawDB} from '@/services/storage';
import {initializeCloudStorage,flushLearningStorage,reloadProjection} from '@/lib/cloud/storage';
import {currentScope,setScopeForInitialization,freezeScope,SCOPE_KEY} from '@/lib/cloud/scope';
import {createSyncScheduler,REMOTE_SYNC_INTERVAL} from '@/lib/cloud/sync-scheduler';
import {cloudConfigured} from '@/lib/cloud/auth-browser';
import {syncNow,syncCounts,type SyncStatus} from '@/lib/cloud/sync';
export interface CloudUser {id:string;email?:string;name?:string;avatarUrl?:string}
interface CloudContextValue {user:CloudUser|null;status:SyncStatus;sync:()=>Promise<void>}
const Context=createContext<CloudContextValue|null>(null);
export const useCloud=()=>useContext(Context);
export default function CloudProvider({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false),[error,setError]=useState(''),[user,setUser]=useState<CloudContextValue['user']>(null),[status,setStatus]=useState<SyncStatus>({phase:'idle',pending:0,conflicts:0,lastSync:null,error:''});const active=useRef(true),hydration=useRef(false);
 const sync=async()=>{setStatus(s=>({...s,phase:'syncing'}));const next=await syncNow();if(active.current)setStatus(next)};
 useEffect(()=>{
  if(typeof window!=='undefined'&&window.location.search){
   const params=new URLSearchParams(window.location.search);
   if(params.has('code')){
    params.delete('code');
    params.delete('state');
    const cleanSearch=params.toString()?`?${params.toString()}`:'';
    const cleanUrl=window.location.pathname+cleanSearch+window.location.hash;
    window.history.replaceState({},document.title,cleanUrl);
   }
  }
 },[]);
 useEffect(()=>{active.current=true;let timer:ReturnType<typeof setTimeout>|undefined;
 const initialize=async()=>{try{
  const remembered=localStorage.getItem(SCOPE_KEY)||'guest';
  setScopeForInitialization(remembered);
  await initializeCloudStorage(await getRawDB());
  if(!active.current)return;
  hydration.current=true;
  if(active.current)setReady(true);

  if(cloudConfigured()&&navigator.onLine){
   try{
    const response=await fetch('/api/cloud/session',{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Không xác minh được tài khoản. Thử lại hoặc kiểm tra kết nối.');
    const data=await response.json();
    const verifiedScope=data.user?`user:${data.user.id}`:'guest';
    if(!active.current)return;
    setUser(data.user);
    if(verifiedScope!==remembered){
     localStorage.setItem(SCOPE_KEY,verifiedScope);
     freezeScope();
     window.location.reload();
     return;
    }
    if(verifiedScope.startsWith('user:')&&data.user?.id){
     const initial=await syncNow(data.user.id);
     if(active.current)setStatus(initial);
    }else{
     setStatus({phase:'idle',...await syncCounts(),error:''});
    }
   }catch{
    if(active.current)setStatus(s=>({...s,phase:'offline',error:'Chưa kết nối được tài khoản; dữ liệu đã lưu trên thiết bị vẫn dùng được.'}));
   }
  }else{
   setStatus({phase:navigator.onLine?'idle':'offline',...await syncCounts(),error:''});
  }
 }catch(e){if(active.current)setError(e instanceof Error?e.message:'Chưa mở được dữ liệu. Dữ liệu cũ vẫn được giữ.')}};
 void initialize();
 const scheduler=createSyncScheduler(async(pull)=>{
  const counts=await syncCounts();
  if(pull||counts.pending)await sync();
 },()=>hydration.current&&!document.hidden&&navigator.onLine&&currentScope().startsWith('user:'));
 const change=()=>{if(!hydration.current)return;if(timer)clearTimeout(timer);timer=setTimeout(()=>{void syncCounts().then(counts=>{if(active.current)setStatus(s=>({...s,...counts}))})},500);scheduler.schedule()};
 const storage=(e:StorageEvent)=>{if(e.key===SCOPE_KEY&&e.newValue!==currentScope()){freezeScope();window.location.reload()}};
 const foreground=()=>{if(!document.hidden){change();scheduler.schedule(true)}};
 const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('coach-learning-storage'):null;if(channel)channel.onmessage=()=>{void reloadProjection().then(()=>{window.dispatchEvent(new Event('storage'));change()})};
 const poll=setInterval(()=>{scheduler.schedule(true)},REMOTE_SYNC_INTERVAL);
 const saveError=()=>setStatus(s=>({...s,phase:'error',error:'Chưa lưu được thay đổi trên thiết bị. Giữ bài đang mở và thử lưu lại.'}));
 window.addEventListener('cloud-local-change',change);window.addEventListener('cloud-storage-error',saveError);window.addEventListener('online',change);window.addEventListener('storage',storage);document.addEventListener('visibilitychange',foreground);
 return()=>{active.current=false;scheduler.stop();clearInterval(poll);channel?.close();if(timer)clearTimeout(timer);void flushLearningStorage().catch(()=>{});window.removeEventListener('cloud-local-change',change);window.removeEventListener('cloud-storage-error',saveError);window.removeEventListener('online',change);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',foreground)};
 // The provider initializes once before any learning child can read an account's storage.
 },[]);
 if(error)return <main className="club-page"><h1>Chưa mở được góc học</h1><p role="alert">{error}</p><button data-intent="secondary" className="club-button" onClick={()=>location.reload()}>Thử mở lại</button></main>;
 if(!ready)return (
  <div className="pami-loading-screen" role="status" aria-live="polite">
   <div className="pami-loading-card">
    <div className="pami-loading-mascot-wrap">
     <div className="pami-loading-glow" aria-hidden="true"/>
     <div className="pami-loading-mascot">
      <Image src="/brand/pami-avatar.webp" alt="Pami" width={88} height={88} priority className="pami-loading-img"/>
     </div>
     <span className="pami-loading-sparkle s1" aria-hidden="true">✨</span>
     <span className="pami-loading-sparkle s2" aria-hidden="true">⭐</span>
    </div>
    <h2 className="pami-loading-title">Đang mở không gian học…</h2>
    <p className="pami-loading-sub">Pami đang chuẩn bị sổ từ vựng và bài học cho bạn</p>
    <div className="pami-loading-dots" aria-hidden="true">
     <span className="pami-dot d1"/>
     <span className="pami-dot d2"/>
     <span className="pami-dot d3"/>
    </div>
   </div>
  </div>
 );
 return <Context.Provider value={{user,status,sync}}>{children}</Context.Provider>;
}
