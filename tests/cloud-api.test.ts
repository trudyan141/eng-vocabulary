import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeReturnTo} from '../src/lib/cloud/auth-server';
import {validateSyncEntity} from '../src/lib/cloud/validation';
import {POST} from '../src/app/api/cloud/sync/route';
import {DELETE} from '../src/app/api/cloud/account/route';
test('OAuth return path accepts local deep links and rejects external/backslash/control redirects',()=>{for(const v of ['https://evil.test','//evil.test','/\\evil.test','/\r\nLocation:evil'])assert.equal(safeReturnTo(v),'/settings');assert.equal(safeReturnTo('/reading/practice-reading?story=fixture'),'/reading/practice-reading?story=fixture')});
test('CSRF source mismatch blocks cloud mutations/deletion before any session or database call',async()=>{for(const handler of [POST,DELETE]){const response=await handler(new Request('http://localhost/api/cloud/sync',{method:handler===POST?'POST':'DELETE',headers:{origin:'https://elsewhere.test'},body:handler===POST?'{}':undefined}));assert.equal(response.status,403);assert.equal(response.headers.get('cache-control')?.includes('no-store'),true)}});
test('network entity validation rejects credentials, unsafe links, unknown/local-only keys and invalid intervals',()=>{for(const [kind,key,value] of [['settings','app-settings',{tts:{apiKey:'synthetic'}}],['practice','p',{id:'p',feature:'writing',title:'x',href:'//external.test',updatedAt:1}],['events','e',{id:'e',feature:'reading',resourceId:'x',type:'active',at:1,start:1,end:999999}],['local','reading_article',{content:'cache'}],['local','unknown_storage_key',{field:'x'}]] as const)assert.throws(()=>validateSyncEntity(kind,key,value,false));validateSyncEntity('practice','p',{id:'p',feature:'writing',title:'Synthetic',href:'/practice',updatedAt:1},false)});
test('sync accepts numeric Speaking/Dictation deletion markers produced by the local projection',()=>{
 for(const key of ['speaking_deleted_synthetic','dictation_deleted_synthetic']){
  assert.doesNotThrow(()=>validateSyncEntity('local',key,1792288800000,false));
  for(const value of [null,true,'1792288800000',0,-1,1.5,Infinity,{},[],{apiKey:'synthetic'}])assert.throws(()=>validateSyncEntity('local',key,value,false));
  assert.doesNotThrow(()=>validateSyncEntity('local',key,null,true));
 }
 for(const [kind,key] of [['settings','app-settings'],['local','story_synthetic'],['words','synthetic']])assert.throws(()=>validateSyncEntity(kind,key,1792288800000,false));
});
