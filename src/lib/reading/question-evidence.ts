import type {ReadingMaterial,ReadingQuestion,ReadingSpan} from './types';

/** Models quote the passage; the server owns UTF-16 offsets in the saved canonical set. */
export function groundQuestionEvidence(value:unknown,material:ReadingMaterial):ReadingQuestion[]{
 if(!Array.isArray(value)||value.length<3||value.length>5)throw Error('Bộ câu hỏi không hợp lệ.');
 return value.map(question=>{
  if(!question||typeof question!=='object'||Array.isArray(question)||!Array.isArray(question.evidence)||!question.evidence.length||question.evidence.length>5)throw Error('Câu hỏi thiếu dẫn chứng.');
  const evidence:ReadingSpan[]=question.evidence.map((entry:unknown)=>{
   if(!entry||typeof entry!=='object'||Array.isArray(entry))throw Error('Dẫn chứng không hợp lệ.');
   const e=entry as Record<string,unknown>;
   if(typeof e.blockId!=='string'||typeof e.quote!=='string'||!e.quote.trim()||e.quote.length>1000)throw Error('Dẫn chứng không hợp lệ.');
   const block=material.blocks.find(b=>b.id===e.blockId&&b.kind!=='image');
   if(!block)throw Error('Dẫn chứng không thuộc đoạn đã chọn.');
   // Preserve already-exact legacy offsets, including an explicitly disambiguated repeated quote.
   if(Number.isInteger(e.start)&&Number.isInteger(e.end)&&Number(e.start)>=0&&Number(e.end)>Number(e.start)&&Number(e.end)<=block.text.length&&block.text.slice(Number(e.start),Number(e.end))===e.quote)return {blockId:block.id,start:Number(e.start),end:Number(e.end),quote:e.quote};
   const start=block.text.indexOf(e.quote);
   if(start<0||block.text.indexOf(e.quote,start+1)>=0)throw Error('Dẫn chứng không có hoặc chưa đủ rõ trong đoạn.');
   return {blockId:block.id,start,end:start+e.quote.length,quote:e.quote};
  });
  return {...question,evidence} as ReadingQuestion;
 });
}
