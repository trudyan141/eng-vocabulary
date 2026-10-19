import {test,expect} from '@playwright/test';
import {audioFixture,sample,shadow} from './shadowing-fixture';
test('speaker-safe capture is default; raw headphone capture requires an explicit choice',async({page},info)=>{
 await audioFixture(page);await sample(page);
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();
 await expect(page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true})).toHaveAttribute('aria-checked','false');await page.getByRole('dialog').screenshot({path:info.outputPath('speaker-default.png')});
 await page.keyboard.press('Escape');await shadow(page);
 const constraints=()=>page.evaluate(()=>(window as unknown as {__shadowLab:{constraints:MediaStreamConstraints[]}}).__shadowLab.constraints.map(c=>c.audio));
 expect((await constraints())[0]).toEqual({echoCancellation:true,noiseSuppression:true});
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).click();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Thu thêm lượt',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();await expect(page.getByRole('button',{name:'Nghe lượt 2',exact:true})).toBeVisible();
 expect((await constraints())[1]).toEqual({echoCancellation:false,noiseSuppression:false,autoGainControl:false});
});
