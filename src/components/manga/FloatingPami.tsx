'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {MoreHorizontal,X,RotateCcw,Volume2,VolumeX} from 'lucide-react';
import {useSettings} from '@/hooks/useSettings';
import ChibiMascot,{PAMI_COPY,type MascotMood} from './ChibiMascot';
import {kawaiiSound} from './KawaiiSound';
import './floating-pami.css';
import {toast} from 'sonner';
const KEY='coach-pami-position-v1';
type Point={x:number;y:number};
const tapReactions: {mood:MascotMood;message:string;sound:'meow'|'purr'|'chirp'}[]=[
 {mood:'hover',message:'Meo! Chào bạn, mình là Pami. Hôm nay mình học cùng nhau nhé!',sound:'meow'},
 {mood:'love',message:'Đập tay nào! Mỗi lần bạn thử là một bước tiến. Mình luôn cổ vũ bạn!',sound:'chirp'},
 {mood:'thinking',message:'Để mình nghĩ cùng bạn nhé. Chia câu dài thành từng cụm nhỏ sẽ dễ hơn đó!',sound:'purr'},
 {mood:'listening',message:'Tai nhỏ đã sẵn sàng! Nghe lại từng cụm, mình không cần vội đâu.',sound:'meow'},
 {mood:'complete',message:'Một tràng pháo tay cho sự cố gắng của bạn! Mình cùng tiến thêm một chút nhé.',sound:'chirp'},
 {mood:'reminder',message:'Duỗi vai, uống một ngụm nước nhé. Khi bạn sẵn sàng, Pami vẫn ở đây!',sound:'purr'},
];
const moods: MascotMood[]=['hover','love','thinking'];
export function PamiSignal({mood,message}:{mood:MascotMood;message?:string}){
 useEffect(()=>{window.dispatchEvent(new CustomEvent('pami-mood',{detail:{mood,message}}))},[mood,message]);return null;
}
export default function FloatingPami(){
 const {settings,loading,updateSettings}=useSettings(),path=usePathname();
 const [position,setPosition]=useState<Point|null>(null),[mood,setMood]=useState<MascotMood>('idle'),[bubble,setBubble]=useState(''),[menu,setMenu]=useState(false),[dragging,setDragging]=useState(false);
 const wrapper=useRef<HTMLDivElement>(null),point=useRef<Point>({x:0,y:0}),drag=useRef<{id:number;x:number;y:number;origin:Point;moved:boolean}|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const suppressClick=useRef(false),tapIndex=useRef(0);
 const [soundError,setSoundError]=useState('');
 const enabled=!loading&&settings.mascotEnabled!==false;
 const bounds=useCallback(()=>{const view=window.visualViewport;return {width:view?.width||innerWidth,height:view?.height||innerHeight,left:view?.offsetLeft||0,top:view?.offsetTop||0}},[]);
 const place=useCallback((value?:Point,save=false)=>{
   const b=bounds(),w=104,h=156,bottom=innerWidth<768?100:24;
   const sidebar=document.querySelector('.club-sidebar')?.getBoundingClientRect();
   const safeLeft=sidebar&&sidebar.width>0?Math.max(b.left+8,sidebar.right+8):b.left+8;
   const p={x:Math.max(safeLeft,Math.min(value?.x??b.width-w-24,b.left+b.width-w-8)),y:Math.max(b.top+72,Math.min(value?.y??b.height-h-bottom,b.top+b.height-h-bottom))};
   const controls=[...document.querySelectorAll<HTMLElement>('main button,main input,main textarea,main select,main a,main audio')].filter(el=>el.getClientRects().length).map(el=>el.getBoundingClientRect());
   for(const heading of document.querySelectorAll('main h1, .lesson-page > p.text-accent')){const range=document.createRange();range.selectNodeContents(heading);controls.push(range.getBoundingClientRect())}
   const overlaps=(q:Point)=>controls.some(r=>r.right>q.x&&r.left<q.x+w&&r.bottom>q.y&&r.top<q.y+h);
   if(overlaps(p)){
     const candidates=[{x:b.left+b.width-w-8,y:b.top+80},{x:safeLeft,y:b.top+80},{x:safeLeft,y:b.top+b.height-h-bottom}];
     const safe=candidates.find(q=>!overlaps(q));if(safe)Object.assign(p,safe);
   }
   point.current=p;setPosition(p);
   if(save)try{localStorage.setItem(KEY,JSON.stringify({x:(p.x-b.left)/b.width,y:(p.y-b.top)/b.height}))}catch{}
 },[bounds]);
 const react=useCallback((next:MascotMood,text?:string,duration=8000)=>{
   if(timer.current)clearTimeout(timer.current);setMood(next);setBubble(text||PAMI_COPY[next]);
   timer.current=setTimeout(()=>{setBubble('');setMood('idle')},duration);
 },[]);
 useEffect(()=>{
   if(!enabled)return;let stored:Point|undefined;
   try{const value=JSON.parse(localStorage.getItem(KEY)||'null'),b=bounds();if(Number.isFinite(value?.x)&&Number.isFinite(value?.y))stored={x:b.left+value.x*b.width,y:b.top+value.y*b.height}}catch{}
   place(stored);
   const resize=()=>place(point.current),hidden=()=>{if(document.hidden){if(timer.current)clearTimeout(timer.current);setBubble('');setMood('idle')}};
   window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);window.visualViewport?.addEventListener('scroll',resize);document.addEventListener('visibilitychange',hidden);
   return()=>{window.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('scroll',resize);document.removeEventListener('visibilitychange',hidden);if(timer.current)clearTimeout(timer.current)};
 },[enabled,bounds,place]);
 useEffect(()=>{setBubble('');setMood('idle');setMenu(false);if(timer.current)clearTimeout(timer.current)},[path]);
 useEffect(()=>{
   if(!enabled)return;
   const signal=(event:Event)=>{const value=(event as CustomEvent<{mood:MascotMood;message?:string}>).detail;if(value&&value.mood in PAMI_COPY){if(value.mood==='idle'){setBubble('');setMood('idle');place(point.current)}else react(value.mood,value.message)}};
   window.addEventListener('pami-mood',signal);
   let index=0;
   const occasional=setInterval(()=>{
     if(document.hidden||settings.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.audioBusy==='true'||drag.current||document.querySelector('[role="dialog"],.lesson-page')||document.activeElement?.matches('input,textarea,select'))return;
     const texts=['Một chút luyện tập cũng là một bước tiến rồi!','Mình ở đây. Cứ học theo nhịp của bạn nhé.','Bạn có thể kéo mình sang góc khác nếu cần thêm chỗ.'];
     react(moods[index%3],texts[index++%3],5000);
   },40000);
   return()=>{clearInterval(occasional);window.removeEventListener('pami-mood',signal)};
 },[enabled,settings.reducedMotion,react,place]);
 // Move off a focused answer/control, and keep the mascot out of the mobile keyboard.
 useEffect(()=>{
   if(!enabled)return;
   const focus=(event:FocusEvent)=>{
     const target=event.target;if(!(target instanceof HTMLElement)||wrapper.current?.contains(target))return;
     const a=target.getBoundingClientRect(),p=point.current;
     if(a.right>p.x&&a.left<p.x+104&&a.bottom>p.y&&a.top<p.y+156)place({x:8,y:80});
   };
   document.addEventListener('focusin',focus);return()=>document.removeEventListener('focusin',focus);
 },[enabled,place]);
 const tap=()=>{const next=tapReactions[tapIndex.current++%tapReactions.length];react(next.mood,next.message);void kawaiiSound.play(next.sound)};
 const toggleSound=async()=>{setSoundError('');try{const value=!settings.soundEffects;await updateSettings({soundEffects:value});kawaiiSound.setEnabled(value);if(value)void kawaiiSound.play('meow')}catch{setSoundError('Chưa đổi được âm thanh. Bạn thử lại nhé.')}};
 if(!enabled)return null;
 return <div ref={wrapper} className={`floating-pami ${dragging?'dragging':''}`} style={{transform:`translate3d(${position?.x||0}px,${position?.y||0}px,0)`,visibility:position?'visible':'hidden'}} data-mood={mood} onKeyDown={event=>{if(event.key==='Escape'){setMenu(false);setBubble('');kawaiiSound.stop()}}}>
   {bubble?<p role="status" className={`floating-pami-message ${position&&position.x<(bounds().width>=768?450:180)?'align-left':''} ${position&&position.y<250?'below':''}`}>{bubble}<span className="pami-sound-status">{settings.soundEffects?'Âm thanh đang bật':'Âm thanh đang tắt · bật trong Tuỳ chọn Pami'}</span></p>:null}
   <button type="button" className="floating-pami-drag" aria-label="Di chuyển Pami" aria-describedby="pami-drag-help" onPointerDown={event=>{
     if(event.button!==0)return;event.currentTarget.setPointerCapture(event.pointerId);drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,origin:point.current,moved:false};setDragging(true);setMenu(false);
   }} onPointerMove={event=>{
     const start=drag.current;if(!start||event.pointerId!==start.id)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;
     if(Math.abs(dx)+Math.abs(dy)>5)start.moved=true;
     if(start.moved)place({x:start.origin.x+dx,y:start.origin.y+dy});
   }} onPointerUp={event=>{
     const start=drag.current;if(!start||event.pointerId!==start.id)return;suppressClick.current=start.moved;drag.current=null;setDragging(false);if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
     if(start.moved)place(point.current,true);
   }} onPointerCancel={()=>{drag.current=null;setDragging(false)}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return}if(!dragging)tap()}} onKeyDown={event=>{
     const delta:Record<string,Point>={ArrowLeft:{x:-16,y:0},ArrowRight:{x:16,y:0},ArrowUp:{x:0,y:-16},ArrowDown:{x:0,y:16}};
     if(event.key==='Home'){event.preventDefault();place(undefined,true)}else if(delta[event.key]){event.preventDefault();const d=delta[event.key];place({x:point.current.x+d.x,y:point.current.y+d.y},true)}else if(event.key==='Escape'){setBubble('');setMenu(false)}
   }}><ChibiMascot mood={mood} size="md" interactive={false} showBubble={false}/></button>
   <span id="pami-drag-help" className="sr-only">Kéo để di chuyển. Dùng phím mũi tên khi có focus; Home để về góc mặc định. Enter để động viên.</span>
   <button type="button" className="floating-pami-options" aria-label="Tuỳ chọn Pami" aria-expanded={menu} onClick={()=>setMenu(v=>!v)}><MoreHorizontal size={18}/></button>
   {menu?<div className="floating-pami-menu"><button type="button" onClick={()=>void toggleSound()} aria-pressed={settings.soundEffects===true}>{settings.soundEffects?<Volume2 size={16}/>:<VolumeX size={16}/ >}{settings.soundEffects?'Tắt tiếng Pami':'Bật tiếng Pami'}</button>{soundError?<p role="alert">{soundError}</p>:null}<button type="button" onClick={()=>{place(undefined,true);setMenu(false)}}><RotateCcw size={16}/>Về góc mặc định</button><button type="button" onClick={()=>void updateSettings({mascotEnabled:false}).catch(()=>toast.error('Chưa ẩn được Pami. Hãy thử lại.'))}><X size={16}/>Ẩn Pami</button></div>:null}
 </div>;
}
