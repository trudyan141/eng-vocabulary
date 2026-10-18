import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect,type Page} from '@playwright/test';

async function setup(page:Page) {
 await page.addInitScript(()=>{
  const calls:{text:string;at:number}[]=[];
  Object.defineProperty(window,'questionSpeech',{value:calls});
  let timer:ReturnType<typeof setTimeout>;
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel:()=>clearTimeout(timer),speak:(u:SpeechSynthesisUtterance)=>{
   calls.push({text:u.text,at:Date.now()});u.onstart?.call(u,new SpeechSynthesisEvent('start',{utterance:u}));
   timer=setTimeout(()=>u.onend?.call(u,new SpeechSynthesisEvent('end',{utterance:u})),3000);
  }}});
 });
 await page.goto('/settings');
 await page.getByRole('radio',{name:/^Browser/}).click();
 await page.goto('/skills/training?type=connected_speech&level=A1');
 await page.getByRole('button',{name:'Tùy chọn nghe',exact:true}).click();
 await page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true}).click();
 await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).toBeChecked();
 await page.keyboard.press('Escape');
}
const calls=(page:Page)=>page.evaluate(()=>(window as unknown as {questionSpeech:{text:string;at:number}[]}).questionSpeech);
async function observeQuestion(page:Page,selector:string,label:string){
 await page.evaluate(({selector,label})=>{
  const observer=new MutationObserver(()=>{if([...document.querySelectorAll(selector)].some(e=>e.textContent?.trim()===label)){
   Object.defineProperty(window,'questionEntered',{value:Date.now(),configurable:true});observer.disconnect();
  }});observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 },{selector,label});
}
const enteredAt=(page:Page)=>page.evaluate(()=>(window as unknown as {questionEntered:number}).questionEntered);
async function waitSilent(page:Page,count:number){await page.waitForTimeout(1250);expect(await calls(page)).toHaveLength(count)}
async function submitDiagnostic(page:Page){
 const options=page.getByRole('group',{name:'Chọn đáp án'});
 if(await options.count())await options.getByRole('button').first().click();
 else await page.getByLabel('Câu bạn nghe được').fill('Synthetic response.');
 await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();
}
test('diagnostic advances after 1s; replay, Escape, reload and route leave cancel delayed speech',async({page})=>{
 await setup(page);await page.goto('/skills/assessment');await page.getByRole('checkbox').check();
 await seedLegacyAssessment(page);
 await expect(page.locator('.assessment-listening')).toBeVisible();await waitSilent(page,0);
 const start=Date.now();await submitDiagnostic(page);
 await expect.poll(async()=>(await calls(page)).length).toBe(1);
 expect((await calls(page))[0].at-start).toBeGreaterThanOrEqual(950);
 await submitDiagnostic(page);await expect(page.getByText(/· câu 3\./)).toBeVisible();
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 await expect.poll(async()=>(await calls(page)).length).toBe(2);await waitSilent(page,2);
 await submitDiagnostic(page);await expect(page.getByText(/· câu 4\./)).toBeVisible();await page.keyboard.press('Escape');await waitSilent(page,2);
 await submitDiagnostic(page);await expect(page.getByText(/· câu 5\./)).toBeVisible();await page.reload();await expect(page.locator('.assessment-listening')).toBeVisible();await waitSilent(page,0);
 await submitDiagnostic(page);await expect(page.getByText(/· câu 6\./)).toBeVisible();await page.getByRole('link',{name:'‹ Tạm nghỉ'}).click();await waitSilent(page,0);
});

test('generated dictation autoplays the next saved sentence; overlays and transcript cancel it',async({page})=>{
 await setup(page);await page.goto('/listening/daily-dictation');await page.getByRole('button',{name:'Tạo theo trình độ',exact:true}).click();
 await page.getByRole('button',{name:/^A quiet morning.*A1.*10 câu$/}).click();
 await expect(page.getByLabel('Your dictation answer')).toBeVisible();await waitSilent(page,0);
 await page.getByRole('button',{name:'Tùy chọn nghe',exact:true}).click();await page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true}).click();await expect(page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true})).toBeChecked();await page.getByRole('button',{name:'Xong',exact:true}).click();
 const answer=page.getByLabel('Your dictation answer');await observeQuestion(page,'.dictation-sentence-nav button','Câu 2/10');await answer.fill('I wake up early today.');await answer.press('Enter');
 await expect(page.getByRole('button',{name:'Câu 2/10',exact:true})).toBeVisible();const entered=await enteredAt(page);
 await expect.poll(async()=>(await calls(page)).length).toBe(1);const spoken=(await calls(page))[0];expect(spoken.text.trim()).toBe('The sky is blue.');expect(spoken.at-entered).toBeGreaterThanOrEqual(950);
 await answer.fill('The sky is blue.');await answer.press('Enter');await expect(page.getByRole('button',{name:'Câu 3/10',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Tùy chọn nghe',exact:true}).click();await waitSilent(page,1);await page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true}).click();await page.getByRole('button',{name:'Xong',exact:true}).click();
 await answer.fill('I open my window.');await answer.press('Enter');await page.getByRole('button',{name:'Câu tiếp',exact:true}).click();await expect(page.getByRole('button',{name:'Câu 4/10',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Full Transcript',exact:true}).click();await waitSilent(page,1);
 await page.reload();await waitSilent(page,0);
});

for(const type of ['speed_listener','connected_speech','dictation_pro','vocab_in_context'])test(`${type} autoplays current question once after advancing`,async({page})=>{
 await setup(page);await page.goto(`/skills/training?type=${type}&level=A1`);
 await expect(page.locator(`[data-exercise-type="${type}"]`)).toBeVisible();await waitSilent(page,0);
 const items=await page.evaluate(async type=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  const rows=await new Promise<{kind:string;key:string;value:{type?:string;exerciseId?:string;items:{answer:string;script:string;kind:string}[]}}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();const exercise=rows.find(r=>r.kind==='skillExercises'&&r.value.type===type)!;return rows.find(r=>r.kind==='skillContents'&&r.value.exerciseId===exercise.key)!.value.items;
 },type);
 if(items[0].kind==='choice')await page.locator('.lesson-options button').first().click();else await page.locator('#lesson-answer').fill(items[0].answer);
 await page.getByRole('button',{name:/^Kiểm tra( câu trả lời)?$/}).click();await observeQuestion(page,'.lesson-top span',`Câu 2 / ${items.length}`);await page.getByRole('button',{name:/^Câu tiếp( theo)?$/}).click();
 await expect(page.getByText(`Câu 2 / ${items.length}`,{exact:true})).toBeVisible();const entered=await enteredAt(page);
 await expect.poll(async()=>(await calls(page)).length).toBe(1);expect((await calls(page))[0].text.trim()).toBe(items[1].script.trim());expect((await calls(page))[0].at-entered).toBeGreaterThanOrEqual(950);
 await page.keyboard.press('Escape');await waitSilent(page,1);await page.reload();await expect(page.getByText(`Câu 2 / ${items.length}`,{exact:true})).toBeVisible();await waitSilent(page,0);
});

test('background cancels the pending question and stops active playback without resuming it',async({page})=>{
 await setup(page);await page.goto('/skills/assessment');await page.getByRole('checkbox').check();await seedLegacyAssessment(page);
 await expect(page.locator('.assessment-listening')).toBeVisible();await submitDiagnostic(page);await expect(page.getByText(/· câu 2\./)).toBeVisible();
 const visibility=async(hidden:boolean)=>page.evaluate(hidden=>{Object.defineProperty(document,'hidden',{configurable:true,value:hidden});document.dispatchEvent(new Event('visibilitychange'))},hidden);
 await visibility(true);await waitSilent(page,0);await visibility(false);await waitSilent(page,0);
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','playing');await visibility(true);await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
 await visibility(false);await waitSilent(page,1);
});
