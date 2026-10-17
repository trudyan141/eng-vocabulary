'use client';
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {getRawDB} from '@/services/storage';
import {initializeCloudStorage,flushLearningStorage,reloadProjection} from '@/lib/cloud/storage';
import {currentScope,setScopeForInitialization,freezeScope,SCOPE_KEY} from '@/lib/cloud/scope';
import {cloudConfigured} from '@/lib/cloud/auth-browser';
import {syncNow,syncCounts,type SyncStatus} from '@/lib/cloud/sync';
interface CloudContextValue {user:{id:string;email?:string}|null;status:SyncStatus;sync:()=>Promise<void>}
const Context=createContext<CloudContextValue|null>(null);
export const useCloud=()=>useContext(Context);
export default function CloudProvider({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false),[error,setError]=useState(''),[user,setUser]=useState<CloudContextValue['user']>(null),[status,setStatus]=useState<SyncStatus>({phase:'idle',pending:0,conflicts:0,lastSync:null,error:''});const active=useRef(true),hydration=useRef(false);
 const sync=async()=>{setStatus(s=>({...s,phase:'syncing'}));const next=await syncNow();if(active.current)setStatus(next)};
 useEffect(()=>{active.current=true;let timer:ReturnType<typeof setTimeout>|undefined;
 const initialize=async()=>{try{
  const remembered=localStorage.getItem(SCOPE_KEY)||'guest';let scope=remembered;
  if(cloudConfigured()&&navigator.onLine){try{const response=await fetch('/api/cloud/session',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('Không xác minh được tài khoản. Thử lại hoặc kiểm tra kết nối.');const data=await response.json();scope=data.user?`user:${data.user.id}`:'guest';if(active.current)setUser(data.user)}catch{scope=remembered;if(active.current)setStatus(s=>({...s,phase:'offline',error:'Chưa kết nối được tài khoản; dữ liệu đã lưu trên thiết bị vẫn dùng được.'}))}}
  setScopeForInitialization(scope);localStorage.setItem(SCOPE_KEY,scope);await initializeCloudStorage(await getRawDB());if(!active.current)return;hydration.current=true;
  if(scope.startsWith('user:')&&navigator.onLine){const initial=await syncNow();if(active.current)setStatus(initial)}else setStatus({phase:navigator.onLine?'idle':'offline',...await syncCounts(),error:''});
  if(active.current)setReady(true);
 }catch(e){if(active.current)setError(e instanceof Error?e.message:'Chưa mở được dữ liệu. Dữ liệu cũ vẫn được giữ.')}};
 void initialize();
 const change=()=>{if(!hydration.current)return;if(timer)clearTimeout(timer);timer=setTimeout(()=>{void syncCounts().then(counts=>{if(active.current)setStatus(s=>({...s,...counts}))});if(currentScope().startsWith('user:'))void sync()},2000)};
 const storage=(e:StorageEvent)=>{if(e.key===SCOPE_KEY&&e.newValue!==currentScope()){freezeScope();window.location.reload()}};
 const foreground=()=>{if(!document.hidden)change()};
 const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('coach-learning-storage'):null;if(channel)channel.onmessage=()=>{void reloadProjection().then(()=>{window.dispatchEvent(new Event('storage'));change()})};
 const poll=setInterval(()=>{if(!document.hidden&&currentScope().startsWith('user:'))void sync()},30000);
 const saveError=()=>setStatus(s=>({...s,phase:'error',error:'Chưa lưu được thay đổi trên thiết bị. Giữ bài đang mở và thử lưu lại.'}));
 window.addEventListener('cloud-local-change',change);window.addEventListener('cloud-storage-error',saveError);window.addEventListener('online',change);window.addEventListener('storage',storage);document.addEventListener('visibilitychange',foreground);
 return()=>{active.current=false;clearInterval(poll);channel?.close();if(timer)clearTimeout(timer);void flushLearningStorage().catch(()=>{});window.removeEventListener('cloud-local-change',change);window.removeEventListener('cloud-storage-error',saveError);window.removeEventListener('online',change);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',foreground)};
 // The provider initializes once before any learning child can read an account's storage.
 },[]);
 if(error)return <main className="club-page"><h1>Chưa mở được góc học</h1><p role="alert">{error}</p><button data-intent="secondary" className="club-button" onClick={()=>location.reload()}>Thử mở lại</button></main>;
 if(!ready)return <div className="club-page" role="status">Đang mở dữ liệu học trên thiết bị…</div>;
 return <Context.Provider value={{user,status,sync}}>{children}</Context.Provider>;
}
