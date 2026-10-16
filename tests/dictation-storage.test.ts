import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleDictation } from '../src/lib/dictation/samples';
import { emptyAttempt, emptyLearning, assertDictationBackup } from '../src/lib/dictation/schema';
import { writeDictation, loadDictation, loadDictationHistory, dictationDeletionKey, preflightDictationImport } from '../src/services/dictationStorage';
class MemoryStorage implements Storage {
  map = new Map<string,string>(); failHistory = false;
  get length() { return this.map.size; }
  key(i:number) { return [...this.map.keys()][i] || null; }
  getItem(key:string) { return this.map.get(key) ?? null; }
  setItem(key:string,value:string) { if (this.failHistory && key === 'dictation_history') throw Error('quota'); this.map.set(key,value); }
  removeItem(key:string) { this.map.delete(key); }
  clear() { this.map.clear(); }
}
test('drafts/bookmarks/immutable first attempts survive reload; stale writes cannot replace newer revision', () => {
  const store = new MemoryStorage(); const s = sampleDictation('morning'); const saved = writeDictation(s,null,store);
  const updated = structuredClone(saved); updated.learning=emptyLearning();updated.learning.currentIndex=3;updated.learning.drafts[0]='My draft';updated.learning.attempts[0]={...emptyAttempt(),checks:1,first:{correct:false,assisted:false,at:42}};
  const saved2=writeDictation(updated,saved.revision!,store); const reopened=loadDictation(s.id,store)!;
  assert.equal(reopened.learning?.drafts[0],'My draft');assert.equal(reopened.learning?.currentIndex,3);assert.equal(reopened.learning?.attempts[0].first?.at,42);
  assert.throws(()=>writeDictation(saved,saved.revision!,store),/cửa sổ khác/);assert.equal(loadDictation(s.id,store)?.revision,saved2.revision);
  reopened.learning!.reviewIndices=[0,3];reopened.learning!.view='summary';const review=writeDictation(reopened,reopened.revision!,store);assert.deepEqual(loadDictation(s.id,store)?.learning?.reviewIndices,[0,3]);assert.equal(review.learning?.view,'summary');
});
test('failed index save rolls back canonical write and never reports saved', () => {
  const store = new MemoryStorage(); const s=sampleDictation('morning');store.failHistory=true;
  assert.throws(()=>writeDictation(s,null,store),/Chưa lưu/);assert.equal(loadDictation(s.id,store),null);assert.equal(loadDictationHistory(store).length,0);
  store.failHistory=false;writeDictation(s,null,store);store.failHistory=true;
  const changed=loadDictation(s.id,store)!;changed.title='Changed';assert.throws(()=>writeDictation(changed,changed.revision!,store));assert.equal(loadDictation(s.id,store)?.title,s.title);
});
test('tombstones reject stale writes and old backup cannot resurrect deleted sessions',()=>{
 const store=new MemoryStorage(),s=sampleDictation('morning');writeDictation(s,null,store);store.setItem(dictationDeletionKey(s.id),'42');
 assert.equal(loadDictation(s.id,store),null);assert.equal(loadDictationHistory(store).length,0);assert.throws(()=>writeDictation(s,1,store),/đã bị xóa/);
 preflightDictationImport({history:[],sessions:{[s.id]:s}},store);assert.equal(loadDictation(s.id,store),null);
});
test('backup preflight rejects malformed generated content and conflicting first answers before writes',()=>{
 const store=new MemoryStorage(),s=sampleDictation('morning');s.learning=emptyLearning();s.learning.attempts[0]={...emptyAttempt(),checks:1,first:{correct:false,assisted:false,at:1}};writeDictation(s,null,store);
 const incoming=structuredClone(s);incoming.learning!.attempts[0].first!.correct=true;
 assert.throws(()=>preflightDictationImport({history:[],sessions:{[s.id]:incoming}},store),/xung đột/);
 assert.throws(()=>assertDictationBackup({history:[],sessions:{[s.id]:{...s,segments:s.segments.slice(1)}}}));assert.equal(loadDictation(s.id,store)?.learning?.attempts[0].first?.correct,false);
});
test('legacy manual completion survives upgrade and remains separate from graded progress',()=>{
 const store=new MemoryStorage(),s=sampleDictation('morning');writeDictation(s,null,store);
 const history=loadDictationHistory(store);history[0].progress=100;store.setItem('dictation_history',JSON.stringify(history));
 const reopened=loadDictation(s.id,store)!;assert.equal(reopened.manualComplete,true);assert.equal(reopened.progress,0);
 let saved=writeDictation(reopened,reopened.revision!,store);assert.equal(loadDictationHistory(store)[0].manualComplete,true);assert.equal(loadDictationHistory(store)[0].progress,0);
 saved.manualComplete=false;saved=writeDictation(saved,saved.revision!,store);assert.equal(loadDictationHistory(store)[0].manualComplete,false);assert.equal(saved.completedSegments.length,0);
});
