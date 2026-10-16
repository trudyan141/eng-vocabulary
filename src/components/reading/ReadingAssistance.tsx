'use client';
import Button from '@/components/ui/Button';
import {useEffect,useRef,useState} from 'react';
import {useSettings} from '@/hooks/useSettings';
import {fetchJSON} from '@/lib/http';
import {translateToVietnamese} from '@/services/translation';
import type {ReadingMaterial,ReadingSpan} from '@/lib/reading/types';
export default function ReadingAssistance({material,selection,onSelection,onHelp,onSave,readOnly,initialBlockId}:{material:ReadingMaterial;selection:ReadingSpan|null;onSelection:(span:ReadingSpan|null)=>void;onHelp:(kind:string,blockId?:string)=>Promise<void>;onSave:(span:ReadingSpan,meaning:string)=>Promise<void>;readOnly:boolean;initialBlockId?:string}){
 const {settings,loading:settingsLoading}=useSettings();const [blockId,setBlockId]=useState(initialBlockId||material.blocks.find(b=>b.kind!=='image')?.id||'');const [query,setQuery]=useState(''),[meaning,setMeaning]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const request=useRef<AbortController|null>(null),sequence=useRef(0);const cache=useRef(new Map<string,string>());
 const [lookupOpen,setLookupOpen]=useState(Boolean(selection));
 const block=material.blocks.find(b=>b.id===(selection?.blockId||blockId));
 useEffect(()=>{sequence.current++;request.current?.abort();setMeaning('');setMessage('');setBusy(false)},[selection,settings.geminiApiKey,settings.geminiSkillsModel]);
 useEffect(()=>()=>{sequence.current++;request.current?.abort()},[]);
 const run=async(kind:'translation'|'hint'|'structure'|'context-gloss')=>{
  if(!block||settingsLoading)return;request.current?.abort();const controller=new AbortController();request.current=controller;const epoch=++sequence.current;setBusy(true);setMessage('');
  const span=selection||{blockId:block.id,start:0,end:Math.min(block.text.length,300),quote:block.text.slice(0,300)};
  try{
   await onHelp(kind,block.id);if(controller.signal.aborted)return;
   const key=JSON.stringify([material.contentHash,block.id,span.start,span.end,kind,settings.geminiSkillsModel,settings.geminiApiKey]);
   // Only validated successes are cached; each panel owns its requests.
   const load=async()=>{
    if(kind==='translation'){if(block.text.length>5000)throw Error('Đoạn này dài hơn 5000 ký tự. Chọn một câu ngắn để tra nghĩa.');return translateToVietnamese(block.text,controller.signal,settings)}
    const {response,data}=await fetchJSON<{success:boolean;error?:string;assistance?:{contentHash:string;blockId:string;selection:ReadingSpan;textVi:string}}>('/api/reading/assist',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':settings.geminiApiKey||'','x-gemini-model':settings.geminiSkillsModel||''},body:JSON.stringify({schemaVersion:1,requestId:crypto.randomUUID(),contentHash:material.contentHash,blockId:block.id,blockText:block.text,selection:span,kind}),signal:controller.signal},25000);
    if(!response.ok||!data.success)throw Error(data.error||'Chưa nhận được trợ giúp.');const a=data.assistance;
    if(!a||a.contentHash!==material.contentHash||a.blockId!==block.id||a.selection.start!==span.start||a.selection.end!==span.end||a.selection.quote!==span.quote||typeof a.textVi!=='string'||!a.textVi.trim()||a.textVi.length>2000||a.textVi.trim()===span.quote.trim())throw Error('Giải thích không khớp phần đang chọn.');return a.textVi;
   };
   const value=cache.current.get(key)??await load();
   if(!controller.signal.aborted){cache.current.set(key,value);if(cache.current.size>30)cache.current.delete(cache.current.keys().next().value!)}
   if(epoch===sequence.current&&!controller.signal.aborted){setMessage(value);if(kind==='context-gloss')setMeaning(value)}
  }catch(error){if(epoch===sequence.current&&!controller.signal.aborted)setMessage(error instanceof Error?error.message:'Chưa nhận được trợ giúp. Hãy thử lại.')}finally{if(epoch===sequence.current)setBusy(false)}
 };
 return <section className="reading-assistance" aria-label="Trợ giúp đọc thầm"><p>Tra nghĩa khi cần, không cần bật nghe.</p>
  <label>Đoạn cần trợ giúp<select value={selection?.blockId||blockId} onChange={e=>{request.current?.abort();sequence.current++;setBlockId(e.target.value);onSelection(null);setMessage('');setBusy(false)}}>{material.blocks.filter(b=>b.kind!=='image').map((b,i)=><option key={b.id} value={b.id}>Đoạn {i+1}: {b.text.slice(0,65)}</option>)}</select></label>
  {block&&<p className="reading-source-preview">{block.text}</p>}
  <div className="reading-actions"><Button type="button" variant="primary" disabled={!block||busy||settingsLoading} onClick={()=>void run('translation')}>Dịch đoạn</Button><Button type="button" variant="ghost" disabled={!block||busy||settingsLoading} onClick={()=>void run('structure')}>Tách cấu trúc</Button><Button type="button" variant="ghost" disabled={!block||busy||settingsLoading} onClick={()=>void run('hint')}>Gợi ý đọc</Button></div>
  <Button type="button" variant="ghost" onClick={()=>setLookupOpen(v=>!v)}>{lookupOpen?'Ẩn phần tra từ/cụm':'Tra từ/cụm trong đoạn'}</Button>
  {lookupOpen&&<div className="reading-popup-fields"><label>Từ hoặc cụm muốn tra trong đoạn<input maxLength={300} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ví dụ: a little box of seeds"/></label>
   <Button type="button" variant="secondary" onClick={()=>{if(!block||!query.trim())return;const start=block.text.toLocaleLowerCase('en').indexOf(query.trim().toLocaleLowerCase('en'));if(start<0){setMessage('Không tìm thấy phần này trong đoạn đã chọn.');return}const quote=block.text.slice(start,start+query.trim().length);onSelection({blockId:block.id,start,end:start+quote.length,quote})}}>Chọn từ/cụm trong đoạn</Button>
   {selection&&<><blockquote aria-label="Phần đã chọn">{selection.quote}</blockquote><Button type="button" variant="secondary" disabled={busy||settingsLoading} onClick={()=>void run('context-gloss')}>Nghĩa theo ngữ cảnh</Button></>}
  </div>}
  {busy&&<p role="status">Đang tìm trợ giúp… <Button type="button" variant="ghost" onClick={()=>{sequence.current++;request.current?.abort();setBusy(false)}}>Hủy</Button></p>}{message&&<p role="status" className="reading-feedback">{message}</p>}
  {selection&&lookupOpen&&<><label>Nghĩa ngữ cảnh đã hiểu<textarea maxLength={2000} value={meaning} onChange={e=>setMeaning(e.target.value)} placeholder="Có thể tự nhập nghĩa khi AI chưa sẵn sàng."/></label><p>Từ đơn cần dữ liệu từ điển hợp lệ; bấm từ trong bài và mở Study để lưu kèm ngữ cảnh. Cụm nhiều từ lưu tại Reading.</p><Button type="button" variant="secondary" disabled={readOnly||busy||!meaning.trim()||!selection.quote.trim().includes(' ')} onClick={()=>{setBusy(true);void onSave(selection,meaning.trim()).then(()=>setMessage('Đã lưu cụm và câu gốc.')).catch(e=>setMessage(e instanceof Error?e.message:'Chưa lưu được.')).finally(()=>setBusy(false))}}>Lưu cụm và câu gốc</Button></>}

 </section>;
}
