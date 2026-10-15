import {test} from 'node:test';import assert from 'node:assert/strict';
import {withDeadline} from '../src/lib/http';
test('deadline surfaces timeout for a stalled operation',async()=>{
 await assert.rejects(withDeadline(new Promise(()=>{}),5),{name:'TimeoutError'});
});
test('abort ends the wait promptly and later work does not change the outcome',async()=>{
 const controller=new AbortController();let resolve!:(value:string)=>void;
 const promise=withDeadline(new Promise<string>(r=>{resolve=r}),60000,controller.signal);
 const rejected=assert.rejects(promise,{name:'AbortError'});controller.abort();await rejected;resolve('late');
 assert.equal(await withDeadline(Promise.resolve('saved'),1000),'saved');
});
test('already aborted signal cannot keep a deadline timer alive',async()=>{
 const controller=new AbortController();controller.abort();await assert.rejects(withDeadline(new Promise(()=>{}),60000,controller.signal),{name:'AbortError'});
});
