import {test,expect} from '@playwright/test';
import {FORM_ITEMS} from '../../src/lib/learning/diagnostic-forms';
import {splitSpeechText} from '../../src/services/tts/chunks';
import {clip,hash,installProbe} from './assessment-audio-fixture';
import {selectEdgeVoice} from './edge-audio-fixture';
import type {Assessment} from '../../src/lib/learning/types';

test('all 180 current passages render their own question and play exactly their complete audio bytes',async({page},info)=>{
 test.setTimeout(300000);
 const tags=['gist','detail','connected','context'];
 const passages=FORM_ITEMS.filter(i=>i.tag==='gist').map((item,n)=>FORM_ITEMS.find(candidate=>candidate.id===item.id.replace(/:gist$/,':'+tags[n%4]))!);
 expect(passages).toHaveLength(180);expect(new Set(passages.map(i=>i.script)).size).toBe(180);
 await installProbe(page);await page.goto('/skills/assessment');await selectEdgeVoice(page);
 const values:Assessment[]=passages.map((item,n)=>({id:'synthetic-all-audio-'+n,schemaVersion:1,createdAt:1,updatedAt:1,bankVersion:item.id.split(':')[0],algorithmVersion:'coverage-band-2',state:'draft',step:'listening',startLevel:item.level,currentItemId:item.id,responses:[],speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null}));
 await page.evaluate(async rows=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction('cloudEntities','readwrite');for(const value of rows)tx.objectStore('cloudEntities').put({id:JSON.stringify(['guest','skillAssessments',value.id]),scope:'guest',kind:'skillAssessments',key:value.id,value,revision:0,localVersion:1,deleted:false,updatedAt:1});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close();
 },values);
 const requests:string[]=[];
 await page.route('**/api/tts/edge',async route=>{
  const body=route.request().postDataJSON();expect(body.voiceId).toBe('en-US-EmmaNeural');expect(body.speed).toBe(1);
  requests.push(body.text);await route.fulfill({contentType:'audio/wav',body:clip(body.text,body.speed)});
 });
 const rows:{itemId:string;chunks:number;apiRequests:number;audioHashes:string[]}[]=[];
 for(let n=0;n<passages.length;n++){
  const item=passages[n],before=requests.length;
  await page.goto('/skills/assessment/listening?assessmentId='+values[n].id);
  await expect(page.locator('.club-panel h2')).toHaveText(item.prompt);
  await expect(page.locator('.lesson-options button')).toHaveText(item.options.map((option,index)=>`${String.fromCharCode(65+index)}. ${option}`));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page.locator('.floating-pami')).toBeHidden();
  await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
  const chunks=splitSpeechText(item.script),expected=chunks.map(text=>hash(clip(text,1)));
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {__assessmentAudio:{hashes:string[]}}).__assessmentAudio.hashes)).toEqual(expected);
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
  for(const text of requests.slice(before))expect(chunks).toContain(text);
  rows.push({itemId:item.id,chunks:chunks.length,apiRequests:requests.length-before,audioHashes:expected});
 }
 await info.attach('all-passage-audio-alignment',{body:JSON.stringify({count:rows.length,rows,limits:'Distinct synthetic WAV fixtures prove script/chunk/cache/playback identity; not live Edge speech transcription.'},null,2),contentType:'application/json'});
});
