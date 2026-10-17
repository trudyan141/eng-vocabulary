'use client';
import {useEffect,useState} from 'react';
import Popup from '@/components/ui/Popup';
import Button from '@/components/ui/Button';
import {loadDeviceVoices} from '@/services/tts/browser';
import {watchDeviceVoices} from '@/lib/browser-voice-events';

export default function DeviceVoiceDiagnostics(){
 const [open,setOpen]=useState(false);
 return <><Button variant="ghost" size="sm" onClick={()=>setOpen(true)}>Kiểm tra giọng thiết bị</Button>{open&&<VoiceReport onClose={()=>setOpen(false)}/>}</>;
}
function VoiceReport({onClose}:{onClose:()=>void}){
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 const supported=typeof window!=='undefined'&&Boolean(window.speechSynthesis);
 useEffect(()=>{
  if(!supported)return;
  return watchDeviceVoices(window.speechSynthesis,document,()=>setRevision(n=>n+1));
 },[supported]);
 useEffect(()=>{
  if(!supported)return;
  const controller=new AbortController();
  void Promise.resolve().then(()=>loadDeviceVoices(window.speechSynthesis,controller.signal)).then(list=>{
   if(!controller.signal.aborted){setVoices(list);setError('');setLoading(false)}
  }).catch(()=>{if(!controller.signal.aborted){setError('Chưa lấy được danh sách giọng. Hãy thử lại.');setLoading(false)}});
  return()=>controller.abort();
 },[supported,revision]);
 const ava=voices.filter(v=>/\bava\b/i.test(v.name));
 return <Popup open onClose={onClose} title="Giọng trình duyệt cung cấp">
  <p>Danh sách gốc trên trình duyệt này, gồm mọi ngôn ngữ. Kiểm tra tại chỗ, không gửi danh sách lên máy chủ.</p>
  <p role="status">{!supported?'Trình duyệt này chưa hỗ trợ đọc bằng giọng thiết bị.':loading?'Đang kiểm tra giọng thiết bị…':error||`${voices.length} giọng · ${ava.length?'Có Ava trong danh sách':'Chưa thấy Ava trong danh sách'}`}</p>
  {!loading&&!error&&supported&&<p>{ava.length?'Ava đã được trình duyệt cung cấp. Nếu là giọng tiếng Anh, bạn có thể chọn trong mục Giọng đọc.':'Giọng đã cài cho VoiceOver có thể chưa được cung cấp cho website. Website không thể tự thêm hoặc tải giọng Premium của iPhone.'}</p>}
  <Button variant="secondary" disabled={!supported||loading} onClick={()=>{setLoading(true);setRevision(n=>n+1)}}>Kiểm tra lại</Button>
  {!loading&&!error&&supported&&(voices.length?<ul className="space-y-4 mt-4">{voices.map((voice,index)=><li className="break-all" key={`${voice.voiceURI}:${index}`}><strong>{voice.name}</strong> · {voice.lang}<br/>{voice.localService?'Trên thiết bị':'Qua mạng'} · {voice.default?'Mặc định · ':''}{voice.voiceURI}</li>)}</ul>:<p>Trình duyệt chưa trả về giọng nào. Thử kiểm tra lại sau khi mở lại ứng dụng.</p>)}
 </Popup>;
}
