import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect,type Page} from '@playwright/test';
import {BANK} from '../../src/lib/learning/diagnostic';
import {FORM_ITEMS,V5_ITEMS} from '../../src/lib/learning/diagnostic-forms';
import type {Assessment} from '../../src/lib/learning/types';
async function stored(page:Page,id:string):Promise<Assessment>{return page.evaluate(async id=>{
 const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
 const rows=await new Promise<{kind:string;key:string;value:Assessment}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.find(r=>r.kind==='skillAssessments'&&r.key===id)!.value;
},id)}
async function seed(page:Page,itemId:string){return seedLegacyAssessment(page,itemId)}

test('four choices A–D are full-width rows across themes, viewport sizes and zoom; each can be selected and key persists',async({page},info)=>{
 const item=FORM_ITEMS.find(i=>i.level==='B1'&&i.tag==='gist'&&i.id.includes('-form-2:'))!;const id=await seed(page,item.id);
 const choices=page.getByRole('group',{name:'Chọn đáp án'}).getByRole('button');await expect(choices).toHaveCount(4);await expect(choices).toHaveText(item.options.map((o,i)=>`${String.fromCharCode(65+i)}. ${o}`));
 for(const width of [320,390,430,768,1280])for(const theme of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:900});await page.evaluate(theme=>{document.documentElement.dataset.palette=theme==='night'?'sunshine':theme;document.documentElement.dataset.theme=theme==='night'?'dark':'light'},theme);
  const rects=await choices.evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,overflow:e.scrollWidth>e.clientWidth+1}}));
  for(let i=0;i<4;i++){expect(rects[i].overflow).toBe(false);expect(Math.abs(rects[i].x-rects[0].x)).toBeLessThan(1);expect(Math.abs(rects[i].w-rects[0].w)).toBeLessThan(1);expect(rects[i].h).toBeGreaterThanOrEqual(44);if(i)expect(rects[i].y).toBeGreaterThanOrEqual(rects[i-1].y+rects[i-1].h)}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.setViewportSize({width:1280,height:900});await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='sunshine'});await page.screenshot({path:info.outputPath('choices-desktop.png')});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:info.outputPath('choices-mobile.png')});
 await page.setViewportSize({width:640,height:450});await page.evaluate(()=>document.documentElement.style.zoom='2');await choices.last().scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.screenshot({path:info.outputPath('choices-zoom.png')});await page.evaluate(()=>document.documentElement.style.zoom='1');
 for(let i=0;i<4;i++){await choices.nth(i).click();await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');expect(await choices.evaluateAll(nodes=>nodes.filter(e=>e.getAttribute('aria-pressed')==='true').length)).toBe(1);expect((await stored(page,id)).responses).toHaveLength(0)}
 await choices.nth(item.options.indexOf(item.answer)).focus();await page.keyboard.press('Tab');expect(await page.evaluate(()=>getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none');
 await choices.nth(item.options.indexOf(item.answer)).click();await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();await expect.poll(async()=>(await stored(page,id)).responses.length).toBe(1);const saved=await stored(page,id);expect(saved.responses[0]).toMatchObject({itemId:item.id,response:item.answer,correct:true});expect(saved.bankVersion).toContain('-6-');await page.reload();expect((await stored(page,id)).currentItemId).toBe(saved.currentItemId);
});
test('frozen v5 question retains its original three choices until submission; next question uses four',async({page})=>{
 const item=V5_ITEMS.find(i=>i.id==='authored-placement-5-form-1:B1:0:gist')!;const id=await seed(page,item.id);await expect(page.locator('.lesson-options button')).toHaveCount(3);await page.reload();await expect(page.locator('.lesson-options button')).toHaveCount(3);
 await page.getByRole('button',{name:item.answer}).click();await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();await expect(page.locator('.lesson-options button')).toHaveCount(4);const saved=await stored(page,id);expect(saved.bankVersion).toBe('authored-placement-5-form-1');expect(saved.selectionBankVersion).toBe('authored-placement-6-form-1');expect(saved.responses[0]).toMatchObject({itemId:item.id,response:item.answer,correct:true});expect(BANK.find(i=>i.id===saved.currentItemId)!.options).toHaveLength(4);
});
