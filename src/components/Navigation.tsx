'use client';
import Link from 'next/link';import Image from 'next/image';import {usePathname} from 'next/navigation';import {useEffect,useRef,useState} from 'react';import {CalendarCheck,Map,Headphones,BookOpen,Trophy,Search,Newspaper,Mic,Settings,MoreHorizontal,ClipboardCheck,Volume2,VolumeX,LogIn,LogOut,GraduationCap,Award,RefreshCw} from 'lucide-react';import {toast} from 'sonner';import {useSettings} from '@/hooks/useSettings';import {kawaiiSound} from './manga/KawaiiSound';import IconAction from './ui/IconAction';import {useCloud} from './cloud/CloudProvider';import {currentScope,freezeScope,SCOPE_KEY} from '@/lib/cloud/scope';import {browserAuth} from '@/lib/cloud/auth-browser';import {flushLearningStorage} from '@/lib/cloud/storage';import {clearPwaCacheAndReload} from '@/lib/pwa/refresh';
const primary=[{href:'/skills',label:'Hôm nay',icon:CalendarCheck},{href:'/skills/roadmap',label:'Lộ trình',icon:Map},{href:'/practice',label:'Luyện tập',icon:Headphones},{href:'/vocabulary/my-words',label:'Sổ từ vựng',icon:BookOpen},{href:'/skills/progress',label:'Tiến bộ',icon:Trophy}];
const secondary=[{href:'/',label:'Tra từ',icon:Search},{href:'/reading',label:'Đọc',icon:Newspaper},{href:'/listening',label:'Nghe',icon:Headphones},{href:'/speaking',label:'Hội thoại & IPA',icon:Mic},{href:'/skills/assessment',label:'Kiểm tra trình độ',icon:ClipboardCheck},{href:'/toeic',label:'Luyện thi TOEIC',icon:GraduationCap},{href:'/ielts',label:'Luyện thi IELTS',icon:Award},{href:'/settings',label:'Cài đặt',icon:Settings}];
export default function Navigation(){
 const path=usePathname(),{settings,updateSettings,loading}=useSettings();
 const cloud=useCloud();
 const [open,setOpen]=useState(false);
 const [userMenuOpen,setUserMenuOpen]=useState(false);
 const [signingIn,setSigningIn]=useState(false);
 const [reloading,setReloading]=useState(false);
 const more=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null);
 const userMenuRef=useRef<HTMLDivElement>(null),userBtnRef=useRef<HTMLButtonElement>(null);
 const focused=path==='/skills/training'||path==='/speaking/roleplay'||(path.startsWith('/toeic/')&&path.endsWith('/exam'))||(path.startsWith('/ielts/mock/')&&path.endsWith('/exam'));
 useEffect(()=>{kawaiiSound.stop();window.dispatchEvent(new Event('learning-stop-audio'));document.documentElement.dataset.focusedLesson=String(focused)},[path,focused]);
 useEffect(()=>{
  if(!open)return;
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);more.current?.focus()}};
  const outside=(e:PointerEvent)=>{if(!menu.current?.contains(e.target as Node)&&!more.current?.contains(e.target as Node))setOpen(false)};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)};
 },[open]);
 useEffect(()=>{
  if(!userMenuOpen)return;
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setUserMenuOpen(false);userBtnRef.current?.focus()}};
  const outside=(e:PointerEvent)=>{if(!userMenuRef.current?.contains(e.target as Node)&&!userBtnRef.current?.contains(e.target as Node))setUserMenuOpen(false)};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)};
 },[userMenuOpen]);
 const active=(href:string)=>href==='/'?path==='/':href==='/skills'?path==='/skills':href==='/vocabulary/my-words'?path.startsWith('/vocabulary')||path.startsWith('/exercise'):path.startsWith(href);
 const navLink=(item:typeof primary[number])=><Link prefetch={false} key={item.href} href={item.href} className={`club-nav-link ${active(item.href)?'selected':''}`} aria-current={active(item.href)?'page':undefined} onClick={()=>setOpen(false)}><span className="club-nav-icon"><item.icon size={21}/></span><span>{item.label}</span></Link>;
 const handleSignIn=async()=>{
  if(signingIn)return;
  setSigningIn(true);
  try{
   await flushLearningStorage();
   const {error}=await browserAuth().auth.signInWithOAuth({provider:'google',options:{redirectTo:`${location.origin}/auth/callback`}});
   if(error){console.error('[header login error]',error);toast.error(error.message||'Chưa mở được đăng nhập Google.')}
  }catch(e){
   console.error('[header login catch]',e);
   toast.error(e instanceof Error?e.message:'Chưa mở được đăng nhập.');
  }finally{
   setSigningIn(false);
  }
 };
 const handleSignOut=async()=>{
  try{
   await flushLearningStorage();
   await browserAuth().auth.signOut({scope:'local'});
   freezeScope();
   localStorage.setItem(SCOPE_KEY,'guest');
   location.assign('/settings');
  }catch{
   location.assign('/settings');
  }
 };
 const user=cloud?.user;
 const isGuest=!user||currentScope()==='guest';
 return <>
  <a className="skip-link" href="#main-content">Bỏ qua điều hướng</a>
  {!focused?(
   <aside className="club-sidebar">
    <Link className="club-brand" prefetch={false} href="/skills">
     <Image src="/brand/pami-avatar.webp" alt="" width={44} height={44}/>
     <span>Coach<b>MyEnglish</b><small>Câu lạc bộ của Pami</small></span>
    </Link>
    <nav aria-label="Main navigation">{primary.map(navLink)}<p className="club-nav-caption">Khám phá thêm</p>{secondary.map(navLink)}</nav>
    <div className="club-side-note"><strong>Mỗi ngày, giỏi thêm một chút.</strong></div>
   </aside>
  ):null}
  {!focused?<header className="club-topbar">
   <span>{[...primary,...secondary].find(i=>active(i.href))?.label||'Không gian học'}</span>
   <div className="club-top-actions">
    <IconAction tone="neutral" disabled={reloading} label="Xóa cache PWA & tải lại dữ liệu" onClick={()=>{if(reloading)return;setReloading(true);toast.info('Đang đồng bộ & xóa cache PWA...');void clearPwaCacheAndReload()}}><RefreshCw size={18} className={reloading?'animate-spin':undefined}/></IconAction>
    <IconAction tone="audio" disabled={loading} label={settings.soundEffects?'Tắt âm hiệu ứng':'Bật âm hiệu ứng'} aria-pressed={settings.soundEffects===true} onClick={()=>void updateSettings({soundEffects:!settings.soundEffects}).catch(()=>{})}>{settings.soundEffects?<Volume2 size={19}/>:<VolumeX size={19}/>}</IconAction>
    <Link prefetch={false} href="/" className="club-search"><Search size={16}/> Tra từ</Link>
    <div className="club-avatar-wrap">
     {isGuest?(
      <button data-intent="primary" type="button" className="club-topbar-login" disabled={signingIn} onClick={()=>void handleSignIn()} aria-label="Đăng nhập tài khoản Google">
       <LogIn size={15}/>
       <span>{signingIn?'Đang mở…':'Đăng nhập'}</span>
      </button>
     ):(
      <>
       <button data-intent="ghost" type="button" ref={userBtnRef} className="club-user-avatar" aria-label={`Tài khoản: ${user.name||user.email||'Học viên'}`} aria-expanded={userMenuOpen} onClick={()=>setUserMenuOpen(v=>!v)}>
        {user.avatarUrl?(
         <Image unoptimized src={user.avatarUrl} alt="" width={38} height={38} referrerPolicy="no-referrer" onError={e=>{(e.currentTarget as HTMLElement).style.display='none'}}/>
        ):(
         <span className="club-user-avatar-initial">{(user.name||user.email||'U').charAt(0).toUpperCase()}</span>
        )}
       </button>
       {userMenuOpen?(
        <div ref={userMenuRef} className="club-user-menu" role="menu" aria-label="Menu tài khoản">
         <div className="club-user-menu-header">
          <div className="club-user-avatar-sm">
           {user.avatarUrl?(
            <Image unoptimized src={user.avatarUrl} alt="" width={36} height={36} referrerPolicy="no-referrer"/>
           ):(
            <span className="club-user-avatar-initial">{(user.name||user.email||'U').charAt(0).toUpperCase()}</span>
           )}
          </div>
          <div className="club-user-menu-info">
           <p className="club-user-menu-name">{user.name||'Học viên'}</p>
           <p className="club-user-menu-email">{user.email||''}</p>
          </div>
         </div>
         <div className="club-user-menu-actions">
          <Link href="/settings" className="club-user-menu-item" onClick={()=>setUserMenuOpen(false)}>
           <Settings size={16}/>
           <span>Cài đặt & đồng bộ</span>
          </Link>
          <button data-intent="ghost" type="button" className="club-user-menu-item danger" onClick={()=>{setUserMenuOpen(false);void handleSignOut()}}>
           <LogOut size={16}/>
           <span>Đăng xuất</span>
          </button>
         </div>
        </div>
       ):null}
      </>
     )}
    </div>
   </div>
  </header>:null}
  {!focused?<><nav className="club-dock" aria-label="Mobile navigation">{primary.slice(0,4).map(navLink)}<button data-intent="secondary" type="button" ref={more} className={`club-nav-link ${open?'selected':''}`} aria-label="Thêm" aria-expanded={open} aria-controls="club-more" onClick={()=>setOpen(v=>!v)}><span className="club-nav-icon"><MoreHorizontal size={22}/></span><span>Thêm</span></button></nav>{open?<div id="club-more" className="club-more" ref={menu} role="navigation" aria-label="Công cụ khác">{[primary[4],...secondary].map(navLink)}</div>:null}</>:null}
 </>;
}
