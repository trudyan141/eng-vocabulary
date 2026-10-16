'use client';
import {useEffect,useId,useRef,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import {useDialogFocus} from '@/hooks/useDialogFocus';
import IconAction from './IconAction';
/** Shared interactive settings/tips surface. Native top layer never changes the page layout. */
export default function Popup({open,onClose,title,children}:{open:boolean;onClose:()=>void;title:string;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),label=useId();
 useDialogFocus(ref,onClose,open);
 useEffect(()=>{if(!open)return;const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close()}},[open]);
 if(!open||typeof document==='undefined')return null;
 return createPortal(<dialog ref={ref} className="app-popup" aria-labelledby={label} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}}>
  <header className="app-popup-header"><h2 id={label}>{title}</h2><IconAction label={`Đóng ${title.toLowerCase()}`} onClick={onClose}><X size={20}/></IconAction></header><div className="app-popup-body">{children}</div>
 </dialog>,document.body);
}
