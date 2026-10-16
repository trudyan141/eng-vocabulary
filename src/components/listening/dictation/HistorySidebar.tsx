import { Headphones } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { DictationHistoryItem } from '@/types/dictation';
import PracticeHistory from '@/components/practice/PracticeHistory';
interface Props {history:DictationHistoryItem[];currentSessionId:string|null;onLoadSession:(item:DictationHistoryItem)=>void;onDeleteSession:(event:MouseEvent<HTMLButtonElement>,id:string)=>void;onToggleComplete:(event:MouseEvent<HTMLButtonElement>,item:DictationHistoryItem)=>void}
export default function HistorySidebar({history,currentSessionId,onLoadSession,onDeleteSession,onToggleComplete}:Props) {
  return <PracticeHistory name="Dictation" activeId={currentSessionId} rows={history.map(item=>({id:item.id,title:item.title,kind:'dictation',kindLabel:'Dictation',icon:<Headphones size={14}/>,level:item.level,duration:item.duration,progress:item.progress,complete:item.progress===100,meta:`${item.completedSegments}/${item.totalSegments} đoạn`}))} levels={[...new Set(history.map(item=>item.level))].sort()} onOpen={id=>{const item=history.find(h=>h.id===id);if(item)onLoadSession(item)}} onDelete={onDeleteSession} onToggle={(e,id)=>{const item=history.find(h=>h.id===id);if(item)onToggleComplete(e,item)}}/>;
}
