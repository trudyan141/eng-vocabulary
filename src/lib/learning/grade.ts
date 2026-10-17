import {closestDictationGrade} from '@/lib/dictation/grading';
import type {Item,Answer} from './types';
export const normalizeAnswer=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\s']/gu,' ').replace(/[’']/g,'').replace(/\s+/g,' ').trim();
export function matchingWords(response:string,words:string[]){const tokens=normalizeAnswer(response).split(' ');return words.filter(w=>{const target=normalizeAnswer(w).split(' ');return tokens.some((_,i)=>target.every((p,n)=>[p,p+'s',p+'es',p.endsWith('e')?p+'d':p+'ed',p.endsWith('e')?p.slice(0,-1)+'ing':p+'ing'].includes(tokens[i+n]||'')))})}
export function gradeLocal(item:Item,response:string,choice:number|null,assisted=false,activeMs=0,listening=false):Answer {
 if(item.kind==='choice'?(choice===null||!Number.isInteger(choice)||choice<0||choice>=item.options.length):!normalizeAnswer(response))throw new Error('Mình thử trả lời trước khi kiểm tra nhé.');
 const base={itemId:item.id,text:response.trim(),choice,assisted,activeMs};
 if(item.kind==='text'){const correct=listening?closestDictationGrade(response,item.answer,item.alternatives).correct:[item.answer,...item.alternatives].some(a=>normalizeAnswer(a)===normalizeAnswer(response));return {...base,status:correct?'correct':'incorrect',score:correct?100:0,explanation:item.explanation,evaluationSource:'local',rubricVersion:'objective-1'}}
 if(item.kind==='choice'){const correct=choice===item.correctIndex;return {...base,text:item.options[choice!],status:correct?'correct':'incorrect',score:correct?100:0,explanation:item.explanation,evaluationSource:'local',rubricVersion:'objective-1'}}
 const violated=matchingWords(response,item.forbiddenWords),used=matchingWords(response,item.targetWords);
 return {...base,status:'submitted',score:null,explanation:violated.length?`Bạn đã dùng từ cần tránh: ${violated.join(', ')}. Thử diễn đạt cách khác nhé.`:item.targetWords.length?`Tìm thấy ${used.length}/${item.targetWords.length} từ theo token. Chưa đánh giá độ tự nhiên trong ngữ cảnh.`:'Đã nhận bài luyện. Chưa đánh giá ngôn ngữ/phát âm; bạn có thể nghe lại và tự so sánh.',evaluationSource:'unscored',rubricVersion:'evidence-1'};
}
