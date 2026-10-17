import {test,expect} from '@playwright/test';

test('timeline reads five DB rows per page and Load more appends five with filter reset',async({page})=>{
 await page.goto('/skills/progress');await expect(page.getByRole('heading',{name:'Mọi phần bạn đã luyện'})).toBeVisible();
 await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction('cloudEntities','readwrite');for(let i=0;i<23;i++){
   const key=`timeline-fixture-${i}`,value={id:key,feature:i%2?'vocabulary':'writing',resourceId:`fixture-${i}${i===2?' long title'.repeat(30):''}`,type:'lookup',at:Date.now()-i*1000,href:`/exercise/fixture-${i}`};
   tx.objectStore('cloudEntities').put({id:JSON.stringify(['guest','events',key]),scope:'guest',kind:'events',key,value,deleted:false,revision:0,localVersion:1,updatedAt:Date.now()});
  }tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close();window.dispatchEvent(new Event('cloud-remote-change'));
 });
 const timeline=page.getByRole('region',{name:'Lịch sử hoạt động',exact:true}),items=timeline.getByRole('listitem'),more=timeline.getByRole('button',{name:'Tải thêm 5 hoạt động',exact:true});
 await expect(items).toHaveCount(5);await expect(items.first()).toContainText('fixture-0');await more.click();await expect(items).toHaveCount(10);await more.click();await expect(items).toHaveCount(15);
 await page.getByLabel(/^Phần học/).selectOption('vocabulary');await expect(items).toHaveCount(5);await expect(items.first()).toContainText('fixture-1');await more.click();await expect(items).toHaveCount(10);await more.click();await expect(items).toHaveCount(11);await expect(more).toHaveCount(0);
 await page.getByLabel(/^Phần học/).selectOption('all');await expect(items).toHaveCount(5);
 for(const width of [320,390,430,768,1280])for(const palette of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:900});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);expect(await timeline.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 }
 await page.setViewportSize({width:390,height:844});await timeline.scrollIntoViewIfNeeded();await page.screenshot({path:test.info().outputPath('timeline-mobile.png')});
 await page.setViewportSize({width:640,height:450});await page.evaluate(()=>document.body.style.zoom='2');expect(await timeline.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);await page.evaluate(()=>document.body.style.zoom='');
});

test('vocab activator silent browser speech times out, retries, starts and cancels cleanly',async({page})=>{
 await page.addInitScript(()=>{
  const lab={utterances:[] as SpeechSynthesisUtterance[],resumes:0};Object.defineProperty(window,'__speechLab',{value:lab});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {text:string;rate=1;pitch=1;volume=1;voice:unknown=null;lang='en-US';onstart:unknown=null;onend:unknown=null;onerror:unknown=null;constructor(text:string){this.text=text}}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{paused:true,resume:()=>{lab.resumes++},getVoices:()=>[{name:'Samantha',lang:'en-US',voiceURI:'device:samantha',default:true,localService:true}],cancel:()=>{},speak:(u:SpeechSynthesisUtterance)=>lab.utterances.push(u)}});
 });
 await page.goto('/skills/training?type=vocab_activator&level=A2');const player=page.locator('.lesson-player');await expect(player).toBeVisible();
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect(player).toHaveAttribute('data-audio-state','loading');
 await expect(player).toHaveAttribute('data-audio-state','idle',{timeout:12000});await expect(player).toContainText('Giọng đọc chưa bắt đầu');
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect(player).toHaveAttribute('data-audio-state','loading');
 await page.evaluate(()=>{const lab=(window as unknown as {__speechLab:{utterances:SpeechSynthesisUtterance[];resumes:number}}).__speechLab;if(lab.resumes<2)throw Error('paused synth was not resumed');lab.utterances.at(-1)!.onstart?.(new Event('start') as SpeechSynthesisEvent)});
 await expect(player).toHaveAttribute('data-audio-state','playing');await page.getByRole('button',{name:'Dừng nghe',exact:true}).click();await expect(player).toHaveAttribute('data-audio-state','idle');
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await page.goto('/practice');await page.waitForTimeout(100);expect(await page.evaluate(()=>document.documentElement.dataset.audioBusy)).not.toBe('true');
});

test('checkpoint changes coalesce session checks and sync while local drafts stay durable',async({page})=>{
 const user='11111111-1111-4111-8111-111111111111';let sessions=0,pushes=0,pulls=0;
 await page.addInitScript(id=>localStorage.setItem('coach-learner-scope',`user:${id}`),user);
 await page.route('**/api/cloud/session',route=>{sessions++;return route.fulfill({json:{user:{id:user}}})});
 await page.route('**/api/cloud/sync**',async route=>{if(route.request().method()==='POST'){pushes++;const body=route.request().postDataJSON();return route.fulfill({json:{results:body.mutations.map((m:{id:string})=>({id:m.id,status:'accepted',revision:1}))}})}pulls++;return route.fulfill({json:{changes:[],cursor:'0',hasMore:false}})});
 await page.goto('/skills/progress');await expect(page.getByRole('heading',{name:'Mọi phần bạn đã luyện'})).toBeVisible();await expect.poll(()=>pulls).toBe(1);
 const baseline=sessions;
 await page.clock.install();
 await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  const scope=localStorage.getItem('coach-learner-scope')!,key='sync-cadence-fixture',id=JSON.stringify([scope,'events',key]),value={id:key,feature:'vocabulary',resourceId:'synthetic',type:'lookup',at:Date.now()};
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction(['cloudEntities','cloudOutbox'],'readwrite');tx.objectStore('cloudEntities').put({id,scope,kind:'events',key,value,revision:0,localVersion:1,deleted:false,updatedAt:Date.now()});tx.objectStore('cloudOutbox').put({id:crypto.randomUUID(),scope,entityId:id,kind:'events',key,value,deleted:false,baseRevision:0,localVersion:1});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close();window.dispatchEvent(new Event('cloud-local-change'));
 });
 for(let i=0;i<2;i++){await page.clock.runFor(10000);await page.evaluate(()=>window.dispatchEvent(new Event('cloud-local-change')))}
 expect(pushes).toBe(0);expect(sessions).toBe(baseline);
 await page.clock.runFor(11000);await expect.poll(()=>pushes).toBe(1);await expect.poll(()=>sessions).toBe(baseline+1);
 await page.clock.runFor(30000);expect(pushes).toBe(1);expect(sessions).toBe(baseline+1);
});
