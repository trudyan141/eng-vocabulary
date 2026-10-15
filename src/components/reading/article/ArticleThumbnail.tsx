'use client';
import Image from 'next/image';
import {useState} from 'react';
const fallback='/brand/news-placeholder.svg';
export default function ArticleThumbnail({src,source}:{src?:string;source:string}) {
 const [failedSrc,setFailedSrc]=useState<string>();
 const available=!!src&&failedSrc!==src;
 return <div className="relative shrink-0 size-24 md:size-32 bg-panel rounded-xl overflow-hidden grid place-items-center">
  <Image src={available?src:fallback} alt={available?'':`Ảnh minh hoạ mặc định cho tin từ ${source}`} fill sizes="(min-width:768px) 128px,96px" unoptimized referrerPolicy="no-referrer" className="object-cover" onError={available?()=>setFailedSrc(src):undefined}/>
 </div>;
}
