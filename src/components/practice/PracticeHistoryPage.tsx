'use client';
import Link from 'next/link';
import {ArrowLeft,Plus,BookOpen,Headphones,Mic} from 'lucide-react';
import type {ReactNode} from 'react';
import './practice-workspace.css';
export default function PracticeHistoryPage({name,backHref,newHref,error,children}:{name:string;backHref:string;newHref:string;error?:string;children:ReactNode}){
 const Icon=name==='Speaking'?Mic:name==='Reading'?BookOpen:Headphones;
 return <div className="practice-history-archive"><header className="practice-archive-toolbar"><Link className="club-button secondary" href={backHref}><ArrowLeft size={18} aria-hidden="true"/>Quay lại {name}</Link><Link className="club-button" href={newHref}><Plus size={18} aria-hidden="true"/>Bài mới</Link></header><div className="practice-archive-heading"><span className="practice-archive-icon"><Icon size={26} aria-hidden="true"/></span><div><h1>Lịch sử {name}</h1><p className="practice-archive-description">Tiếp tục bài đang học hoặc tìm lại những bài đã hoàn thành.</p></div></div>{error&&<p role="alert" className="practice-notice">{error}</p>}{children}</div>;
}
