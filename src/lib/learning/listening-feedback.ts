import {normalizeAnswer} from './grade';
export interface ListeningToken {text:string;correct:boolean}
/** Ordered exact-word matches: an insertion or omission must not hide later correct words. */
export function maskedListeningAnswer(answer:string,response:string,alternatives:string[]=[]):ListeningToken[]{
 const typed=normalizeAnswer(response).split(' ').filter(Boolean).slice(0,700);
 let best:ListeningToken[]=[],bestScore=-Infinity;
 for(const candidate of [answer,...alternatives]){
  const allTarget=normalizeAnswer(candidate).split(' ').filter(Boolean);
  const target=allTarget.slice(0,700);
  const table=Array.from({length:target.length+1},()=>new Uint16Array(typed.length+1));
  for(let i=target.length-1;i>=0;i--)for(let j=typed.length-1;j>=0;j--)table[i][j]=target[i]===typed[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
  const matched=new Set<number>();let i=0,j=0;
  while(i<target.length&&j<typed.length){if(target[i]===typed[j]){matched.add(i);i++;j++}else if(table[i+1][j]>table[i][j+1])i++;else j++}
  const score=matched.size*2-target.length-typed.length;
  if(score>bestScore){bestScore=score;best=[...target.map((word,index)=>({text:matched.has(index)?word:'****',correct:matched.has(index)})),...allTarget.slice(700).map(()=>({text:'****',correct:false}))]}
 }
 return best;
}
