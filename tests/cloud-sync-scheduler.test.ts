import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSyncScheduler,AUTO_SYNC_DELAY,REMOTE_SYNC_INTERVAL} from '../src/lib/cloud/sync-scheduler';
const flush=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()};
test('checkpoint writes batch every 30s without a debounce starvation or duplicate poll',async t=>{
 t.mock.timers.enable({apis:['setTimeout','Date']});
 const calls:boolean[]=[];
 const scheduler=createSyncScheduler(async pull=>{calls.push(pull)},()=>true);
 scheduler.schedule();t.mock.timers.tick(10000);scheduler.schedule();t.mock.timers.tick(10000);scheduler.schedule();assert.equal(calls.length,0);
 t.mock.timers.tick(10000);await flush();assert.deepEqual(calls,[false]);
 scheduler.schedule(true);t.mock.timers.tick(29999);assert.equal(calls.length,1);t.mock.timers.tick(1);await flush();assert.deepEqual(calls,[false,true]);
 assert.equal(AUTO_SYNC_DELAY,30000);assert.equal(REMOTE_SYNC_INTERVAL,120000);scheduler.stop();
});
test('hidden/offline/guest gate, single flight and disposal prevent automatic work',async t=>{
 t.mock.timers.enable({apis:['setTimeout','Date']});let enabled=true,calls=0;let finish!:()=>void;
 const scheduler=createSyncScheduler(()=>{calls++;return new Promise<void>(resolve=>{finish=resolve})},()=>enabled);
 scheduler.schedule();enabled=false;t.mock.timers.tick(30000);assert.equal(calls,0);
 enabled=true;const first=scheduler.request();const second=scheduler.request();assert.equal(calls,1);finish();await Promise.all([first,second]);
 scheduler.schedule();scheduler.stop();t.mock.timers.tick(300000);assert.equal(calls,1);
});
