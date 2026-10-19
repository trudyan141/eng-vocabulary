'use client';
import {useEffect,useRef} from 'react';
import type {CaptureComparison} from '@/lib/shadowing/reference-capture';

function LocalAudio({audio,label}:{audio:Blob;label:string}){
 const ref=useRef<HTMLAudioElement>(null);
 useEffect(()=>{
  const player=ref.current!;const url=URL.createObjectURL(audio);player.src=url;
  const stop=(event:Event)=>{if((event as CustomEvent<{source?:HTMLAudioElement}>).detail?.source!==player)player.pause()};
  const hidden=()=>{if(document.hidden)player.pause()};
  window.addEventListener('learning-stop-audio',stop);document.addEventListener('visibilitychange',hidden);
  return()=>{window.removeEventListener('learning-stop-audio',stop);document.removeEventListener('visibilitychange',hidden);player.pause();player.removeAttribute('src');player.load();URL.revokeObjectURL(url)};
 },[audio]);
 return <div><h3>{label}</h3><audio ref={ref} controls preload="metadata" aria-label={label} onPlay={()=>window.dispatchEvent(new CustomEvent('learning-stop-audio',{detail:{source:ref.current}}))}/></div>;
}
/** Volatile comparison only: no persistence, upload, grading or automatic download. */
export default function ShadowMicComparison({value,withModel=true}:{value:CaptureComparison;withModel?:boolean}){
 return <section className="capture-review" aria-label="Đối chiếu cùng một lượt thu">
  <p>Micro đang dùng: <strong>{value.inputLabel}</strong></p>
  <p>{withModel?'Mic gốc là âm thanh trước bộ khử vọng của app; vẫn có thể gồm cả giọng bạn và tiếng loa. Nghe cùng đoạn ở hai bản để đối chiếu.':'Đây là mic gốc khi app không phát mẫu. So với lượt nói bám để biết tiếng rè có xuất hiện khi chỉ thu giọng bạn hay không.'}</p>
  <LocalAudio audio={value.microphone} label={withModel?'Mic gốc':'Mic riêng — không phát mẫu'}/>
  {withModel?<><LocalAudio audio={value.processed} label="Sau khử vọng"/><LocalAudio audio={value.reference} label="Tiếng mẫu đã phát"/></>:null}
  <p className="capture-limitation">{withModel?'Nếu mic gốc đã rè, hãy thử thu mic riêng để tách ảnh hưởng của loa. Nếu chỉ sau lọc bị rè, cần kiểm tra bộ lọc.':'Nếu mic riêng cũng rè, kiểm tra thiết bị đầu vào và mức thu trên máy. Nếu mic riêng rõ, vấn đề xuất hiện khi loa và giọng bạn cùng vào mic.'} Đóng cửa sổ sẽ bỏ các bản kiểm tra.</p>
 </section>;
}
