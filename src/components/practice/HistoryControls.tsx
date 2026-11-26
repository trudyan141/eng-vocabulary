'use client';
import type { ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import './history-controls.css';

export function HistoryFilters({query,onQuery,searchLabel,children,active=false,expanded=false,wide=false,panel=false,placeholder='Tên bài, chủ đề, cấp độ…',className=''}:{query:string;onQuery:(value:string)=>void;searchLabel:string;children?:ReactNode;active?:boolean;expanded?:boolean;wide?:boolean;panel?:boolean;placeholder?:string;className?:string}) {
  return <details className={`history-controls ${className}`} data-wide={wide} data-panel={panel} open={expanded||undefined}>
    <summary title="Tìm kiếm và lọc danh sách"><SlidersHorizontal size={17} aria-hidden="true"/><span>Tìm kiếm & bộ lọc</span>{active&&<i aria-label="Bộ lọc đang áp dụng"/>}<ChevronDown size={15} aria-hidden="true"/></summary>
    <div className="history-controls-fields"><label className="history-controls-search"><span><Search size={16} aria-hidden="true"/>{searchLabel}</span><input type="search" aria-label={searchLabel} placeholder={placeholder} value={query} onChange={e=>onQuery(e.target.value)}/></label>{children}</div>
  </details>;
}
export function HistoryPagination({current,pages,onPage,className=''}:{current:number;pages:number;onPage:(page:number)=>void;className?:string}) {
  if(pages<=1)return null;
  return <nav className={`history-pagination ${className}`} aria-label="Phân trang lịch sử"><button type="button" data-intent="ghost" aria-label="Trang trước" title="Trang trước" disabled={current===1} onClick={()=>onPage(current-1)}><ChevronLeft size={18}/></button><span>{current} / {pages}</span><button type="button" data-intent="ghost" aria-label="Trang sau" title="Trang sau" disabled={current===pages} onClick={()=>onPage(current+1)}><ChevronRight size={18}/></button></nav>;
}
