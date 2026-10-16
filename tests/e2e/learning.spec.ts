import {test,expect} from '@playwright/test';
const types=['speed_listener','connected_speech','dictation_pro','vocab_in_context','shadow_master','speaking_sprint_432','vocab_activator','forbidden_word','sentence_builder'];
for(const type of types)test(`${type}: real content, draft, grade, save, replay and restart`,async({page})=>{
 await page.goto(`/skills/training?type=${type}`);await expect(page.locator('[data-exercise-type]')).toHaveAttribute('data-exercise-type',type);await expect(page.getByText('Bài biên soạn · không phải AI cá nhân hoá')).toBeVisible();
 await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.club-error')).toContainText(/trả lời|Chọn/);
 let itemCount=0;
 while(!await page.getByRole('heading',{name:'Bạn đã hoàn thành buổi luyện!'}).count()){
  expect(itemCount++).toBeLessThan(5);const choices=page.locator('.lesson-options button');
  if(await choices.count())await choices.first().click();else{await page.locator('#lesson-answer').fill('I am curious and I practice together with friends.');await page.locator('h1').click();await expect(page.getByText('Đã lưu',{exact:true})).toBeVisible();if(itemCount===1){await page.reload();await expect(page.locator('#lesson-answer')).toHaveValue('I am curious and I practice together with friends.')}}
  await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback')).toBeVisible();
  await page.getByRole('button',{name:/^(Câu tiếp theo|Hoàn thành bài học)$/}).click();
  await expect(page.getByText('Đang lưu…',{exact:true})).toHaveCount(0);
 }
 await page.reload();await expect(page.getByRole('heading',{name:'Bạn đã hoàn thành buổi luyện!'})).toBeVisible();
 await page.getByRole('button',{name:'Luyện lại bài này'}).click();await expect(page.locator('[data-exercise-type]')).toHaveAttribute('data-exercise-type',type);if(await page.locator('#lesson-answer').count())await expect(page.locator('#lesson-answer')).toHaveValue('');
});
test('invalid type is recoverable and no false completion',async({page})=>{await page.goto('/skills/training?type=unknown');await expect(page.locator('.club-error')).toContainText('hợp lệ');await expect(page.getByRole('heading',{name:'Bạn đã hoàn thành buổi luyện!'})).toHaveCount(0)});
test('sprint pauses, bounded round clock resumes without counting background',async({page})=>{await page.clock.install({time:new Date('2026-10-16T00:00:00Z')});await page.clock.pauseAt(new Date('2026-10-16T01:00:00Z'));await page.goto('/skills/training?type=speaking_sprint_432');await expect(page.getByRole('timer')).toHaveText('4:00');await page.clock.runFor(10000);await expect(page.getByRole('timer')).toHaveText('3:50');await page.getByRole('button',{name:'Tạm dừng',exact:true}).click();await page.clock.fastForward(60000);await expect(page.getByRole('timer')).toHaveText('3:50');await page.getByRole('button',{name:'Tiếp tục',exact:true}).click();await page.locator('#lesson-answer').fill('A story about learning.');await page.clock.runFor(10000);await expect(page.getByRole('timer')).toHaveText('3:40')});
