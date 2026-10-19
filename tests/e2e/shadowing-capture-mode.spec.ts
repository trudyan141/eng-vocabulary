import {test,expect} from '@playwright/test';
import {audioFixture,sample} from './shadowing-fixture';
test('device speech with speakers explains missing reference and headphones recover without changing provider',async({page})=>{
 await audioFixture(page);await sample(page);
 await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();
 await expect(page.locator('.club-note[role="alert"]')).toContainText('Giọng thiết bị');
 expect(await page.evaluate(()=>(window as unknown as {__shadowLab:{starts:number;voices:number}}).__shadowLab.starts)).toBe(0);
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).click();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as unknown as {__shadowLab:{constraints:MediaStreamConstraints[]}}).__shadowLab.constraints[0].audio)).toEqual({echoCancellation:false,noiseSuppression:false,autoGainControl:false});
});
