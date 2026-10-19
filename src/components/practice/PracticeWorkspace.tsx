'use client';
import { useRef, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, History, Plus, X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import './practice-workspace.css';
const subscribe=(fn:()=>void)=>{const query=window.matchMedia('(max-width:1023px)');query.addEventListener('change',fn);return()=>query.removeEventListener('change',fn)};
export default function PracticeWorkspace({name,backHref,active,historyOpen,onHistoryOpen,onHistoryClose,onNew,history,children,showHistory=true}:{name:string;backHref:string;active:boolean;historyOpen:boolean;onHistoryOpen:()=>void;onHistoryClose:()=>void;onNew:()=>void;history:ReactNode;children:ReactNode;showHistory?:boolean}) {
  const narrow=useSyncExternalStore(subscribe,()=>window.matchMedia('(max-width:1023px)').matches,()=>false);
  const modal=historyOpen&&(narrow||active),ref=useRef<HTMLElement>(null);
  useDialogFocus(ref,onHistoryClose,modal);
  return <div className="study-shell practice-workspace" data-active={active} data-history-modal={modal}>
    {modal&&<button data-intent="ghost" className="practice-history-scrim" aria-label="Đóng bảng lịch sử" onClick={onHistoryClose}/>}
    <aside ref={ref} className="practice-history-sidebar" data-open={historyOpen} inert={(narrow||active)&&!historyOpen} role={modal?'dialog':undefined} aria-modal={modal||undefined} aria-label={`Lịch sử ${name}`}>
      <button type="button" data-intent="ghost" className="practice-history-close" aria-label="Close history" title="Đóng lịch sử" onClick={onHistoryClose}><X size={20}/></button>{history}
    </aside>
    <section className="practice-workspace-main lesson-page" inert={modal} aria-label={`${name} practice`}>
      <header className="practice-workspace-toolbar">
        {active?<button type="button" data-intent="ghost" className="practice-back" aria-label="Chọn bài luyện" title="Chọn bài luyện" onClick={onNew}><ArrowLeft size={23}/></button>:<Link className="practice-back" href={backHref} aria-label={`Back to ${name.toLowerCase()}`} title={`Quay lại ${name}`}><ArrowLeft size={23}/></Link>}
        {active&&<button type="button" data-intent="ghost" className="practice-new" onClick={onNew}><Plus size={18}/>Bài mới</button>}
        {showHistory&&<button type="button" data-intent="ghost" className="practice-history-toggle" aria-label={`Lịch sử ${name}`} title={`Lịch sử ${name}`} aria-expanded={historyOpen} onClick={onHistoryOpen}><History size={21}/><span>Lịch sử</span></button>}
      </header>
      {children}
    </section>
  </div>;
}
