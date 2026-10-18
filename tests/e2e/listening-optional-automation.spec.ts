import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect,type Page} from '@playwright/test';
async function setup(page:Page){
 await page.addInitScript(()=>{
  const calls:string[]=[];Object.assign(window,{optSpeech:calls});let timer:ReturnType<typeof setTimeout>;
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel:()=>clearTimeout(timer),speak:(u:SpeechSynthesisUtterance)=>{calls.push(u.text.trim());u.onstart?.call(u,new SpeechSynthesisEvent('start',{utterance:u}));timer=setTimeout(()=>u.onend?.call(u,new SpeechSynthesisEvent('end',{utterance:u})),2000)}}});
 });
 await page.goto('/settings');await page.getByRole('radio',{name:/^Browser/}).click();
}
const calls=(page:Page)=>page.evaluate(()=>(window as unknown as {optSpeech:string[]}).optSpeech);
async function options(page:Page){await page.getByRole('button',{name:'Tùy chọn nghe',exact:true}).click();await expect(page.getByRole('dialog',{name:'Tùy chọn nghe',exact:true})).toBeVisible()}
async function toggle(page:Page,name:string,value:boolean){const control=page.getByRole('switch',{name,exact:true});if(await control.isChecked()!==value)await control.click();await expect(control).toBeChecked({checked:value})}
async function sample(page:Page){await page.goto('/listening/daily-dictation');await page.getByRole('button',{name:'Tạo theo trình độ',exact:true}).click();await page.getByRole('button',{name:/^A quiet morning.*A1.*10 câu$/}).click();await expect(page.getByLabel('Your dictation answer')).toBeVisible()}

test('Dictation defaults stay on correct sentence for translation; Enter advances silently and modifier Enter replays',async({page})=>{
 await setup(page);await sample(page);await options(page);
 await expect(page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true})).not.toBeChecked();await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).not.toBeChecked();await page.getByRole('button',{name:'Xong',exact:true}).click();
 const input=page.getByLabel('Your dictation answer');await input.fill('I wake up early today.');await input.press('Enter');await expect(page.getByRole('button',{name:'Câu tiếp',exact:true})).toBeVisible();await page.waitForTimeout(1800);await expect(page.getByRole('button',{name:'Câu 1/10',exact:true})).toBeVisible();
 await page.route('**/api/translate',r=>r.fulfill({json:{translated:'Tôi dậy sớm hôm nay.'}}));await page.getByRole('button',{name:'Dịch câu',exact:true}).click();await expect(page.locator('.dictation-translation')).toContainText('Tôi dậy sớm');await expect(page.getByRole('button',{name:'Câu 1/10',exact:true})).toBeVisible();
 await input.press('Enter');await expect(page.getByRole('button',{name:'Câu 2/10',exact:true})).toBeVisible();await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);
 await input.press('Control+Enter');await expect.poll(()=>calls(page)).toEqual(['The sky is blue.']);await page.keyboard.press('Escape');await input.press('Meta+Enter');await expect.poll(async()=>(await calls(page)).length).toBe(2);
});

test('Dictation automation opts in separately, persists, disables pending playback and never speaks retroactively',async({page})=>{
 await setup(page);await sample(page);await options(page);await toggle(page,'Tự chuyển khi trả lời đúng',true);await page.getByRole('button',{name:'Xong',exact:true}).click();
 const input=page.getByLabel('Your dictation answer');await input.fill('I wake up early today.');await input.press('Enter');await expect(page.getByRole('button',{name:'Câu 2/10',exact:true})).toBeVisible();await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);
 await options(page);await toggle(page,'Tự chuyển khi trả lời đúng',false);await toggle(page,'Tự đọc câu mới sau 1 giây',true);await page.getByRole('button',{name:'Xong',exact:true}).click();await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);
 await input.fill('The sky is blue.');await input.press('Enter');await expect(page.getByRole('button',{name:'Câu tiếp',exact:true})).toBeVisible();await input.press('Enter');await expect.poll(()=>calls(page)).toEqual(['I open my window.']);
 await input.fill('I open my window.');await input.press('Enter');await expect(page.getByRole('button',{name:'Câu tiếp',exact:true})).toBeVisible();await input.press('Enter');await options(page);await toggle(page,'Tự đọc câu mới sau 1 giây',false);await page.getByRole('button',{name:'Xong',exact:true}).click();await page.waitForTimeout(1250);expect(await calls(page)).toHaveLength(1);
 await page.reload();await options(page);await expect(page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true})).not.toBeChecked();await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).not.toBeChecked();
});

for(const type of ['connected_speech','speed_listener'])test(`Skills ${type}: default silent transitions, shared opt-in and shortcut`,async({page})=>{
 await setup(page);await page.goto(`/skills/training?type=${type}&level=A1`);await expect(page.locator(`[data-exercise-type="${type}"]`)).toBeVisible();await options(page);await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).not.toBeChecked();await page.keyboard.press('Escape');
 const first=await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});const rows=await new Promise<{kind:string;value:{items:{answer:string}[]}}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.find(r=>r.kind==='skillContents')!.value.items[0]});
 if(type==='connected_speech')await page.locator('#lesson-answer').fill(first.answer);else await page.locator('.lesson-options button').first().click();await page.getByRole('button',{name:/^Kiểm tra( câu trả lời)?$/}).click();await page.getByRole('button',{name:/^Câu tiếp( theo)?$/}).click();await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);
 await page.keyboard.press('Control+Enter');await expect.poll(async()=>(await calls(page)).length).toBe(1);await options(page);await toggle(page,'Tự đọc câu mới sau 1 giây',true);await page.keyboard.press('Escape');await page.waitForTimeout(1250);expect(await calls(page)).toHaveLength(1);await page.reload();await options(page);await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).toBeChecked();expect(await calls(page)).toEqual([]);
});

test('expanded listening settings fit responsive themes and zoom with keyboard focus',async({page},info)=>{
 await setup(page);await sample(page);await options(page);
 for(const width of [320,390,430,768,1280])for(const theme of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:844});await page.evaluate(t=>{document.documentElement.dataset.palette=t==='night'?'sunshine':t;document.documentElement.dataset.theme=t==='night'?'dark':'light'},theme);
  const dialog=page.getByRole('dialog');expect(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);await page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true}).scrollIntoViewIfNeeded();
 }
 await page.setViewportSize({width:390,height:844});await page.getByRole('switch',{name:'Tự chuyển khi trả lời đúng',exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('dictation-options.png')});
 await page.setViewportSize({width:640,height:450});await page.evaluate(()=>document.documentElement.style.zoom='2');await page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true}).focus();await page.keyboard.press('Tab');expect(await page.evaluate(()=>getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none');expect(await page.getByRole('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('options-zoom.png')});await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.evaluate(()=>document.documentElement.style.zoom='1');await page.goto('/skills/training?type=connected_speech&level=A1');await options(page);await page.setViewportSize({width:320,height:720});expect(await page.getByRole('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);await page.screenshot({path:info.outputPath('skills-options.png')});
});

test('diagnostic defaults to silent next question and exposes the shared opt-in',async({page})=>{
 await setup(page);await page.goto('/skills/assessment');await page.getByRole('checkbox').check();await seedLegacyAssessment(page);await expect(page.locator('.assessment-listening')).toBeVisible();
 const answer=async()=>{const choices=page.getByRole('group',{name:'Chọn đáp án'});if(await choices.count())await choices.getByRole('button').first().click();else await page.getByLabel('Câu bạn nghe được').fill('Synthetic response.');await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click()};
 await answer();await expect(page.getByText(/· câu 2\./)).toBeVisible();await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);await options(page);await expect(page.getByRole('switch',{name:'Tự đọc câu mới sau 1 giây',exact:true})).not.toBeChecked();await toggle(page,'Tự đọc câu mới sau 1 giây',true);await page.keyboard.press('Escape');await page.waitForTimeout(1250);expect(await calls(page)).toEqual([]);
 await answer();await expect.poll(async()=>(await calls(page)).length).toBe(1);await page.keyboard.press('Escape');await page.keyboard.press('Meta+Enter');await expect.poll(async()=>(await calls(page)).length).toBe(2);
});
