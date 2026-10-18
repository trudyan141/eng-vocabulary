import {test,expect} from '@playwright/test';
import {BANK} from '../../src/lib/learning/diagnostic';
import type {Assessment} from '../../src/lib/learning/types';
import {selectEdgeVoice,wav} from './edge-audio-fixture';
import {splitSpeechText} from '../../src/services/tts/chunks';

test('in-progress v3 keeps its current audio and progresses to situation-specific v6 audio after submit',async({page})=>{
 await page.goto('/skills/assessment');await selectEdgeVoice(page);
 const item=BANK.find(i=>i.id==='authored-placement-3-form-1:B1:0:gist')!;
 const a:Assessment={id:'synthetic-variety-upgrade',schemaVersion:1,createdAt:1,updatedAt:1,bankVersion:'authored-placement-3-form-1',algorithmVersion:'coverage-band-2',startLevel:'B1',state:'draft',step:'listening',currentItemId:item.id,responses:[],speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null};
 await page.evaluate(async value=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  await new Promise<void>(resolve=>{const tx=db.transaction('cloudEntities','readwrite');tx.objectStore('cloudEntities').put({id:JSON.stringify(['guest','skillAssessments',value.id]),scope:'guest',kind:'skillAssessments',key:value.id,value,revision:0,localVersion:1,deleted:false,updatedAt:1});tx.oncomplete=()=>resolve()});db.close();
 },a);
 const requests:string[]=[];
 await page.route('**/api/tts/edge',async route=>{requests.push(route.request().postDataJSON().text);await route.fulfill({contentType:'audio/wav',body:wav()})});
 await page.goto('/skills/assessment/listening?assessmentId='+a.id);
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 await expect.poll(()=>requests.join('')).toBe(item.script);
 await page.getByRole('button',{name:item.answer}).click();await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();
 const read=()=>page.evaluate(async id=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  const row=await new Promise<{value:Assessment}>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').get(JSON.stringify(['guest','skillAssessments',id]));r.onsuccess=()=>resolve(r.result)});db.close();return row.value;
 },a.id);
 await expect.poll(async()=>(await read()).responses.length).toBe(1);
 const saved=await read();expect(saved.bankVersion).toBe(a.bankVersion);expect(saved.selectionBankVersion).toBe('authored-placement-6-form-1');
 expect(saved.responses[0]).toMatchObject({itemId:item.id,correct:true,response:item.answer});
 const next=BANK.find(i=>i.id===saved.currentItemId)!;expect(next.id).toMatch(/^authored-placement-6-/);
 expect(next.script).not.toContain('Some members still prefer a different plan.');
 await page.reload();await expect(page.locator('.club-panel h2')).toHaveText(next.prompt);
 const previousRequests=requests.length;
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 await expect.poll(()=>requests.slice(previousRequests)).toEqual(splitSpeechText(next.script));
 await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','playing');
 await page.getByRole('button',{name:'Dừng nghe',exact:true}).click();
 expect((await read()).responses).toEqual(saved.responses);expect((await read()).currentItemId).toBe(next.id);
});
