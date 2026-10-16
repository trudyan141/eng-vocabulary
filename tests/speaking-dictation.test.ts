import {test} from 'node:test';import assert from 'node:assert/strict';
import {insertDictation} from '../src/lib/speaking-dictation';
test('dictation inserts at caret, replaces a selection and preserves the suffix',()=>{
 assert.equal(insertDictation('I would like water.',7,7,'really').text,'I would really like water.');
 assert.equal(insertDictation('I want coffee please.',7,13,'some tea').text,'I want some tea please.');
 assert.equal(insertDictation('please.',0,0,'Water').text,'Water please.');
 assert.equal(insertDictation('Hello, world.',5,5,'friend').text,'Hello friend, world.');
});
test('interim revision replaces its anchored span, not duplicate appends; caret remains before suffix',()=>{
 const base='Could you recommend pasta today?';const start=base.indexOf('pasta'),end=start+5;
 const first=insertDictation(base,start,end,'a');const next=insertDictation(base,start,end,'a vegetarian dish');
 assert.equal(first.text,'Could you recommend a today?');assert.equal(next.text,'Could you recommend a vegetarian dish today?');assert.equal(next.text.slice(next.caret),' today?');assert.deepEqual(insertDictation(base,start,end,''),{text:base,caret:start});
});
