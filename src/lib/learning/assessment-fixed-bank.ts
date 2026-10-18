import { LEVELS } from './types';
import type { FixedTestForm, FixedManifest, FixedQuestion } from './assessment-fixed-types';
import { FIXED_CONTENT, MORE_FIXED_CONTENT, FINAL_FIXED_CONTENT, EXTRA_FIXED_CONTENT, FIXED_TITLES } from './assessment-fixed-content';
import { SPEAKING_SETS } from './assessment-speaking-content';
import audioManifest from './assessment-audio-manifest.json';
const audioMeta = audioManifest as Record<string,{scriptHash:string;audioHash:string;voice:string;rate:number}>;
function hash(text:string){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^(h>>>16))>>>0}
export const FIXED_FORMS:FixedTestForm[] = [FIXED_CONTENT,MORE_FIXED_CONTENT,FINAL_FIXED_CONTENT,EXTRA_FIXED_CONTENT].join('\n').split(/\n?(?=#\d\d\n)/).filter(s=>s.startsWith('#')).map(block=>{
 const [header,...rows]=block.split('\n').filter(Boolean),number=Number(header.slice(1));
 const id=`authored-fixed-1-form-${String(number).padStart(2,'0')}`;
 const passages=rows.map((row,index)=>{
  const [script,prompt1,choices1,prompt2,choices2]=row.split('|'),level=LEVELS[Math.floor(index/2)],passageId=`${id}:${level}:p${index%2+1}`;
  const meta=audioMeta[passageId];
  const questions=[{prompt:prompt1,choices:choices1},{prompt:prompt2,choices:choices2}].map(({prompt,choices},q):FixedQuestion=>{
   if(!choices)throw Error(`Malformed authored row ${passageId}`);
   const key=choices.split('~')[0],texts=choices.split('~'),qid=`${passageId}:q${q+1}`;
   const offset=hash(qid)%4,options=texts.map((_,i)=>({id:`${qid}:${String.fromCharCode(65+i)}`,text:texts[(i+offset)%4]}));
   return {id:qid,passageId,level,tag:index%2===0?(q===0?'gist':'detail'):(q===0?'connected':'context'),prompt,options,answerOptionId:options.find(o=>o.text===key)!.id};
  });
  return {id:passageId,level,script,audio:`/audio/assessment/fixed-1/${number}-${level}-${index%2+1}.mp3`,voice:meta?.voice||'en-US-EmmaNeural',rate:meta?.rate||1,scriptHash:meta?.scriptHash||'',audioHash:meta?.audioHash||'',questions};
 });
 const speaking=SPEAKING_SETS[number-1].map(([main,followup],i)=>({id:`${id}:S${i+1}`,level:LEVELS[i],main,followup,prepSeconds:[10,10,20,20,30,30][i],speakSeconds:[30,45,60,75,90,90][i]}));
 return {id,number,title:FIXED_TITLES[number-1],passages,speaking};
});
export function fixedForm(version:string){return FIXED_FORMS.find(f=>f.id===version)}
export function manifestFor(form:FixedTestForm):FixedManifest{return {formVersion:form.id,passageIds:form.passages.map(p=>p.id),questionIds:form.passages.flatMap(p=>p.questions.map(q=>q.id)),taskIds:form.speaking.map(t=>t.id),turnIds:form.speaking.flatMap(t=>[`${t.id}:main`,`${t.id}:followup`]),audioHashes:form.passages.map(p=>p.audioHash),rubricVersion:'fixed-speaking-1'}}
export function validateFixedBank(requireAudio=true,expectedForms=12){
 if(FIXED_FORMS.length!==expectedForms||new Set(FIXED_FORMS.map(f=>f.id)).size!==expectedForms)throw Error('Số bộ đề cố định chưa đầy đủ.');
 const scripts=new Set<string>();
 for(const form of FIXED_FORMS){
  if(form.passages.length!==12||form.speaking.length!==6)throw Error('Bộ đề thiếu câu hỏi hoặc nhiệm vụ Nói.');
  form.passages.forEach((p,i)=>{
   if(p.level!==LEVELS[Math.floor(i/2)]||p.questions.length!==2||scripts.has(p.script)||!p.script.trim())throw Error('Đoạn nghe trùng hoặc sai thứ tự.');scripts.add(p.script);
   if(requireAudio&&(!/^[a-f0-9]{64}$/.test(p.audioHash)||!/^[a-f0-9]{64}$/.test(p.scriptHash)))throw Error('Audio đề chưa được tạo đầy đủ.');
   for(const q of p.questions)if(q.passageId!==p.id||q.level!==p.level||q.options.length!==4||new Set(q.options.map(o=>o.text.toLowerCase())).size!==4||!q.options.some(o=>o.id===q.answerOptionId))throw Error('Câu hỏi không hợp lệ.');
  });
  form.speaking.forEach((t,i)=>{if(t.level!==LEVELS[i]||!t.main||!t.followup)throw Error('Nhiệm vụ Nói chưa hợp lệ.')});
 }
 return true;
}
