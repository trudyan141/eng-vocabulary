import type { GeneratedStory } from '@/types/reading';
import type { ReadingBlock, ReadingMaterial, ReadingSpan } from './types';
export const canonicalText=(value:string)=>value.normalize('NFC').replace(/\r\n?/g,'\n');
export const normalizedTerm=(value:string)=>canonicalText(value).trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
export function plainReadingText(value:string){return canonicalText(value).replace(/^#{1,6}\s*/,'').replace(/\*\*|__|`/g,'').replace(/(?<!\*)\*(?!\*)/g,'').trim()}
export async function sha256(value:string){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')}
export async function canonicalMaterial(format:ReadingMaterial['format'],title:string,input:Omit<ReadingBlock,'id'>[]):Promise<ReadingMaterial>{
 const blocks=input.map(b=>({...b,text:canonicalText(b.text),...(b.speaker?{speaker:canonicalText(b.speaker)}:{})}));
 const payload={format,title:canonicalText(title),blocks:blocks.map(b=>({kind:b.kind,text:b.text,...(b.speaker?{speaker:b.speaker}:{})}))};
 const contentHash=await sha256(JSON.stringify(payload));
 return {...payload,contentHash,blocks:blocks.map((b,i)=>({...b,id:`${contentHash.slice(0,24)}:${i}:${b.kind}`}))};
}
export function storyBlocks(story:Pick<GeneratedStory,'content'|'mode'|'conversationLines'>):Omit<ReadingBlock,'id'>[]{
 if(story.mode==='conversation')return (story.conversationLines||[]).map(line=>({kind:'line',text:canonicalText(line.text),speaker:line.speaker}));
 return canonicalText(story.content).split('\n\n').filter(p=>p.trim()).map(p=>{
  const image=p.match(/^\[\[IMAGE:([\s\S]*?)\]\]$/);
  if(image)return {kind:'image' as const,text:'',imageUrl:image[1]};
  return {kind:(/^#{1,6}\s/.test(p)||p.startsWith('*')&&p.endsWith('*')&&!p.startsWith('**'))?'heading' as const:'paragraph' as const,text:plainReadingText(p)};
 });
}
export const materialForStory=(story:GeneratedStory)=>canonicalMaterial(story.mode||'story',story.title,storyBlocks(story));
export function assertSpan(span:ReadingSpan,material:ReadingMaterial){
 const block=material.blocks.find(b=>b.id===span.blockId);
 if(!block||block.kind==='image'||!Number.isInteger(span.start)||!Number.isInteger(span.end)||span.start<0||span.end<=span.start||span.end>block.text.length||block.text.slice(span.start,span.end)!==span.quote)throw Error('Dẫn chứng không khớp nội dung bài.');
}
export const countReadingWords=(material:ReadingMaterial)=>material.blocks.filter(b=>b.kind==='paragraph'||b.kind==='line').reduce((n,b)=>n+(b.text.match(/\S+/g)?.length||0),0);
/** Display only the source sentence around a selection; saved canonical offsets remain unchanged. */
export function readingExcerpt(text:string,start:number,end:number){
 let from=0,to=text.length;
 if(typeof Intl.Segmenter==='function'){
  const segments=[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(text)];
  const first=segments.find(s=>start>=s.index&&start<s.index+s.segment.length),last=segments.find(s=>end>s.index&&end<=s.index+s.segment.length);
  if(first&&last){from=first.index;to=last.index+last.segment.length}
 }
 return {before:text.slice(from,start).trimStart(),word:text.slice(start,end),after:text.slice(end,to).trimEnd()};
}
