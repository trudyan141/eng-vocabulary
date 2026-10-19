import {test,expect,type Page} from '@playwright/test';
import {createHash} from 'node:crypto';
const model='Last month, I made a plan to practice English every day. A helpful friend joined me after school. We told short stories and learned from our mistakes. After a few weeks, I felt more confident about speaking to new people.';
async function fixture(page:Page,ready=false){
 await page.goto('/skills/training?type=vocab_activator&level=B1');await expect(page.locator('#lesson-answer')).toBeVisible();
 const taskKey=createHash('sha256').update(JSON.stringify(['speech-model-2','vocab_activator','B1','speak-0','Tell a story about learning English using plan, practice, helpful and confident.',['plan','practice','helpful','confident'],[]])).digest('hex');
 await page.evaluate(async({ready,model,taskKey})=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)}),tx=db.transaction('cloudEntities','readwrite'),store=tx.objectStore('cloudEntities');
  const rows=await new Promise<{kind:string;value:{type?:string;source?:string;promptVersion?:string;speechModels?:Record<string,unknown>;items?:{prompt:string;script:string;targetWords:string[];forbiddenWords:string[];roundSeconds:number|null}[]}}[]>(resolve=>{const r=store.getAll();r.onsuccess=()=>resolve(r.result)});
  for(const row of rows.filter(r=>r.kind==='skillContents'&&r.value.type==='vocab_activator')){row.value.source='ai';row.value.promptVersion='exercise-1';Object.assign(row.value.items![0],{prompt:'Tell a story about learning English using plan, practice, helpful and confident.',script:ready?model:'Hãy chia sẻ câu chuyện vui bằng tiếng Anh. Nhớ dùng các từ: plan, practice, helpful, confident.',targetWords:['plan','practice','helpful','confident'],forbiddenWords:[],roundSeconds:240});store.put(row)}
  if(ready)for(const row of rows.filter(r=>r.kind==='skillCheckpoints')){row.value.speechModels={'speak-0':{version:'speech-model-2',sample:model,taskKey,level:'B1',model:'gemini-hint-fixture',source:'ai',createdAt:Date.now()}};store.put(row)}
  await new Promise<void>(resolve=>{tx.oncomplete=()=>resolve()});db.close();
 },{ready,model,taskKey});
 if(!ready){await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-hint-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible()}
 await page.goto('/skills/training?type=vocab_activator&level=B1');await expect(page.locator('#lesson-answer')).toBeVisible();
}
test('legacy vocabulary hint gives a model paragraph without inserting an answer and preserves assisted marking',async({page},info)=>{
 await fixture(page);let calls=0;let release!:()=>void;
 await page.route('**/api/skills/hint',async route=>{calls++;const b=route.request().postDataJSON();expect(b.targetWords).toEqual(['plan','practice','helpful','confident']);expect(b.transcript).toBeUndefined();await new Promise<void>(resolve=>release=resolve);await route.fulfill({json:{sample:model}})});
 await page.locator('#lesson-answer').fill('My own unsent answer.');await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog).toBeVisible();await expect(dialog.getByRole('status')).toContainText('Đang chuẩn bị');await expect(dialog.locator('[lang=en]')).toHaveCount(0);expect(calls).toBe(1);release();await expect(dialog.locator('[lang=en]')).toHaveText(model);await expect(page.locator('#lesson-answer')).toHaveValue('My own unsent answer.');
 await dialog.screenshot({path:info.outputPath('model-hint.png')});await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(page.getByRole('button',{name:'Cho mình gợi ý',exact:true})).toBeFocused();
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();await expect(dialog.locator('[lang=en]')).toHaveText(model);expect(calls).toBe(1);await page.keyboard.press('Escape');
 await page.reload();await expect(page.locator('#lesson-answer')).toHaveValue('');await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();await expect(dialog.locator('[lang=en]')).toHaveText(model);expect(calls).toBe(1);await page.keyboard.press('Escape');await page.locator('#lesson-answer').fill('My own unsent answer.');
 await page.route('**/api/skills/exercise',route=>route.fulfill({json:{data:{score:76,feedback:'Góp ý tổng hợp cho câu trả lời riêng.',evaluationSource:'ai',contextWords:[]}}}));await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback')).toContainText('Câu có hỗ trợ');
 await page.reload();await expect(page.locator('#lesson-answer')).toHaveValue('My own unsent answer.');await expect(page.locator('.lesson-feedback')).toContainText('Câu có hỗ trợ');expect(calls).toBe(1);
});
test('ready model opens without AI calls and fits the shared popup at all themes and zoom levels',async({page},info)=>{
 test.setTimeout(60000);await fixture(page,true);let calls=0;await page.route('**/api/skills/hint',route=>{calls++;return route.fulfill({json:{sample:model}})});
 await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();await page.getByRole('button',{name:'Ẩn Pami',exact:true}).click();
 const hint=page.getByRole('button',{name:'Cho mình gợi ý',exact:true});await hint.focus();await page.keyboard.press('Enter');const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog).toBeVisible();await expect(dialog.locator('[lang=en]')).toHaveText(model);await expect(page.locator('#lesson-answer')).toHaveValue('');
 for(const width of [320,390,430,768,1280])for(const palette of ['sunshine','sakura','mint','night']){await page.setViewportSize({width,height:900});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);for(const zoom of ['1','2']){await page.evaluate(z=>{document.documentElement.style.zoom=z},zoom);await expect.poll(()=>dialog.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1})).toBe(true)}}
 await page.evaluate(()=>document.documentElement.style.zoom='1');await page.setViewportSize(info.project.name==='mobile'?{width:390,height:844}:{width:1280,height:900});await dialog.screenshot({path:info.outputPath('model-hint-night.png')});await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='sunshine'});await dialog.screenshot({path:info.outputPath('model-hint-light.png')});
 await page.keyboard.press('Escape');await expect(hint).toBeFocused();await page.reload();await hint.click();await expect(dialog.locator('[lang=en]')).toHaveText(model);await page.keyboard.press('Escape');expect(calls).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('failed model can retry; closing aborts pending generation and rejects late results',async({page})=>{
 await fixture(page);let calls=0;let release!:()=>void;
 await page.route('**/api/skills/hint',async route=>{calls++;if(calls===1)return route.fulfill({status:429,json:{error:{code:'quota',message:'Tạm hết lượt tạo mẫu. Thử lại sau.'}}});if(calls===2){await new Promise<void>(resolve=>release=resolve);return route.fulfill({json:{sample:model.replace('Last month','Yesterday')}}).catch(()=>{})}return route.fulfill({json:{sample:model}})});
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog.getByRole('alert')).toContainText('Tạm hết lượt');await expect(page.locator('#lesson-answer')).toHaveValue('');await dialog.getByRole('button',{name:'Thử tạo đoạn mẫu lại',exact:true}).click();await expect(dialog.getByRole('status')).toBeVisible();await expect.poll(()=>calls).toBe(2);await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();await expect(dialog.locator('[lang=en]')).toHaveText(model);release();await expect(dialog.locator('[lang=en]')).toHaveText(model);expect(calls).toBe(3);await expect(page.locator('#lesson-answer')).toHaveValue('');
});
for(const type of ['speaking_sprint_432','forbidden_word'])test(`${type} has an authored model without requiring a key`,async({page})=>{
 await page.goto(`/skills/training?type=${type}&level=A1`);await expect(page.locator('#lesson-answer')).toBeVisible();await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog).toBeVisible();expect((await dialog.locator('[lang=en]').innerText()).split(/\s+/).length).toBeGreaterThanOrEqual(16);await expect(dialog.getByRole('link',{name:/Gemini/})).toHaveCount(0);await expect(page.locator('#lesson-answer')).toHaveValue('');await page.keyboard.press('Escape');await page.getByRole('button',{name:'Bỏ qua câu này · không tính đúng',exact:true}).click();await expect(dialog).toHaveCount(0);
});

test('model audio starts only on Play and stops when the model popup closes',async({page})=>{
 await page.addInitScript(()=>{
  const lab={calls:[] as string[],active:false};Object.defineProperty(window,'hintSpeech',{value:lab});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{paused:false,getVoices:()=>[],resume:()=>{},cancel:()=>{lab.active=false},speak:(u:SpeechSynthesisUtterance)=>{lab.calls.push(u.text);lab.active=true;u.onstart?.call(u,new SpeechSynthesisEvent('start',{utterance:u}))}}});
 });
 await page.goto('/settings');await page.getByRole('radio',{name:/^Browser/}).click();await fixture(page,true);
 const speech=()=>page.evaluate(()=>(window as unknown as {hintSpeech:{calls:string[];active:boolean}}).hintSpeech);
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog).toBeVisible();expect((await speech()).calls).toEqual([]);
 await dialog.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect.poll(async()=>(await speech()).active).toBe(true);expect((await speech()).calls.map(text=>text.trim())).toEqual([model]);await dialog.getByRole('button',{name:'Đóng đoạn nói mẫu',exact:true}).click();await expect(dialog).toHaveCount(0);await expect.poll(async()=>(await speech()).active).toBe(false);
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();await expect(dialog).toBeVisible();expect((await speech()).calls).toHaveLength(1);await expect(page.locator('#lesson-answer')).toHaveValue('');
});

test('saving a generated model can retry without calling Gemini again or saving the learner draft',async({page})=>{
 await fixture(page);let calls=0;await page.route('**/api/skills/hint',route=>{calls++;return route.fulfill({json:{sample:model}})});
 await page.evaluate(()=>{const put=IDBObjectStore.prototype.put;let failed=false;IDBObjectStore.prototype.put=function(value:unknown,key?:IDBValidKey){const row=value as {kind?:string;value?:{speechModels?:unknown}};if(!failed&&row.kind==='skillCheckpoints'&&row.value?.speechModels){failed=true;throw new DOMException('Synthetic model cache quota','QuotaExceededError')}return key===undefined?put.call(this,value):put.call(this,value,key)}});
 await page.locator('#lesson-answer').fill('A private unsent practice draft.');await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog.locator('[lang=en]')).toHaveText(model);await expect(dialog.getByRole('alert')).toContainText('chưa lưu được');await dialog.getByRole('button',{name:'Thử lưu đoạn mẫu',exact:true}).click();await expect(dialog.getByRole('alert')).toHaveCount(0);expect(calls).toBe(1);await expect(page.locator('#lesson-answer')).toHaveValue('A private unsent practice draft.');
 await page.keyboard.press('Escape');await page.reload();await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();await expect(dialog.locator('[lang=en]')).toHaveText(model);expect(calls).toBe(1);await expect(page.locator('#lesson-answer')).toHaveValue('');
});

test('instruction text returned as a model is rejected before display or playback',async({page})=>{
 await fixture(page);let calls=0;await page.route('**/api/skills/hint',route=>{calls++;return route.fulfill({json:{sample:calls===1?'Hãy chia sẻ câu chuyện vui bằng tiếng Anh. Nhớ dùng các từ: plan, practice, helpful, confident.':model}})});
 await page.getByRole('button',{name:'Cho mình gợi ý',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Đoạn nói mẫu',exact:true});await expect(dialog.getByRole('alert')).toContainText('chưa phải câu trả lời tiếng Anh');await expect(dialog.locator('[lang=en]')).toHaveCount(0);await expect(dialog.getByRole('button',{name:'Nghe câu mẫu',exact:true})).toHaveCount(0);await dialog.getByRole('button',{name:'Thử tạo đoạn mẫu lại',exact:true}).click();await expect(dialog.locator('[lang=en]')).toHaveText(model);expect(calls).toBe(2);
});
