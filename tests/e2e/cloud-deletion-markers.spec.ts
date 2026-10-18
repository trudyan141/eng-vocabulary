import {test,expect} from '@playwright/test';
import {validateSyncEntity} from '../../src/lib/cloud/validation';

test('Settings retries all 30 pending records including numeric deletion markers',async({page})=>{
 const user='11111111-1111-4111-8111-111111111111';
 let allowPush=false,accepted=0;
 await page.route('**/api/cloud/session',route=>route.fulfill({json:{configured:true,user:{id:user,email:'synthetic@example.test'}}}));
 await page.route('**/api/cloud/sync*',async route=>{
  if(route.request().method()!=='POST')return route.fulfill({json:{changes:[],cursor:'0',hasMore:false}});
  if(!allowPush)return route.fulfill({status:503,json:{error:'synthetic_offline'}});
  const mutations=route.request().postDataJSON().mutations;
  for(const m of mutations)validateSyncEntity(m.kind,m.key,m.value,m.deleted);
  accepted+=mutations.length;
  await route.fulfill({json:{results:mutations.map((m:{id:string})=>({id:m.id,status:'accepted',revision:1}))}});
 });
 await page.goto('/settings');
 await expect(page.getByRole('heading',{name:'Tài khoản & đồng bộ'})).toBeVisible();
 await page.evaluate(async user=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  const scope=`user:${user}`;
  await new Promise<void>((resolve,reject)=>{
   const tx=db.transaction(['cloudEntities','cloudOutbox'],'readwrite');
   for(let i=0;i<30;i++){
    const kind=i<2?'local':'practice';
    const key=i===0?'speaking_deleted_synthetic':i===1?'dictation_deleted_synthetic':`synthetic-draft-${i}`;
    const value=i<2?1792288800000:{id:key,feature:'writing',title:'Synthetic',href:'/practice',updatedAt:1,data:{text:'Synthetic draft'}};
    const id=JSON.stringify([scope,kind,key]);
    tx.objectStore('cloudEntities').put({id,scope,kind,key,value,revision:0,localVersion:1,deleted:false,updatedAt:1});
    tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,kind,key,value,entityId:id,baseRevision:0,localVersion:1,deleted:false});
   }
   tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
  });db.close();
 },user);
 await page.reload();
 const sync=page.getByRole('button',{name:'Đồng bộ ngay (30)',exact:true});
 await expect(sync).toBeEnabled();
 allowPush=true;
 await sync.click();
 await expect.poll(()=>accepted).toBe(30);
 await expect(page.getByRole('button',{name:'Đồng bộ ngay',exact:true})).toBeEnabled();
 await expect(page.getByText('Invalid record',{exact:true})).toHaveCount(0);
 const counts=await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  const result=await Promise.all(['cloudEntities','cloudOutbox'].map(store=>new Promise<number>(resolve=>{const r=db.transaction(store).objectStore(store).count();r.onsuccess=()=>resolve(r.result)})));db.close();return result;
 });
 expect(counts[0]).toBeGreaterThanOrEqual(30);expect(counts[1]).toBe(0);
});
