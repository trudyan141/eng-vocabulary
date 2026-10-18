import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect,type Page} from '@playwright/test';
import {fixture,start,send,saved} from './speaking-fixture';
async function records(page:Page,kind:string){return page.evaluate(async kind=>{
 const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
 const rows=await new Promise<{kind:string;key:string;value:Record<string,unknown>}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.filter(r=>r.kind===kind);
},kind)}
async function dictation(page:Page){await page.goto('/listening/daily-dictation');await page.getByRole('button',{name:'Tạo theo trình độ',exact:true}).click();await page.getByRole('button',{name:/^A quiet morning.*A1.*10 câu$/}).click();await expect(page.getByLabel('Your dictation answer')).toBeVisible()}
test('Dictation typing and blur do not write; Check saves and reload restores the submitted answer',async({page})=>{
 await dictation(page);const before=(await records(page,'local')).find(r=>r.key.startsWith('dictation_sessions_'))!.value;
 const input=page.getByLabel('Your dictation answer');await input.pressSequentially('Synthetic unsent answer.',{delay:40});await input.blur();await page.waitForTimeout(900);
 const after=(await records(page,'local')).find(r=>r.key.startsWith('dictation_sessions_'))!.value;
 expect(after.revision).toBe(before.revision);
 await page.getByRole('button',{name:'Gợi ý',exact:true}).click();const helped=(await records(page,'local')).find(r=>r.key.startsWith('dictation_sessions_'))!.value;expect((helped.learning as {drafts:Record<string,string>}).drafts['0']||'').toBe('');
 await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await expect(page.locator('.dictation-feedback')).toBeVisible();
 const submitted=(await records(page,'local')).find(r=>r.key.startsWith('dictation_sessions_'))!.value;
 expect((submitted.learning as {drafts:Record<string,string>}).drafts['0']).toBe('Synthetic unsent answer.');
 await input.fill('Replacement not submitted');await page.reload();await expect(page.getByLabel('Your dictation answer')).toHaveValue('Synthetic unsent answer.');
});

for(const type of ['connected_speech','speed_listener'])test(`Skills ${type}: input stays in memory until Check`,async({page})=>{
 await page.goto(`/skills/training?type=${type}&level=A1`);await expect(page.locator(`[data-exercise-type="${type}"]`)).toBeVisible();
 const before=(await records(page,'skillCheckpoints'))[0].value;
 if(type==='connected_speech')await page.locator('#lesson-answer').pressSequentially('Synthetic typed answer',{delay:35});
 else await page.getByRole('group',{name:'Chọn câu trả lời'}).getByRole('button').first().click();
 await page.locator('h1').click();await page.waitForTimeout(1100);
 const after=(await records(page,'skillCheckpoints'))[0].value;expect(after.epoch).toBe(before.epoch);expect(after.draft).toBe(before.draft);expect(after.choice).toBe(before.choice);
 await page.getByRole('button',{name:/^Kiểm tra( câu trả lời)?$/}).click();await expect(page.locator('.lesson-feedback,.dictation-feedback').first()).toBeVisible();
 const submitted=(await records(page,'skillCheckpoints'))[0].value;expect((submitted.answers as unknown[]).length).toBe(1);
 if(type==='connected_speech')expect(submitted.draft).toBe('Synthetic typed answer');else expect(submitted.choice).toBe(0);
 await page.reload();await expect(page.locator(`[data-exercise-type="${type}"]`)).toBeVisible();
 if(type==='connected_speech')await expect(page.locator('#lesson-answer')).toHaveValue('Synthetic typed answer');
});

test('Reading quiz selection and cloze typing save only with their submit buttons',async({page})=>{
 await page.goto('/reading/practice-reading');await page.getByRole('button',{name:/A Garden for Everyone Bài mẫu/}).click();await page.getByRole('button',{name:'Hiểu bài',exact:true}).click();
 const before=(await records(page,'readingLearning'))[0].value;
 await page.getByRole('radio',{name:'Mai wants to sell vegetables.',exact:true}).check();await page.waitForTimeout(750);
 const selected=(await records(page,'readingLearning'))[0].value;
 expect((selected.sessions as {draftAnswers:unknown}[])[0].draftAnswers).toEqual((before.sessions as {draftAnswers:unknown}[])[0].draftAnswers);
 await page.getByRole('button',{name:'Trả lời',exact:true}).click();await expect(page.getByText('Cần xem lại',{exact:true})).toBeVisible();
 expect(((await records(page,'readingLearning'))[0].value.sessions as {answerEvents:unknown[]}[])[0].answerEvents).toHaveLength(1);
 await page.getByRole('button',{name:'Đọc',exact:true}).click();await page.getByTitle('Toggle Exercise Mode',{exact:true}).click();const input=page.getByRole('textbox',{name:'Từ còn thiếu 1',exact:true});await input.fill('wrong');await input.blur();await page.waitForTimeout(750);
 const typed=(await records(page,'readingLearning'))[0].value;expect((typed.sessions as {clozeDraft?:unknown}[])[0].clozeDraft).toBeUndefined();
 await page.getByRole('button',{name:'Kiểm tra từ',exact:true}).click();await expect(page.getByText(/Đúng 0\/3 từ/)).toBeVisible();
 const checked=(await records(page,'readingLearning'))[0].value;expect((checked.sessions as {clozeDraft:{checked:boolean;answers:Record<string,string>}}[])[0].clozeDraft.checked).toBe(true);
});

test('Diagnostic Speaking typing is transient; submitting persists the confirmed text',async({page})=>{
 const id=await seedLegacyAssessment(page,undefined,{step:'speaking'});
 await page.goto(`/skills/assessment/speaking?assessmentId=${id}`);const input=page.getByLabel('Câu trả lời / transcript có thể chỉnh sửa', {exact:true});await expect(input).toBeVisible();
 const before=(await records(page,'skillAssessments'))[0].value;await input.pressSequentially('Synthetic confirmed speaking answer.',{delay:30});await input.blur();await page.waitForTimeout(900);
 expect((await records(page,'skillAssessments'))[0].value.speakingDraft).toBe(before.speakingDraft);
 await page.getByRole('button',{name:'Lưu bài & xem kết quả nghe',exact:true}).click();await expect(page).toHaveURL(/assessment\/results/);
 expect((await records(page,'skillAssessments'))[0].value.speakingDraft).toBe('Synthetic confirmed speaking answer.');
});

for(const mode of ['Roleplay','Opinions','Your questions'])test(`Speaking ${mode}: typing and metadata saves exclude unsent draft; Send persists the answer`,async({page})=>{
 await fixture(page);await start(page,mode);const initial=(await records(page,'local')).find(r=>r.key.startsWith('roleplay_session_'))!.value;
 const input=page.getByLabel('Your speaking response');await input.pressSequentially('Synthetic message not sent yet.',{delay:30});await input.blur();await page.waitForTimeout(850);
 const after=(await records(page,'local')).find(r=>r.key.startsWith('roleplay_session_'))!.value;expect(after.revision).toBe(initial.revision);
 // An explicit hint persists assistance, but must never persist the unfinished message.
 await page.getByRole('button',{name:'Mở gợi ý',exact:true}).click();await expect(page.locator('.sp-hints')).toBeVisible();await saved(page);await page.waitForTimeout(700);
 const hinted=(await records(page,'local')).find(r=>r.key.startsWith('roleplay_session_'))!.value;
 expect((hinted.learning as {questions:{draft:string}[]}).questions[0].draft).toBe('');await expect(input).toHaveValue('Synthetic message not sent yet.');
 await send(page,'Synthetic message submitted.');await input.fill('Replacement that is not submitted.');await page.reload();await expect(input).toHaveValue('');await expect(page.locator('.sp-attempt').first()).toContainText('Synthetic message submitted.');
});

test('Shadowing retell note saves only with Save note',async({page})=>{
 await page.goto('/speaking/shadowing?level=A2');await page.getByRole('button',{name:/Một ngày học cùng bạn/}).click();await expect(page.locator('.shadow-lesson')).toBeVisible();
 await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});
  await new Promise<void>(resolve=>{const tx=db.transaction('cloudEntities','readwrite'),store=tx.objectStore('cloudEntities'),r=store.getAll();r.onsuccess=()=>{const row=r.result.find((r:{kind:string})=>r.kind==='skillCheckpoints');row.value.shadowing.phase='compare';store.put(row)};tx.oncomplete=()=>resolve()});db.close();
 });
 await page.reload();await page.getByRole('button',{name:'Thử nói lại ý bằng lời mình',exact:true}).click();const input=page.getByLabel('Ghi chú kể lại ý',{exact:true});await input.fill('Synthetic retell note.');await input.blur();await page.waitForTimeout(800);
 const before=(await records(page,'skillCheckpoints'))[0].value;expect(before.answers).toEqual([]);
 await page.getByRole('button',{name:'Lưu ghi chú',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 const after=(await records(page,'skillCheckpoints'))[0].value;expect((after.answers as {shadowing:{retell:string}}[])[0].shadowing.retell).toBe('Synthetic retell note.');
});

test('News exercise mode saves its snapshot only on Check',async({page})=>{
 const article={id:'news-submit-fixture',title:'A synthetic article for practice',description:'A public fixture summary',content:'A garden helps neighbours learn together.\n\nThey share seeds every Sunday. The community garden welcomes visitors and creates opportunities for learning.',link:'https://example.com/submit-fixture',source:'Fixture News',sourceId:'f',pubDate:'2026-10-17T00:00:00Z'};
 await page.route('**/api/news?**',r=>r.fulfill({json:{success:true,articles:[article]}}));await page.route('**/api/news/article?**',r=>r.fulfill({json:{success:true,article}}));
 await page.goto(`/reading/today-news?article=${encodeURIComponent(article.link)}`);await expect(page.getByRole('button',{name:'Đánh dấu đọc xong',exact:true})).toBeVisible({timeout:15000});await expect(page.locator('.reader-content')).toContainText('They share seeds every Sunday.');
 await page.getByTitle('Toggle Exercise Mode',{exact:true}).click();await page.waitForTimeout(900);
 expect(await records(page,'practice')).toHaveLength(0);
 await page.getByRole('button',{name:/Check Answers/}).click();await expect.poll(async()=>(await records(page,'practice')).length).toBe(1);
 const stored=(await records(page,'practice'))[0].value;expect((stored.data as {results:boolean}).results).toBe(true);
});

test('Dictation failed Check keeps input and retries without a false saved result',async({page})=>{
 await dictation(page);const input=page.getByLabel('Your dictation answer');await input.fill('Synthetic answer retained after failure.');
 await page.evaluate(()=>{const original=IDBObjectStore.prototype.put;Object.assign(window,{failDictationSave:true});IDBObjectStore.prototype.put=function(row,key){if(this.name==='cloudEntities'&&row.kind==='local'&&row.key.startsWith('dictation_sessions_')&&(window as unknown as {failDictationSave:boolean}).failDictationSave)throw new DOMException('Synthetic quota','QuotaExceededError');return original.call(this,row,key)}});
 await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await expect(page.locator('.practice-notice[role=alert]')).toBeVisible();await expect(input).toHaveValue('Synthetic answer retained after failure.');await expect(page.locator('.dictation-feedback')).toHaveCount(0);
 await page.evaluate(()=>Object.assign(window,{failDictationSave:false}));await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await expect(page.locator('.dictation-feedback')).toBeVisible();
 const submitted=(await records(page,'local')).find(r=>r.key.startsWith('dictation_sessions_'))!.value;expect((submitted.learning as {drafts:Record<string,string>}).drafts['0']).toBe('Synthetic answer retained after failure.');
});
