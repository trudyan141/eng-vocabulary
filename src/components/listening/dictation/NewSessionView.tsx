import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

interface NewSessionViewProps { onLoadVideo:(url:string)=>Promise<void>;isLoading:boolean;error:string|null;hasApiKey:boolean }
export default function NewSessionView({onLoadVideo,isLoading,error,hasApiKey}:NewSessionViewProps) {
  const [url,setUrl]=useState('');
  const submit=(e:FormEvent)=>{e.preventDefault();if(!isLoading&&url.trim())void onLoadVideo(url)};
  return <div className="practice-setup">
    <h1>Daily Dictation</h1><p className="practice-setup-description">Nghe từng đoạn, viết lại điều bạn nghe và luyện theo nhịp của mình.</p>
    <form className="practice-link-form" onSubmit={submit}>
      <label htmlFor="dictation-url">Video YouTube có phụ đề</label>
      <input id="dictation-url" type="url" aria-label="YouTube video URL" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" required/>
      <button type="submit" data-intent="primary" disabled={isLoading||!url.trim()}>{isLoading&&<Loader2 size={18} className="animate-spin"/>}Load</button>
    </form>
    {error&&<div role="alert" className="practice-notice">{error}</div>}
    {isLoading&&<p role="status" className="practice-notice">Đang tải phụ đề…</p>}
    <div className="practice-examples"><h2>Chọn thử một video</h2><div className="practice-examples-list">{[
      {title:'Master the Art of Wild Whistling',url:'https://www.youtube.com/watch?v=1543c87HRjo'},
      {title:'The Art of Balancing Stones',url:'https://www.youtube.com/watch?v=UqU19dR0bFE'},
    ].map(example=><button type="button" data-intent="ghost" key={example.url} disabled={isLoading} onClick={()=>setUrl(example.url)}>{example.title}</button>)}</div></div>
    {!hasApiKey&&<p className="practice-notice">Không lấy được phụ đề tự động? Bạn có thể thêm Supadata key trong <Link href="/settings#supadata-settings">Cài đặt</Link>. Video đã lưu vẫn mở được từ lịch sử.</p>}
  </div>;
}
