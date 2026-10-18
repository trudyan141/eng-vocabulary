import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect,type Page} from '@playwright/test';
import {clip,hash,installProbe} from './assessment-audio-fixture';
import {BANK} from '../../src/lib/learning/diagnostic';
import {splitSpeechText} from '../../src/services/tts/chunks';
import type {Assessment} from '../../src/lib/learning/types';
import {selectEdgeVoice} from './edge-audio-fixture';

async function stored(page:Page,id:string):Promise<Assessment>{return page.evaluate(async id=>{
 const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
 const rows=await new Promise<{kind:string;key:string;value:Assessment}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.find(r=>r.kind==='skillAssessments'&&r.key===id)!.value;
},id)}
test('complete listening run plays the actual per-question bytes including chunks, cache and reload',async({page},info)=>{
 test.setTimeout(120000);
 await installProbe(page);
 await page.goto('/skills/assessment');await selectEdgeVoice(page);
 const requests:{text:string;speed:number}[]=[];
 await page.route('**/api/tts/edge',async route=>{const body=route.request().postDataJSON();requests.push(body);await route.fulfill({contentType:'audio/wav',body:clip(body.text,body.speed)})});
 await page.getByRole('checkbox').check();await seedLegacyAssessment(page);
 await expect(page).toHaveURL(/assessment\/listening\?assessmentId=/);
 const id=new URL(page.url()).searchParams.get('assessmentId')!;
 let count=0;
 while(true){
  const a=await stored(page,id);if(a.step!=='listening')break;
  const item=BANK.find(i=>i.id===a.currentItemId)!;
  await expect(page.locator('.club-panel h2')).toHaveText(item.prompt);
  await expect(page.locator('.floating-pami')).toBeHidden();
  const options=page.locator('.lesson-options button');await expect(options).toHaveText(item.options.map((option,index)=>`${String.fromCharCode(65+index)}. ${option}`));
  if(count===8){
   for(const width of [320,390,430,640,768,1280])for(const palette of ['sunshine','sakura','mint','night']){
    await page.setViewportSize({width,height:900});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   }
   await page.setViewportSize(info.project.use.viewport!);
   await page.screenshot({path:`.local/assessment-content-audit/lesson-${info.project.name}.png`,fullPage:true});
  }
  await page.evaluate(()=>{(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes=[]});
  const speed=count===1?1.25:1;
  if(speed!==1)await page.getByRole('button',{name:'1.25×',exact:true}).click();
  await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
  const expected=splitSpeechText(item.script).map(text=>hash(clip(text,speed)));
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes)).toEqual(expected);
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
  if(count===0){
   const requestCount=requests.length;
   await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
   await expect.poll(()=>page.evaluate(()=>(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes)).toEqual([...expected,...expected]);
   await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');expect(requests.length).toBe(requestCount);
  }
  if(item.options.length)await page.getByRole('button',{name:item.answer}).click();else await page.getByLabel('Câu bạn nghe được').fill(item.answer);
  await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();count++;
  await expect.poll(async()=>(await stored(page,id)).responses.length).toBe(count);
  expect((await stored(page,id)).responses.at(-1)?.correct).toBe(true);
  if(count===4)await page.reload();
  if(count===20)break;
  await expect(page.getByText('Đang mở góc học của bạn…',{exact:true})).toHaveCount(0);
 }
 expect(count).toBeGreaterThanOrEqual(12);expect(count).toBeLessThanOrEqual(20);
 await expect(page.getByRole('heading',{name:'Kể Pami nghe câu chuyện của bạn',exact:true})).toBeVisible();
 await page.getByLabel('Câu trả lời / transcript có thể chỉnh sửa').fill('I learned a new song with my friends. We practised together every week.');
 await page.getByRole('button',{name:'Lưu bài & xem kết quả nghe',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Một bước nhỏ, hiểu mình hơn',exact:true})).toBeVisible();
 await page.getByText(`Xem bằng chứng từng câu (${count})`,{exact:true}).click();
 await expect(page.getByText('Đoạn nghe làm căn cứ:',{exact:false})).toHaveCount(count);
});

test('late synthesis from the previous question cannot replace the current passage',async({page})=>{
 await installProbe(page);await page.goto('/skills/assessment');await selectEdgeVoice(page);
 let releaseOld=()=>{};let requests=0;
 await page.route('**/api/tts/edge',async route=>{
  const body=route.request().postDataJSON();requests++;
  if(requests===1)await new Promise<void>(resolve=>{releaseOld=resolve});
  await route.fulfill({contentType:'audio/wav',body:clip(body.text,body.speed)}).catch(()=>{});
 });
 await page.getByRole('checkbox').check();await seedLegacyAssessment(page);
 await expect(page).toHaveURL(/assessment\/listening\?assessmentId=/);
 const id=new URL(page.url()).searchParams.get('assessmentId')!;
 const a=await stored(page,id),item=BANK.find(i=>i.id===a.currentItemId)!;
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect.poll(()=>requests).toBe(1);
 await page.getByRole('button',{name:item.answer}).click();await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();
 await expect.poll(async()=>(await stored(page,id)).responses.length).toBe(1);
 const next=await stored(page,id),nextItem=BANK.find(i=>i.id===next.currentItemId)!;
 await expect(page.locator('.club-panel h2')).toHaveText(nextItem.prompt);
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 const expected=splitSpeechText(nextItem.script).map(text=>hash(clip(text,1)));
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes)).toEqual(expected);
 releaseOld();
 await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
 expect(await page.evaluate(()=>(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes)).toEqual(expected);
});

test('defective draft has a safe recovery action and stays unchanged across responsive themes',async({page},info)=>{
 await page.goto('/skills/assessment');await expect(page.getByRole('checkbox')).toBeVisible();
 const old:Assessment={id:'synthetic-retired',schemaVersion:1,createdAt:1,updatedAt:1,state:'draft',step:'listening',bankVersion:'authored-placement-2-form-1',algorithmVersion:'coverage-band-1',startLevel:'A1',currentItemId:'authored-placement-2-form-1:A1:0:gist',responses:[],speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null};
 await page.evaluate(async value=>{const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});await new Promise<void>(resolve=>{const tx=db.transaction('cloudEntities','readwrite');tx.objectStore('cloudEntities').put({id:JSON.stringify(['guest','skillAssessments',value.id]),scope:'guest',kind:'skillAssessments',key:value.id,value,revision:0,localVersion:1,deleted:false,updatedAt:1});tx.oncomplete=()=>resolve()});db.close()},old);
 await page.goto('/skills/assessment/listening?assessmentId=synthetic-retired');
 await expect(page.getByRole('heading',{name:'Bộ đề này cần được làm lại'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục'})).toHaveCount(0);
 for(const width of [320,390,430,640,768,1280])for(const palette of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:900});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page.getByRole('link',{name:'Mở bài kiểm tra mới'})).toBeInViewport();
 }
 expect(await stored(page,old.id)).toEqual(old);
 await page.setViewportSize(info.project.use.viewport!);
 await page.screenshot({path:`.local/assessment-content-audit/retired-${info.project.name}.png`,fullPage:true});
 await page.getByRole('link',{name:'Mở bài kiểm tra mới'}).click();
 await expect(page.getByRole('button',{name:'Bắt đầu kiểm tra',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:/Tiếp tục bài đang làm/})).toHaveCount(0);
});
