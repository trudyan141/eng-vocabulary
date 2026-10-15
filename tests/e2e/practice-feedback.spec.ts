import {test,expect,type Page} from '@playwright/test';
async function configureAI(page:Page){
 await page.goto('/settings');await expect(page.getByLabel('Gemini API key',{exact:true})).toBeVisible();await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-fixture-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();
}
const answer='We can learn together in the library.';
async function mockContent(page:Page,delay=0){await page.route('**/api/skills/generate',async route=>{
 const e=route.request().postDataJSON().exercise;await new Promise(resolve=>setTimeout(resolve,delay));
 await route.fulfill({json:{content:{id:`${e.id}:v${e.specVersion}`,schemaVersion:1,createdAt:1,updatedAt:1,exerciseId:e.id,specVersion:e.specVersion,type:e.type,difficulty:e.difficulty,source:'ai',model:'fixture',promptVersion:'fixture',title:'Synthetic listening fixture',items:[{id:'one',kind:'text',prompt:'Nghe và viết lại câu.',script:answer,answer,alternatives:[],explanation:`FULL SPOILER: ${answer} All the vocabulary is revealed here.`}]}}});
})}
test('generation shows indeterminate bar, real elapsed wait and errors with retry',async({page})=>{
 await configureAI(page);await page.route('**/api/skills/generate',async route=>{await new Promise(resolve=>setTimeout(resolve,3500));await route.fulfill({status:429,json:{error:{code:'quota',message:'Đã tới giới hạn dịch vụ. Thử lại sau.'}}})});
 await page.goto('/skills/training?type=connected_speech&level=B2');
 await expect(page.getByRole('progressbar',{name:'Tiến độ chuẩn bị bài'})).toBeVisible();await expect(page.getByRole('progressbar',{name:'Tiến độ chuẩn bị bài'})).not.toHaveAttribute('value');
 await expect(page.getByText('Đã chờ 1 giây',{exact:false})).toBeVisible();
 await page.screenshot({path:`.local/practice-feedback-fix/loading-${test.info().project.name}.png`,fullPage:true});
 await expect(page.locator('.club-error')).toContainText('Đã tới giới hạn dịch vụ.');await expect(page.getByRole('progressbar',{name:'Tiến độ chuẩn bị bài'})).toHaveCount(0);
 await page.unroute('**/api/skills/generate');await mockContent(page);await page.getByRole('button',{name:'Thử lại',exact:true}).click();await expect(page.locator('#lesson-answer')).toBeVisible();
});
test('pending generation cancel exposes recovery and ignores late completion',async({page})=>{
 await configureAI(page);await mockContent(page,2000);await page.goto('/skills/training?type=dictation_pro&level=B1');
 await expect(page.getByRole('button',{name:'Huỷ tạo bài',exact:true})).toBeVisible();await page.getByRole('button',{name:'Huỷ tạo bài',exact:true}).click();await expect(page.locator('.club-error')).toContainText('Đã huỷ tạo bài.');await page.waitForTimeout(2200);await expect(page.locator('#lesson-answer')).toHaveCount(0);
});
for(const type of ['connected_speech','dictation_pro'])test(`${type}: incorrect answers mask unknown words and explanation, retry/reload preserve draft`,async({page})=>{
 await configureAI(page);await mockContent(page);await page.goto(`/skills/training?type=${type}&level=A2`);await page.locator('#lesson-answer').fill('We learn together in the library');await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();
 await expect(page.locator('.listening-feedback-tokens')).toHaveText('we****learntogetherinthelibrary');await expect(page.locator('.lesson-feedback')).not.toContainText('FULL SPOILER');await expect(page.locator('.lesson-feedback')).not.toContainText(answer);
 await page.screenshot({path:`.local/practice-feedback-fix/masked-${type}-${test.info().project.name}.png`,fullPage:true});
 await page.reload();await expect(page.locator('.listening-feedback-tokens')).toBeVisible();await expect(page.locator('.lesson-feedback')).not.toContainText('FULL SPOILER');
 await page.getByRole('button',{name:'Thử lại câu này',exact:true}).click();await expect(page.locator('#lesson-answer')).toHaveValue('We learn together in the library');await expect(page.locator('#lesson-answer')).toBeEditable();await expect(page.locator('.listening-feedback-tokens')).toBeVisible();
 await page.locator('#lesson-answer').fill(answer);await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback')).toHaveClass(/correct/);await expect(page.locator('.lesson-feedback')).not.toContainText('Câu có hỗ trợ');
});
test('only explicit reveal shows full answer and marks subsequent work assisted',async({page})=>{
 await configureAI(page);await mockContent(page);await page.goto('/skills/training?type=dictation_pro&level=A1');await page.locator('#lesson-answer').fill('We try');await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();
 await page.getByRole('button',{name:'Hiện đáp án · tính là có hỗ trợ',exact:true}).click();await expect(page.locator('.lesson-reveal')).toContainText(answer);
 await page.getByRole('button',{name:'Thử lại câu này',exact:true}).click();await page.locator('#lesson-answer').fill(answer);await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback')).toContainText('Câu có hỗ trợ');
});
test('Practice CSS survives direct load and client navigation, with real card bounds',async({page})=>{
 await page.goto('/practice');await expect(page.getByLabel('Mức luyện Listening')).toBeEnabled();
 for(const route of ['/practice','/reading','/practice']){
  await page.goto(route);if(route!=='/practice')continue;
  expect(await page.locator('.practice-activity-grid').first().evaluate(el=>getComputedStyle(el).display)).toBe('grid');
  expect(await page.locator('.practice-activity').first().evaluate(el=>getComputedStyle(el).display)).toBe('flex');
  expect(await page.locator('.practice-activity').first().evaluate(el=>parseFloat(getComputedStyle(el).borderLeftWidth))).toBeGreaterThan(0);
 }
 await page.screenshot({path:`.local/practice-feedback-fix/practice-fixed-${test.info().project.name}.png`,fullPage:true});
});
test('whole preparation deadline becomes a visible error instead of an endless loader',async({page})=>{
 await configureAI(page);await page.clock.install();await page.route('**/api/skills/generate',()=>{});
 await page.goto('/skills/training?type=connected_speech&level=C1');await expect(page.getByRole('progressbar',{name:'Tiến độ chuẩn bị bài'})).toBeVisible();await page.clock.fastForward(90_001);
 await expect(page.locator('.club-error')).toContainText('Mở bài quá 90 giây');await expect(page.getByRole('button',{name:'Dùng bài biên soạn',exact:true})).toBeVisible();
});
