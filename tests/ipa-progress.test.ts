import 'fake-indexeddb/auto';
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { deleteDB } from 'idb';
import { closeDB, getDB, getRawDB } from '../src/services/storage';
import { setScopeForInitialization, freezeScope } from '../src/lib/cloud/scope';
import { entityId } from '../src/lib/cloud/types';
import { learningStorage, flushLearningStorage } from '../src/lib/cloud/storage';
import { validateSyncEntity } from '../src/lib/cloud/validation';
import { saveIpaAttempt, loadIpaScores, ipaScoreTone, IPA_SCORES_KEY } from '../src/lib/ipa-progress';
Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
const owner = 'user:11111111-1111-4111-8111-111111111111';
const result = { quality: 'usable' as const, practiceScore: 85, reason: 'Synthetic: short vowel.', provider: 'Gemini' as const, model: 'gemini-2.5-flash', assessedAt: 100, pronunciation: null, fluency: null, prosody: null, rubricVersion: 'ipa-audio-2' as const };
beforeEach(async () => { closeDB(); await deleteDB('vocabulary-app'); setScopeForInitialization(owner); });
test('AI word result, sound summary, study event and sync mutations commit once and restore in the same account', async () => {
    await saveIpaAttempt('i-sit', 'sit', result, { attemptId: 'attempt-1', scope: owner });
    const scores = await loadIpaScores(); assert.equal(scores['i-sit-sit'].score, 85); assert.equal(scores['i-sit-sit'].evaluationSource, 'gemini-audio'); assert.equal(scores['i-sit'].score, 85);
    const raw = await getRawDB(); const mutations = await raw.getAll('cloudOutbox'); assert.equal(mutations.length, 2); for (const m of mutations) validateSyncEntity(m.kind, m.key, m.value, m.deleted);
    assert.equal(await (await getDB()).count('events'), 1);
    await saveIpaAttempt('i-sit', 'sit', result, { attemptId: 'attempt-1', scope: owner }); assert.equal(await raw.count('cloudOutbox'), 2);
    closeDB(); assert.equal((await loadIpaScores())['i-sit-sit'].score, 85); assert.match(learningStorage.getItem(IPA_SCORES_KEY)!, /ipa-audio-2/);
    closeDB(); setScopeForInitialization('guest'); assert.deepEqual(await loadIpaScores(), {});
});
test('failed/insufficient results never overwrite progress; frozen/other account cannot save', async () => {
    await saveIpaAttempt('i-sit', 'sit', result, { attemptId: 'attempt-1', scope: owner });
    await assert.rejects(saveIpaAttempt('i-sit','sit',{...result,quality:'insufficient',practiceScore:null},{attemptId:'bad',scope:owner}));
    assert.equal((await loadIpaScores())['i-sit-sit'].score, 85);
    freezeScope(); await assert.rejects(saveIpaAttempt('i-sit','sit',result,{attemptId:'frozen',scope:owner}));
    setScopeForInitialization('guest'); await assert.rejects(saveIpaAttempt('i-sit','sit',result,{attemptId:'wrong',scope:owner}));
});
test('concurrent different words preserve both; sound shows average of assessed words; color thresholds include50', async () => {
    await Promise.all([saveIpaAttempt('i-sit','sit',result,{attemptId:'a',scope:owner}),saveIpaAttempt('i-sit','hit',{...result,practiceScore:45},{attemptId:'b',scope:owner})]);
    const scores=await loadIpaScores(); assert.equal(scores['i-sit-sit'].score,85);assert.equal(scores['i-sit-hit'].score,45);assert.equal(scores['i-sit'].score,65);
    assert.equal(ipaScoreTone(49),'red');assert.equal(ipaScoreTone(50),'orange');assert.equal(ipaScoreTone(80),'orange');assert.equal(ipaScoreTone(81),'green');assert.equal(ipaScoreTone(100),'green');
    assert(await (await getRawDB()).get('cloudEntities',entityId(owner,'local',IPA_SCORES_KEY)));
});

test('outbox failure rolls back new score, summary and event; retry can commit the same attempt', async t => {
    await saveIpaAttempt('i-sit','sit',result,{attemptId:'old',scope:owner});
    const original = IDBObjectStore.prototype.put;
    const mocked = t.mock.method(IDBObjectStore.prototype, 'put', function(this:IDBObjectStore, value:unknown, key?:IDBValidKey) {
        if(this.name==='cloudOutbox'&&(value as {kind:string}).kind==='events')throw new DOMException('Synthetic quota','QuotaExceededError');
        return key===undefined?original.call(this,value):original.call(this,value,key);
    });
    await assert.rejects(saveIpaAttempt('i-sit','sit',{...result,practiceScore:45,assessedAt:200},{attemptId:'new',scope:owner}));
    assert.equal((await loadIpaScores())['i-sit-sit'].score,85);assert.equal(await (await getDB()).count('events'),1);
    mocked.mock.restore();await saveIpaAttempt('i-sit','sit',{...result,practiceScore:45,assessedAt:200},{attemptId:'new',scope:owner});
    assert.equal((await loadIpaScores())['i-sit-sit'].score,45);assert.equal(await (await getDB()).count('events'),2);
});

test('legacy text scores stay identifiable and late older audio cannot lower the latest word result',async()=>{
 await getDB();learningStorage.setItem(IPA_SCORES_KEY,JSON.stringify({'i-sit-sit':{soundId:'i-sit-sit',score:100,lastPracticed:1},'i-sit':{soundId:'i-sit',score:60,lastPracticed:1},'other':{soundId:'other',score:10,lastPracticed:1}}));await flushLearningStorage();
 await saveIpaAttempt('i-sit','sit',result,{attemptId:'audio',scope:owner});const map=await loadIpaScores();assert.equal(map['i-sit-sit'].previousTextMatch?.score,100);assert.equal(map['i-sit'].previousTextMatch?.score,60);assert.equal(map.other.score,10);
 await saveIpaAttempt('i-sit','sit',{...result,practiceScore:20,assessedAt:50},{attemptId:'older',scope:owner});const late=await loadIpaScores();assert.equal(late['i-sit-sit'].score,85);assert.equal(late['i-sit'].score,85);assert.equal(late['i-sit'].lastPracticed,100);
});
test('account sync transports the scored map and event, without raw audio or credentials',async t=>{
 const {syncNow}=await import('../src/lib/cloud/sync');await saveIpaAttempt('i-sit','sit',result,{attemptId:'sync',scope:owner});let sent=0;
 t.mock.method(globalThis,'fetch',async(input:RequestInfo|URL,options?:RequestInit)=>{
  if(String(input).includes('/session'))return Response.json({user:{id:owner.slice(5)}});
  if(options?.method==='POST'){const mutations=JSON.parse(String(options.body)).mutations;sent+=mutations.length;const map=mutations.find((m:{key:string})=>m.key===IPA_SCORES_KEY);assert.equal(map.value['i-sit-sit'].score,85);assert.equal(map.value['i-sit-sit'].evaluationSource,'gemini-audio');assert.doesNotMatch(JSON.stringify(mutations),/audioBlob|apiKey|base64/);return Response.json({results:mutations.map((m:{id:string})=>({id:m.id,status:'accepted',revision:1}))});}
  return Response.json({changes:[],cursor:'0',hasMore:false});
 });
 const status=await syncNow();assert.equal(status.pending,0,JSON.stringify(status));assert.equal(sent,2);assert.equal((await loadIpaScores())['i-sit-sit'].score,85);
});
