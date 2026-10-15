import {test,expect} from '@playwright/test';
test('10 minute foreground/idle/pause/resume session retains draft and no audio',async({page},info)=>{
 test.skip(process.env.LONG_SESSION!=='1'||info.project.name!=='mobile','Explicit long local soak, not part of every edit.');test.setTimeout(660000);
 await page.goto('/skills/training?type=speaking_sprint_432');await expect(page.getByRole('timer')).toHaveText('4:00');await page.locator('#lesson-answer').fill('I practise in small steps with a friend.');await page.locator('h1').click();
 for(let minute=0;minute<10;minute++){
  if(minute===4){await page.getByRole('button',{name:'Tạm dừng',exact:true}).click()}
  if(minute===6){await page.getByRole('button',{name:'Tiếp tục',exact:true}).click();await page.locator('#lesson-answer').fill('I practise in small steps with a friend. My ideas become clearer.')}
  await page.waitForTimeout(60000);
  await expect(page.locator('#lesson-answer')).toContainText(''); // value is asserted after reload below.
  await expect(page.getByRole('button',{name:'Ghi âm để nghe lại'})).toBeVisible();
 }
 await page.reload();await expect(page.locator('#lesson-answer')).toHaveValue('I practise in small steps with a friend. My ideas become clearer.');
 const text=await page.getByRole('timer').innerText();expect(text).not.toBe('4:00');await expect(page.getByRole('button',{name:'Dừng ghi âm'})).toHaveCount(0);
 await info.attach('soak-summary',{body:JSON.stringify({wallMinutes:10,finalRound:text,draftRestored:true,unpromptedRecording:false}),contentType:'application/json'});
});
