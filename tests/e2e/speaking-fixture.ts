import { expect, type Page } from '@playwright/test';
export const scenario = {title:'Synthetic airport',context:'Check in for a flight.',userRole:'Passenger',aiRole:'Agent',objectives:[{id:'destination',description:'State your destination'},{id:'passport',description:'Present your passport'}],rules:{tone:'friendly',maxUserSentences:3,aiResponseLength:'short'}};
export const feedback = (answer:string) => ({source:'text',rubric:'speaking-text-v3',model:'synthetic',assessedAt:1,quality:'sufficient',strength:'Clear idea.',improvement:'Use a complete sentence.',rewrite:'I am flying to London.',upgrade:{fromLevel:'A1',toLevel:'A2',text:'I would like to check in for my flight to London.',why:'A polite complete sentence.'},criteria:['Relevance','Organisation','Vocabulary','Grammar'].map(name=>({name,score:3,evidence:answer,advice:'Use a complete sentence.'})),acoustic:{score:null,reason:'Text only'}});
export async function fixture(page:Page) {
 await page.addInitScript(()=>{Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true});window.speechSynthesis.speak=()=>{};});
 await page.route('**/api/roleplay',r=>r.fulfill({json:{scenario,aiMessage:'Where are you flying?',question:'Why learn English?',topic:'Learning',suggestions:[]}}));
 await page.route('**/api/speaking-coach',r=>{const b=r.request().postDataJSON();return r.fulfill({json:b.action==='feedback'?{feedback:feedback(b.answer)}:b.action==='hints'?{suggestions:['A clear first reply.','Another possible reply.','A third useful reply.']}:{aiMessage:'May I have your passport?',suggestions:[],objectiveIds:['destination','destination','unknown']}})});
 await page.goto('/speaking/roleplay?new=1');
}
export async function saved(page:Page){await expect(page.locator('.sp-lesson')).toHaveAttribute('data-save-state','saved');}
export async function start(page:Page,mode='Roleplay',prompt='Synthetic travel practice'){
 await page.getByRole('button',{name:mode,exact:true}).click();await page.getByLabel('Speaking scenario or questions').fill(prompt);await page.getByRole('button',{name:'Start speaking practice',exact:true}).click();await expect(page.getByLabel('Your speaking response')).toBeVisible();await saved(page);
}
export async function send(page:Page,text='I am flying to London today.'){
 await page.getByLabel('Your speaking response').fill(text);await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.locator('.sp-attempt').last().getByText('May I have your passport?',{exact:true})).toBeVisible();await saved(page);
}
export async function finish(page:Page){await page.getByLabel('Your speaking response').fill('End this conversation');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();await saved(page);}
export async function storedSpeaking(page:Page) {
 const id=new URL(page.url()).searchParams.get('session');
 return page.evaluate(async id=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  const rows=await new Promise<{kind:string;key:string;value:import('../../src/lib/speaking-learning').SpeakingSession}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();
  return rows.find(r=>r.kind==='local'&&(id?r.key===`roleplay_session_${id}`:r.key.startsWith('roleplay_session_')))!.value;
 },id);
}
