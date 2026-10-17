import type {CloudEntity} from './types';

/** Count material/session identities, never activity events or supporting records. */
export function countLearningResources(rows:CloudEntity[]):number{
 const resources=new Set<string>();
 const active=rows.filter(r=>!r.deleted);
 const deleted=(key:string)=>active.some(r=>r.kind==='local'&&r.key===key);
 for(const row of active){
  const value=row.value as {id?:string;deletedAt?:number;url?:string}|null;
  if(!value||typeof value!=='object'||value.deletedAt!==undefined)continue;
  const id=typeof value.id==='string'?value.id:row.key;
  if(row.kind==='news')resources.add(`news:${value.url||id}`);
  else if(row.kind==='readingLearning')resources.add(`reading:${id}`);
  else if(row.kind==='practice'&&!row.key.startsWith('cloze:'))resources.add(`practice:${id}`);
  else if(row.kind==='skillExercises')resources.add(`skills:${id}`);
  else if(row.kind==='local'){
   if(/^(story_|reading_story_)/.test(row.key)){
    // Reading deletion tombstones live in the sidecar store.
    if(!rows.some(r=>r.kind==='readingLearning'&&r.key===id&&(r.deleted||Boolean((r.value as {deletedAt?:number})?.deletedAt))))resources.add(`reading:${id}`);
   }else if(/^roleplay_session(?:_|$)/.test(row.key)&&!deleted(`speaking_deleted_${id}`))resources.add(`speaking:${id}`);
   else if(row.key.startsWith('dictation_sessions_')&&!deleted(`dictation_deleted_${id}`))resources.add(`listening:${id}`);
  }
 }
 return resources.size;
}
