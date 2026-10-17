import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const url=process.env.CLOUD_SQL_TEST_URL;
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
function sql(query:string){return execFileSync('psql',[url!,'-X','-q','-t','-A','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8'}).trim()}
function asUser(id:string,query:string){return sql(`set role authenticated;set request.jwt.claim.sub='${id}';${query}`)}
function mutation(id:string,revision:number,value:unknown,deleted=false){return JSON.stringify([{id,kind:'practice',key:'fixture',baseRevision:revision,value,deleted}])}
test('Postgres RLS, RPC replay/CAS/tombstones/pagination/deletion and secret rejection', {skip:!url},()=>{
 sql(`insert into auth.users values('${a}','fixture-a@example.test'),('${b}','fixture-b@example.test') on conflict do nothing;`);
 const first=mutation('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',0,{id:'fixture',text:'synthetic'});
 const response=JSON.parse(asUser(a,`select public.learning_sync_push('${first}'::jsonb)`));assert.equal(response[0].status,'accepted');assert.equal(response[0].revision,1);
 assert.deepEqual(JSON.parse(asUser(a,`select public.learning_sync_push('${first}'::jsonb)`)),response);
 assert.equal(asUser(b,'select count(*) from public.learning_entities'), '0');
 assert.throws(()=>asUser(b,`insert into public.learning_entities(user_id,kind,entity_key) values('${a}','practice','attack')`));
 const conflict=JSON.parse(asUser(a,`select public.learning_sync_push('${mutation('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',0,{id:'fixture',text:'different'})}'::jsonb)`));assert.equal(conflict[0].status,'conflict');assert.equal(conflict[0].revision,1);
 assert.throws(()=>asUser(a,`select public.learning_sync_push('${mutation('cccccccc-cccc-4ccc-8ccc-cccccccccccc',1,{nested:{apiKey:'synthetic-secret'}})}'::jsonb)`));
 const deleted=JSON.parse(asUser(a,`select public.learning_sync_push('${mutation('dddddddd-dddd-4ddd-8ddd-dddddddddddd',1,null,true)}'::jsonb)`));assert.equal(deleted[0].revision,2);
 const pull=JSON.parse(asUser(a,'select public.learning_sync_pull(0)'));assert.equal(pull.changes.length,2);assert.equal(pull.changes[1].deleted,true);assert(BigInt(pull.cursor)>BigInt(0));
 assert.equal(JSON.parse(asUser(b,'select public.learning_sync_pull(0)')).changes.length,0);
 asUser(a,'select public.learning_delete_data()');assert.equal(sql(`select count(*) from auth.users where id='${a}'`),'0');assert.throws(()=>asUser(a,`select public.learning_sync_push('${first}'::jsonb)`));
});
test('Postgres pull pagination cannot lose changes at the batch boundary',{skip:!url},()=>{sql(`insert into auth.users values('${a}','fixture-page@example.test') on conflict do nothing`);for(let i=0;i<105;i++){const id=`eeeeeeee-eeee-4eee-8eee-${String(i).padStart(12,'0')}`;const batch=JSON.stringify([{id,kind:'practice',key:`page-${i}`,baseRevision:0,value:{id:`page-${i}`},deleted:false}]);asUser(a,`select public.learning_sync_push('${batch}'::jsonb)`)}const first=JSON.parse(asUser(a,'select public.learning_sync_pull(0)'));assert.equal(first.changes.length,100);assert.equal(first.hasMore,true);const second=JSON.parse(asUser(a,`select public.learning_sync_pull('${first.cursor}')`));assert.equal(second.changes.length,5);assert.equal(second.hasMore,false);assert(BigInt(second.cursor)>BigInt(first.cursor));asUser(a,'select public.learning_delete_data()')});
