/** Bounded SSE decoder shared by provider and browser. Cancels the source when the consumer stops. */
export async function* readEventStream(response:Response):AsyncGenerator<unknown> {
  if(!response.body)throw new Error('Không nhận được luồng phản hồi.');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',size=0;
  const parse=(frame:string)=>{const data=frame.split('\n').filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');return !data||data==='[DONE]'?null:JSON.parse(data) as unknown};
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1000000)throw new Error('Luồng phản hồi quá lớn.');buffer=(buffer+decoder.decode(value,{stream:true})).replace(/\r\n/g,'\n');let index:number;while((index=buffer.indexOf('\n\n'))>=0){const frame=buffer.slice(0,index);buffer=buffer.slice(index+2);const event=parse(frame);if(event!==null)yield event}}
    buffer+=decoder.decode();if(buffer.trim()){const event=parse(buffer);if(event!==null)yield event}
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
}
/** Decode a progressively arriving JSON string, withholding an unfinished escape. */
export function partialReply(raw:string):string {
  const match=/"aiMessage"\s*:\s*"/.exec(raw);if(!match)return '';
  const start=match.index+match[0].length;let escaped=false,end=start;
  for(;end<raw.length;end++){const c=raw[end];if(!escaped&&c==='"')return JSON.parse(raw.slice(start-1,end+1)) as string;if(!escaped&&c==='\\')escaped=true;else escaped=false}
  for(let trim=0;trim<7&&end-trim>=start;trim++){try{return JSON.parse('"'+raw.slice(start,end-trim)+'"') as string}catch{}}
  return '';
}
