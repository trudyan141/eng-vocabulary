import {test,expect,type Page} from '@playwright/test';
import {seedPracticeHistory} from './fixtures/practice-history';

async function item(page:Page){return page.evaluate(async()=>{
 const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
 const rows=await new Promise<{kind:string;value:{items:{script:string;answer:string;correctIndex:number}[]}}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.find(r=>r.kind==='skillContents')!.value.items[0];
})}
const scriptButton=(page:Page)=>page.getByRole('button',{name:'Xem lời thoại',exact:true});
async function review(page:Page,script:string){
 await scriptButton(page).click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog').locator('[lang=en]')).toHaveText(script);
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(scriptButton(page)).toBeFocused();
}
for(const type of ['speed_listener','vocab_in_context','connected_speech','dictation_pro'])test(`${type}: script unlocks only after a finished answer, survives reload and resets on next`,async({page})=>{
 await page.goto(`/skills/training?type=${type}&level=C1`);await expect(page.locator('.lesson-player')).toBeVisible();const first=await item(page);
 await expect(scriptButton(page)).toHaveCount(0);
 if(type==='speed_listener'||type==='vocab_in_context'){
  await expect(page.getByText(first.script,{exact:true})).toHaveCount(0);
  await page.locator('.lesson-option-choice').nth((first.correctIndex+1)%3).click();await expect(scriptButton(page)).toHaveCount(0);
  await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback.incorrect')).toBeVisible();
 }else{
  await page.locator('#lesson-answer').fill('An incorrect answer.');await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await expect(page.locator('.dictation-feedback')).toBeVisible();await expect(scriptButton(page)).toHaveCount(0);
  await page.locator('#lesson-answer').fill(first.answer);await expect(scriptButton(page)).toHaveCount(0);await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();
 }
 await review(page,first.script);await page.locator('.lesson-player').screenshot({path:test.info().outputPath(`${type}-script-action.png`)});await page.reload();await review(page,first.script);
 await page.getByRole('button',{name:type==='speed_listener'||type==='vocab_in_context'?'Câu tiếp theo':'Câu tiếp',exact:true}).click();await expect(scriptButton(page)).toHaveCount(0);await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('Dictation script popup: completed sentence, focus, themes, long text, viewport and zoom',async({page},info)=>{
 await page.goto('/listening/daily-dictation');await page.getByRole('button',{name:'Tạo theo trình độ',exact:true}).click();await page.getByRole('button',{name:/^A quiet morning.*A1.*10 câu$/}).click();
 const answer=page.getByLabel('Your dictation answer');await expect(answer).toBeVisible();await expect(scriptButton(page)).toHaveCount(0);
 await answer.fill('Wrong answer.');await answer.press('Enter');await expect(page.locator('.dictation-feedback')).toBeVisible();await expect(scriptButton(page)).toHaveCount(0);
 await answer.fill('I wake up early today.');await answer.press('Enter');await expect(scriptButton(page)).toBeVisible();await review(page,'I wake up early today.');await page.reload();await review(page,'I wake up early today.');
 await scriptButton(page).click();
 for(const width of [320,390,430,768,1280])for(const theme of ['sunshine','sakura','mint','night'])for(const zoom of ['1','2']){
  await page.setViewportSize({width,height:900});await page.evaluate(({theme,zoom})=>{document.documentElement.dataset.palette=theme==='night'?'sunshine':theme;document.documentElement.dataset.theme=theme==='night'?'dark':'light';document.documentElement.style.zoom=zoom},{theme,zoom});
  const geometry=await page.getByRole('dialog').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,overflow:el.scrollWidth>el.clientWidth+1}});
  expect(geometry.left).toBeGreaterThanOrEqual(0);expect(geometry.right).toBeLessThanOrEqual(geometry.width+1);expect(geometry.top).toBeGreaterThanOrEqual(0);expect(geometry.bottom).toBeLessThanOrEqual(geometry.height+1);expect(geometry.overflow).toBe(false);
 }
 await page.evaluate(()=>{document.documentElement.style.zoom='1'});await page.setViewportSize({width:390,height:844});await page.screenshot({path:info.outputPath('script-night-mobile.png')});
 await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='sunshine'});await page.screenshot({path:info.outputPath('script-sunshine-mobile.png')});
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Câu tiếp',exact:true}).click();await expect(scriptButton(page)).toHaveCount(0);
});

test('YouTube Dictation shares the post-answer script action',async({page})=>{
 await seedPracticeHistory(page);await page.goto('/listening/daily-dictation?session=ui-dictation-11');
 const answer=page.getByLabel('Your dictation answer');await expect(answer).toBeVisible();await expect(scriptButton(page)).toHaveCount(0);
 await answer.fill('Hello world.');await answer.press('Enter');await review(page,'Hello world.');await page.reload();await review(page,'Hello world.');
 await page.getByRole('button',{name:'Câu tiếp',exact:true}).click();await expect(scriptButton(page)).toHaveCount(0);
});

test('completion reviews answered scripts and all-skipped completion has no script action',async({page})=>{
 await page.goto('/skills/training?type=speed_listener&level=A1');await expect(page.locator('.lesson-player')).toBeVisible();const first=await item(page);
 await page.locator('.lesson-option-choice').nth(first.correctIndex).click();await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await page.getByRole('button',{name:'Câu tiếp theo',exact:true}).click();
 await page.getByRole('button',{name:'Bỏ qua câu này · không tính đúng',exact:true}).click();await expect(page.getByRole('heading',{name:'Bạn đã hoàn thành buổi luyện!'})).toBeVisible();await review(page,`1. ${first.script}`);
 await page.getByRole('button',{name:'Luyện lại bài này',exact:true}).click();await expect(page.locator('.lesson-player')).toBeVisible();
 for(let n=0;n<2;n++)await page.getByRole('button',{name:'Bỏ qua câu này · không tính đúng',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Bạn đã hoàn thành buổi luyện!'})).toBeVisible();await expect(scriptButton(page)).toHaveCount(0);
});
