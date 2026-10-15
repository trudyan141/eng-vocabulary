'use client';
import {useState,useRef,useEffect} from 'react';import {useSettings} from '@/hooks/useSettings';import {kawaiiSound} from './KawaiiSound';
export type MascotMood='idle'|'hover'|'love'|'listening'|'correct'|'retry'|'complete'|'reminder'|'thinking'|'speaking'|'celebrate';
const frames:Record<MascotMood,number>={idle:0,hover:1,love:2,listening:3,speaking:3,correct:4,retry:5,complete:6,celebrate:6,reminder:7,thinking:8};
export const PAMI_COPY:Record<MascotMood,string>={idle:'Mình ở đây, cùng bạn học từng chút một!',hover:'Hi bạn! Hôm nay mình khám phá điều gì nhỉ?',love:'High-five! Mình thích học cùng bạn lắm!',listening:'Tai nhỏ sẵn sàng! Mình nghe cả cụm nhé.',speaking:'Mình đang lắng nghe bạn.',correct:'Đúng rồi! Bạn bắt được cả cụm rồi đó!',retry:'Một chút nữa thôi. Mình nghe chậm và thử lại nhé!',complete:'Bạn đã hoàn thành! Nghỉ một chút cũng xứng đáng.',celebrate:'Bạn đã hoàn thành! Nghỉ một chút cũng xứng đáng.',reminder:'Muốn nghỉ một chút không? Bài học vẫn ở đây chờ bạn.',thinking:'Mình gợi ý một chút, rồi bạn tự thử nhé!'};
interface Props{mood?:MascotMood;message?:string;size?:'sm'|'md'|'lg'|'xl';showBubble?:boolean;onBubbleClick?:()=>void;className?:string;interactive?:boolean;preview?:boolean}
export default function ChibiMascot({mood='idle',message,size='md',showBubble=true,onBubbleClick,className='',interactive=true,preview=false}:Props){
 const {settings}=useSettings();const [reaction,setReaction]=useState<MascotMood|null>(null);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 if(settings.mascotEnabled===false&&!preview)return null;
 const current=reaction||mood,frame=frames[current],copy=message&&!reaction?message:PAMI_COPY[current];
 const react=(m:MascotMood)=>{if(timer.current)clearTimeout(timer.current);setReaction(m);timer.current=setTimeout(()=>setReaction(null),2400)};
 const style={backgroundPosition:`${(frame%3)*50}% ${Math.floor(frame/3)*50}%`};
 const art=<span aria-hidden="true" className={`pami-sprite ${current==='love'||current==='correct'||current==='complete'?'pami-cheer':''}`} style={style}/>;
 return <div className={`pami pami-${size} ${className}`} data-mood={current}>{showBubble?<p className="pami-message" role="status">{copy}</p>:null}{interactive?<button type="button" className="pami-touch" aria-label="Chơi cùng Pami" onPointerEnter={()=>{if(mood==='idle')react('hover')}} onFocus={()=>{if(mood==='idle')react('hover')}} onClick={()=>{react('love');kawaiiSound.playPop();onBubbleClick?.()}}>{art}</button>:art}</div>;
}
