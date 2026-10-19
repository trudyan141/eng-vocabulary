import type {Checkpoint,Attempt} from '@/lib/learning/types';
type Snapshot=Pick<Checkpoint|Attempt,'id'|'exerciseId'|'contentKey'|'answers'>&{attemptId?:string};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
function snapshot(v:unknown):Snapshot|null{return object(v)&&typeof v.id==='string'&&typeof v.exerciseId==='string'&&typeof v.contentKey==='string'&&Array.isArray(v.answers)?v as unknown as Snapshot:null}
const takes=(v:Snapshot)=>v.answers.flatMap(a=>(a.shadowing?.takes||[]).map(t=>({itemId:a.itemId,take:t})));
const identity=(v:Snapshot)=>JSON.stringify([v.id,v.exerciseId,v.contentKey,v.attemptId]);
/** Remote snapshots never carry the local-only Blob. Match stable answer/take identities, never array positions. */
export function retainShadowRecordings(local:unknown,remote:unknown):unknown{
 const a=snapshot(local),b=snapshot(remote);if(!a||!b||identity(a)!==identity(b))return remote;
 const blobs=new Map(takes(a).filter(({take})=>take.recording instanceof Blob).map(({itemId,take})=>[JSON.stringify([itemId,take.id]),take.recording!]));if(!blobs.size)return remote;
 return {...b,answers:b.answers.map(answer=>({...answer,...(answer.shadowing?{shadowing:{...answer.shadowing,takes:answer.shadowing.takes.map(take=>{const recording=blobs.get(JSON.stringify([answer.itemId,take.id]));return recording?{...take,recording}:take})}}:{})}))};
}
/** Removed recordings need an explicit conflict decision, with the original kept locally for recovery. */
export function losesShadowRecordings(local:unknown,remote:unknown):boolean{
 const a=snapshot(local);if(!a)return false;const recorded=takes(a).filter(({take})=>take.recording instanceof Blob);if(!recorded.length)return false;
 const b=snapshot(remote);if(!b||identity(a)!==identity(b))return true;
 const ids=new Set(takes(b).map(({itemId,take})=>JSON.stringify([itemId,take.id])));return recorded.some(({itemId,take})=>!ids.has(JSON.stringify([itemId,take.id])));
}
