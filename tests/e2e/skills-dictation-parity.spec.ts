import {test,expect} from '@playwright/test';
test('Skills listening uses Dictation correction, editable retries and matching hints',async({page})=>{
 await page.goto('/skills/training?type=connected_speech&level=C1');await expect(page.locator('.lesson-dictation-panel')).toBeVisible();await expect(page.getByRole('button',{name:/Bỏ qua câu này/})).toHaveCount(0);await page.getByRole('button',{name:'Cách luyện & phím tắt',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('không có bỏ qua hoặc nhảy câu');await expect(page.getByRole('dialog')).toContainText('Ctrl/Cmd + Enter');await page.keyboard.press('Escape');
 const answer=await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  const rows=await new Promise<{kind:string;value:{items:{answer:string}[]}}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.find(r=>r.kind==='skillContents')!.value.items[0].answer;
 });
 const words=answer.split(/\s+/);await page.locator('#lesson-answer').fill(words.slice(0,3).join(' ')+' wrong '+words.slice(4).join(' '));
 await page.locator('#lesson-answer').press('Enter');await expect(page.locator('.dictation-feedback')).toBeVisible();
 await expect(page.locator('.dictation-alignment [data-word-status=hint]')).toHaveCount(1);await expect(page.locator('.dictation-alignment [data-word-status=correct]')).toHaveCount(3);
 await expect(page.locator('#lesson-answer')).toBeEditable();await expect(page.getByRole('button',{name:'Tạm dừng',exact:true})).toHaveCount(0);
 await page.locator('#lesson-answer').fill(words.slice(0,4).join(' '));await expect(page.locator('.dictation-feedback')).toHaveCount(0);await page.getByRole('button',{name:'Gợi ý',exact:true}).click();await expect(page.locator('.dictation-alignment [data-word-status=hint]')).toContainText(words[4].toLowerCase().replace(/[^\p{L}\p{N}']/gu,''));
 await page.locator('#lesson-answer').fill(answer);await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await expect(page.locator('.lesson-feedback.correct')).toBeVisible();await expect(page.getByText('Câu có hỗ trợ · không tính vào độ chính xác tự làm.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Câu tiếp',exact:true})).toBeEnabled();
 for(const width of [320,390,430,768,1280])for(const palette of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:900});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);expect(await page.locator('.lesson-dictation-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 }
 await page.setViewportSize({width:390,height:844});await page.locator('.lesson-dictation-actions').scrollIntoViewIfNeeded();await page.screenshot({path:test.info().outputPath('skills-listening-mobile.png')});
 await page.setViewportSize({width:640,height:450});await page.evaluate(()=>document.body.style.zoom='2');expect(await page.locator('.lesson-dictation-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
});

test('listening keyboard: Ctrl/Cmd Enter replays, Shift Enter adds a line, Enter checks, Escape stops',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {text:string;rate=1;pitch=1;volume=1;voice:unknown=null;lang='en-US';onstart:((e:Event)=>void)|null=null;onend:unknown=null;onerror:unknown=null;constructor(text:string){this.text=text}}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Fixture',voiceURI:'fixture',lang:'en-US',default:true,localService:true}],cancel:()=>{},speak:(u:SpeechSynthesisUtterance)=>queueMicrotask(()=>u.onstart?.(new Event('start') as SpeechSynthesisEvent))}});
 });
 await page.goto('/skills/training?type=dictation_pro&level=A2');const answer=page.locator('#lesson-answer'),player=page.locator('.lesson-player');await expect(answer).toBeVisible();await answer.fill('Line one');await answer.press('Shift+Enter');await expect(answer).toHaveValue('Line one\n');
 await answer.press('Control+Enter');await expect(player).toHaveAttribute('data-audio-state','playing');await expect(page.locator('.dictation-feedback')).toHaveCount(0);await answer.press('Escape');await expect(player).toHaveAttribute('data-audio-state','idle');
 await answer.press('Meta+Enter');await expect(player).toHaveAttribute('data-audio-state','playing');await answer.press('Escape');await expect(player).toHaveAttribute('data-audio-state','idle');
 await answer.press('Enter');await expect(page.locator('.dictation-feedback')).toBeVisible();await expect(answer).toHaveValue('Line one\n');await expect(page.getByRole('button',{name:/Bỏ qua câu này/})).toHaveCount(0);await expect(page.getByRole('button',{name:'Câu tiếp',exact:true})).toHaveCount(0);
});
