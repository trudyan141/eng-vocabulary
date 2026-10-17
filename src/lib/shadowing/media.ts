export interface Subtitle {id:string;text:string;start:number;end:number}
function seconds(s:string){const parts=s.replace(',','.').split(':').map(Number);return parts.length===3?parts[0]*3600+parts[1]*60+parts[2]:parts.length===2?parts[0]*60+parts[1]:NaN;}
export function parseSubtitles(raw:string,duration?:number):Subtitle[]{
 if(raw.length>100_000)throw new Error('Phụ đề quá lớn; hãy chọn một đoạn ngắn.');
 const rows:Subtitle[]=[];let lastEnd=0;
 for(const block of raw.replace(/\r/g,'').split(/\n\s*\n/)){
  const lines=block.trim().split('\n'),i=lines.findIndex(l=>l.includes('-->'));if(i<0)continue;
  const [left,right]=lines[i].split('-->'),start=seconds(left.trim()),end=seconds(right.trim().split(/\s+/)[0]);
  const text=lines.slice(i+1).join(' ').replace(/<[^>]*>/g,'').trim();
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<lastEnd||end<=start||end-start>120||duration!==undefined&&end>duration||!text||text.length>2000)throw new Error('Phụ đề có thời gian sai, chồng lấn hoặc câu quá dài. Hãy sửa trước khi nhập.');
  rows.push({id:`media-${rows.length}`,text,start,end});lastEnd=end;
 }
 if(!rows.length||rows.length>20)throw new Error('Chọn phụ đề của đoạn ngắn từ 1 đến 20 câu.');return rows;
}
export async function mediaFingerprint(file:Blob){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join('');}
