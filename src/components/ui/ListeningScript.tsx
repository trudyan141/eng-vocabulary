'use client';
import {useState} from 'react';
import {FileText} from 'lucide-react';
import IconAction from './IconAction';
import Popup from './Popup';

/** Mount only for finished answers; key by question to discard an open review on advance. */
export default function ListeningScript({script,onOpen}:{script:string;onOpen?:()=>void}){
 const [open,setOpen]=useState(false);
 if(!script.trim())return null;
 return <><IconAction label="Xem lời thoại" aria-haspopup="dialog" aria-expanded={open} onClick={()=>{onOpen?.();setOpen(true)}}><FileText size={21} aria-hidden="true"/></IconAction><Popup open={open} onClose={()=>setOpen(false)} title="Nội dung đoạn nghe"><p lang="en" className="listening-script">{script}</p></Popup></>;
}
