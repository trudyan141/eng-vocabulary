import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createParagraphTranslator } from '../src/lib/paragraph-translator';

test('current completes before lookahead starts; advancing reuses warmed translation', async () => {
  const calls:string[]=[];
  const client=createParagraphTranslator(async text=>{calls.push(text);return `VI ${text}`});
  client.retain(['first','second']);
  assert.equal(await client.get('first'),'VI first');
  await client.get('second');
  client.retain(['second','third']);
  assert.equal(client.peek('second'),'VI second');
  assert.equal(await client.get('second'),'VI second');
  assert.deepEqual(calls,['first','second']);
});
test('cancelled request can retry immediately; late result cannot overwrite replacement', async () => {
  let finish!: (s:string)=>void;let calls=0;
  const client=createParagraphTranslator(async ()=>++calls===1?new Promise<string>(r=>{finish=r}):'fresh');
  const old=client.get('first');client.cancel();
  assert.equal(await client.get('first'),'fresh');
  finish('stale');await old;
  assert.equal(client.peek('first'),'fresh');assert.equal(calls,2);
});
test('retaining current/next cancels unrelated work; errors are retryable and cache expires', async () => {
  let now=0;let calls=0;let aborted=false;
  const client=createParagraphTranslator(async (text,signal)=>{
    calls++;if(text==='bad'&&calls===1)throw Error('retry');
    if(text==='old')return new Promise<string>((_,reject)=>signal.addEventListener('abort',()=>{aborted=true;reject(Error('abort'))}));
    return `VI ${calls}`;
  },()=>now);
  await assert.rejects(client.get('bad'));assert.equal(await client.get('bad'),'VI 2');
  const old=client.get('old');client.retain(['bad','next']);await assert.rejects(old);assert(aborted);
  now=300001;assert.equal(client.peek('bad'),undefined);assert.equal(await client.get('bad'),'VI 4');
});
