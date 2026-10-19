import {matchingWords,normalizeAnswer} from './grade';
import {LEVELS,type Exercise,type SpeechItem,type SpeechModel} from './types';
const englishWords=new Set('i a the to and we my it was is in with for when our of that so this are at but have be on as'.split(' '));
/** Token coverage alone cannot distinguish a task prompt from a model answer. */
export function validSpeechSample(sample:unknown,item:Pick<SpeechItem,'targetWords'|'forbiddenWords'> & {prompt?:string}):sample is string {
 if(typeof sample!=='string'||sample.length>6000)return false;
 const words=sample.trim().split(/\s+/),plain=sample.trim();
 if(words.length<16||words.length>240||/[\u1EA0-\u1EF9ăâđêôơưĂÂĐÊÔƠƯ]/u.test(plain)||/\*\*|^\s*[#*>]|^\s*[-•]\s/u.test(plain))return false;
 if(/^(?:please\s+)?(?:tell|share|describe|write|talk|speak|discuss|explain|use|remember|try|practi[cs]e)\b/i.test(plain)||/\b(?:your task|remember to use|use these words|target words|you (?:must|should|need to) (?:use|include))\b/i.test(plain))return false;
 if(item.prompt&&normalizeAnswer(plain)===normalizeAnswer(item.prompt))return false;
 if((plain.match(/[.!?](?:\s|$)/g)||[]).length<2||new Set(normalizeAnswer(plain).split(' ').filter(w=>englishWords.has(w))).size<4)return false;
 return matchingWords(plain,item.targetWords).length===item.targetWords.length&&matchingWords(plain,item.forbiddenWords).length===0;
}
export async function speechModelKey(exercise:Pick<Exercise,'type'|'difficulty'>,item:SpeechItem){
 const data=JSON.stringify(['speech-model-2',exercise.type,exercise.difficulty,item.id,item.prompt,item.targetWords,item.forbiddenWords]);
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data)))).map(n=>n.toString(16).padStart(2,'0')).join('');
}
export function validStoredSpeechModel(value:unknown):value is SpeechModel {
 if(!value||typeof value!=='object')return false;const m=value as SpeechModel;
 return m.version==='speech-model-2'&&typeof m.taskKey==='string'&&/^[a-f0-9]{64}$/.test(m.taskKey)&&LEVELS.includes(m.level)&&['ai','curated'].includes(m.source)&&typeof m.model==='string'&&m.model.length>0&&m.model.length<=150&&Number.isFinite(m.createdAt)&&m.createdAt>0&&validSpeechSample(m.sample,{targetWords:[],forbiddenWords:[]});
}
