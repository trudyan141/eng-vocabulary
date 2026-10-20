import 'fake-indexeddb/auto';
import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {getRawDB,getDB,closeDB} from '../src/services/storage';
import {setScopeForInitialization} from '../src/lib/cloud/scope';
import {entityId,localOnly} from '../src/lib/cloud/types';
import {validateSyncEntity} from '../src/lib/cloud/validation';
import {adoptGuest} from '../src/lib/cloud/sync';
import {saveSpeakingAudio,loadSpeakingAudio,deleteSpeakingAudio} from '../src/services/speakingAudioStorage';
const user='user:11111111-1111-4111-8111-111111111111';
const audio=(s:string)=>new Blob([s],{type:'audio/wav'});
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app');setScopeForInitialization('guest')});
test('two takes retain distinct bytes across reload; repeated save of the same attempt is idempotent',async()=>{
 const first=await saveSpeakingAudio('session','first',audio('first synthetic take'),1200),second=await saveSpeakingAudio('session','second',audio('second synthetic take'),1200);
 assert.equal((await saveSpeakingAudio('session','first',audio('first synthetic take'),1200)).key,first.key);
 closeDB();assert.equal(await(await loadSpeakingAudio(first,'session','first'))?.text(),'first synthetic take');assert.equal(await(await loadSpeakingAudio(second,'session','second'))?.text(),'second synthetic take');assert.equal(await loadSpeakingAudio(first,'session','second'),null);
 await assert.rejects(saveSpeakingAudio('session','first',audio('different take'),1200));
});
test('raw recordings never enter outbox, sync allowlist or guest adoption',async()=>{
 const ref=await saveSpeakingAudio('session','first',audio('synthetic'),1200);assert(localOnly('speakingAudio',ref.key));assert.throws(()=>validateSyncEntity('speakingAudio',ref.key,{},false));
 assert.equal((await(await getRawDB()).getAll('cloudOutbox')).length,0);
 closeDB();setScopeForInitialization(user);await getDB();await adoptGuest();assert.equal((await(await getRawDB()).getAllFromIndex('cloudEntities','by-scope-kind',[user,'speakingAudio'])).length,0);
 assert.equal(await loadSpeakingAudio(ref,'session','first'),null);
});
test('account fencing and deletion tombstones prevent late audio resurrection',async()=>{
 const ref=await saveSpeakingAudio('session','first',audio('synthetic'),1200);setScopeForInitialization(user);await assert.rejects(loadSpeakingAudio(ref,'session','first','guest'));
 setScopeForInitialization('guest');const db=await getRawDB();await db.put('cloudEntities',{id:entityId('guest','local','speaking_deleted_session'),scope:'guest',kind:'local',key:'speaking_deleted_session',value:123,revision:0,localVersion:1,deleted:false,updatedAt:1});
 assert.equal(await loadSpeakingAudio(ref,'session','first'),null);await assert.rejects(saveSpeakingAudio('session','late',audio('late'),1200));await deleteSpeakingAudio('session');assert.equal((await db.getAllFromIndex('cloudEntities','by-scope-kind',['guest','speakingAudio'])).length,0);
});
test('failed quota preserves every pending take and does not replace existing recordings',async()=>{
 const big=new Blob([new Uint8Array(5*1024*1024)],{type:'audio/wav'});const refs=[];for(let i=0;i<5;i++)refs.push(await saveSpeakingAudio('s','attempt-'+i,big,1000));
 await assert.rejects(saveSpeakingAudio('s','overflow',audio('one more'),1000));assert.equal((await(await getRawDB()).getAllFromIndex('cloudEntities','by-scope-kind',['guest','speakingAudio'])).length,5);assert.equal((await loadSpeakingAudio(refs[0],'s','attempt-0'))?.size,big.size);
});
