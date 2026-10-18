import {seedLegacyAssessment} from './assessment-legacy-fixture';
import {test,expect} from '@playwright/test';
import {BANK} from '../../src/lib/learning/diagnostic';
import {selectEdgeVoice,wav} from './edge-audio-fixture';

test('listening changes the spoken passage with each of the first three questions',async({page})=>{
 await page.goto('/skills/assessment');
 await selectEdgeVoice(page);
 const requests:string[]=[];
 await page.route('**/api/tts/edge',async route=>{
  requests.push(route.request().postDataJSON().text);
  await route.fulfill({contentType:'audio/wav',body:wav()});
 });
 await page.getByRole('checkbox').check();
 await seedLegacyAssessment(page);
 await expect(page).toHaveURL(/assessment\/listening\?assessmentId=/);
 for(let n=0;n<3;n++){
  await expect(page.getByText(new RegExp(`· câu ${n+1}\\.`))).toBeVisible();
  await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
  await expect.poll(()=>requests.length).toBe(n+1);
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','playing');
  const prompt=await page.locator('.club-panel h2').innerText();
  expect(BANK.some(i=>i.script===requests[n]&&i.prompt===prompt)).toBe(true);
  expect(new Set(requests).size).toBe(n+1);
  if(n===2){
   // Navigating away must release the currently playing clip.
   await page.getByRole('link',{name:'‹ Tạm nghỉ'}).click();
   await expect(page.locator('.audio-playback-status')).toHaveCount(0);
   break;
  }
  // Submit while audio is active: the old passage must stop at the transition.
  const options=page.getByRole('group',{name:'Chọn đáp án'});
  if(await options.count())await options.getByRole('button').first().click();
  else await page.getByLabel('Câu bạn nghe được').fill('Synthetic listening response.');
  await page.getByRole('button',{name:'Nộp câu trả lời & tiếp tục',exact:true}).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
  if(n===0)await page.reload();
 }
});
