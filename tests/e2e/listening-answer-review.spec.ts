import {test,expect} from '@playwright/test';

test('listening answer review and optional choice translations',async({page},info)=>{
 await page.goto('/skills/training?type=speed_listener&level=A1');
 const choices=page.locator('.lesson-option-choice');await expect(choices).toHaveCount(3);
 const url=page.url();
 await expect(page.getByRole('heading',{name:'Nội dung đoạn nghe'})).toHaveCount(0);
 await page.getByRole('button',{name:'Dịch lựa chọn A sang tiếng Việt',exact:true}).click();
 await expect(page.locator('.lesson-option-row').first().getByRole('alert')).toContainText('Gemini API key');
 await expect(choices.first()).toHaveAttribute('aria-pressed','false');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Dịch lựa chọn A sang tiếng Việt',exact:true})).toBeFocused();
 await page.goto('/settings');
 const pami=page.getByRole('switch',{name:'Bạn đồng hành Pami',exact:true});if(await pami.isChecked())await pami.click();
 await page.getByLabel('Gemini API key', {exact:true}).fill('synthetic-translation-key');
 await page.getByRole('button',{name:/Save Gemini|Lưu.*Gemini/}).click();
 await page.goto(url);await expect(choices).toHaveCount(3);
 let calls=0;let finishTranslation:(()=>void)|undefined;
 await page.route('**/api/translate',async route=>{calls++;if(calls===1)await route.fulfill({status:503,json:{error:'Synthetic translation failure'}});else {if(calls===2)await new Promise<void>(resolve=>{finishTranslation=resolve});await route.fulfill({json:{translated:'Bản dịch tiếng Việt của lựa chọn để kiểm tra nội dung.'}})}});
 const translate=page.getByRole('button',{name:'Dịch lựa chọn B sang tiếng Việt',exact:true});
 const row=page.locator('.lesson-option-row').nth(1);
 await translate.click();await expect(row.getByRole('alert')).toBeVisible();
 await page.getByRole('button',{name:'Thử dịch lại',exact:true}).click();
 await expect(choices.nth(1).getByRole('status')).toHaveText('Đang dịch…');
 await expect(choices.nth(1)).toHaveAttribute('aria-pressed','false');
 const loadingInside=await choices.nth(1).evaluate(button=>{const b=button.getBoundingClientRect(),s=button.querySelector('[role=status]')!.getBoundingClientRect();return s.top>=b.top&&s.bottom<=b.bottom&&s.left>=b.left&&s.right<=b.right});expect(loadingInside).toBe(true);
 await row.screenshot({path:info.outputPath('translation-loading.png')});
 await expect.poll(()=>Boolean(finishTranslation)).toBe(true);finishTranslation!();
 await expect(row.locator('[lang=vi]')).toContainText('Bản dịch tiếng Việt');
 await expect(choices.nth(1)).toHaveAttribute('aria-pressed','false');
 await translate.click();await expect(row.locator('[lang=vi]')).toBeHidden();await translate.click();expect(calls).toBe(2);await expect(row.locator('[lang=vi]')).toBeVisible();
 await choices.filter({hasText:'Friends are learning together.'}).click();await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();
 await page.getByRole('button',{name:'Xem lời thoại',exact:true}).click();
 const transcript=page.getByRole('dialog');await expect(transcript).toBeVisible();await expect(transcript.locator('p')).not.toBeEmpty();
 const script=await transcript.locator('p').innerText();
 await page.keyboard.press('Escape');
 await page.reload();await page.getByRole('button',{name:'Xem lời thoại',exact:true}).click();await expect(transcript.locator('p')).toHaveText(script);await page.keyboard.press('Escape');
 await translate.click();await expect(row.locator('[lang=vi]')).toContainText('Bản dịch tiếng Việt');
 for(const letter of ['A','C']){await page.getByRole('button',{name:`Dịch lựa chọn ${letter} sang tiếng Việt`,exact:true}).click();}
 await expect(page.locator('.lesson-option-translation:visible')).toHaveCount(3);
 await page.locator('.lesson-feedback').screenshot({path:info.outputPath('correct-sunshine.png')});
 for(const width of [320,390,430,768,1280])for(const theme of ['sunshine','sakura','mint','night']){
  await page.setViewportSize({width,height:900});
  await page.evaluate(theme=>{document.documentElement.dataset.palette=theme==='night'?'sunshine':theme;document.documentElement.dataset.theme=theme==='night'?'dark':'light'},theme);
  for(const zoom of ['1','2']){
   await page.evaluate(zoom=>{document.documentElement.style.zoom=zoom},zoom);
   const geometry=await row.evaluate(row=>{const source=row.querySelector('[lang=en]')!.getBoundingClientRect(),vi=row.querySelector('[lang=vi]')!.getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth+1,below:vi.top>=source.bottom,left:vi.left,right:vi.right,width:innerWidth}});
   expect(geometry.overflow,JSON.stringify({width,theme,zoom,geometry})).toBe(false);expect(geometry.below).toBe(true);expect(geometry.left).toBeGreaterThanOrEqual(0);expect(geometry.right).toBeLessThanOrEqual(geometry.width+1);
   await expect(page.getByRole('dialog')).toHaveCount(0);
  }
 }
 await page.evaluate(()=>{document.documentElement.style.zoom='1'});await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:info.outputPath('answer-review.png'),fullPage:true});
 await page.locator('.lesson-feedback').screenshot({path:info.outputPath('correct-night.png')});
 const beforeNext=calls;await page.getByRole('button',{name:'Câu tiếp theo',exact:true}).click();await expect(transcript).toHaveCount(0);
 await page.getByRole('button',{name:'Dịch lựa chọn A sang tiếng Việt',exact:true}).click();
 await expect(page.locator('.lesson-option-row').first().locator('[lang=vi]')).toContainText('Bản dịch tiếng Việt');expect(calls).toBe(beforeNext+1);
 await choices.filter({hasText:'I am looking for a new apartment.'}).click();await page.getByRole('button',{name:'Kiểm tra câu trả lời',exact:true}).click();await expect(page.locator('.lesson-feedback.incorrect')).toBeVisible();await page.getByRole('button',{name:'Xem lời thoại',exact:true}).click();await expect(transcript).toBeVisible();await page.keyboard.press('Escape');
 await page.locator('.lesson-feedback').screenshot({path:info.outputPath('incorrect-night.png')});
 await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='sunshine'});
 await page.locator('.lesson-feedback').screenshot({path:info.outputPath('incorrect-sunshine.png')});
});
