import {test,expect} from '@playwright/test';
import {audioFixture,sample} from './shadowing-fixture';
test('device speech with speakers explains missing reference and headphones recover without changing provider',async({page})=>{
 await audioFixture(page,false,true);await sample(page);
 await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();
 await expect(page.locator('.club-note[role="alert"]')).toContainText('Giọng thiết bị');
 expect(await page.evaluate(()=>(window as unknown as {__shadowLab:{starts:number;voices:number}}).__shadowLab.starts)).toBe(0);
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).click();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 await expect(page.getByText('Tín hiệu hơi nhỏ. Nghe lại bản thu hoặc thu lại gần micro hơn.',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Tôi đã nói bám theo mẫu',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>(window as unknown as {__shadowLab:{constraints:MediaStreamConstraints[]}}).__shadowLab.constraints[0].audio)).toEqual({echoCancellation:false,noiseSuppression:false,autoGainControl:true});
});

test('device voice error offers headphone recovery and remembers the choice after reload',async({page})=>{
 await audioFixture(page);await sample(page);
 await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();
 await page.getByRole('button',{name:'Dùng tai nghe và thu',exact:true}).click();
 await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 await expect(page.locator('.club-note[role="alert"]')).toHaveCount(0);
 await page.reload();await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();
 await expect(page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true})).toHaveAttribute('aria-checked','true');
 await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).click();await page.keyboard.press('Escape');
 await page.reload();await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();
 await expect(page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true})).toHaveAttribute('aria-checked','false');
});

test('blocked preference storage still allows a headphone take and reports that it was not remembered',async({page})=>{
 await audioFixture(page);
 await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='shadowing-output-mode')throw new DOMException('blocked','SecurityError');return original.call(this,key,value)}});
 await sample(page);await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();await page.getByRole('button',{name:'Dùng tai nghe và thu',exact:true}).click();
 await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
 await expect(page.getByText('Chưa ghi nhớ được lựa chọn tai nghe. Lựa chọn vẫn áp dụng cho bài đang mở.',{exact:true})).toBeVisible();
});

test('headphone recovery stays reachable across themes, widths and zoom',async({page},info)=>{
 await audioFixture(page);await sample(page);await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();
 const recovery=page.getByRole('button',{name:'Dùng tai nghe và thu',exact:true});
 await expect(page.locator('.shadow-lesson button[data-intent="primary"]')).toHaveCount(1);
 for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:900});for(const palette of ['sunshine','sakura','mint','night']){await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);for(const zoom of ['1','2']){await page.evaluate(z=>{document.documentElement.style.zoom=z},zoom);await recovery.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(await recovery.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)}}}
 await page.evaluate(()=>{document.documentElement.style.zoom='1'});await page.setViewportSize(info.project.name==='mobile'?{width:390,height:844}:{width:1280,height:900});
 await page.locator('.shadow-lesson').screenshot({path:info.outputPath('recovery-dark.png')});await page.evaluate(()=>{document.documentElement.dataset.palette='sunshine';document.documentElement.dataset.theme='light'});await page.locator('.shadow-lesson').screenshot({path:info.outputPath('recovery-light.png')});
 await recovery.focus();await expect(recovery).toBeFocused();await page.keyboard.press('Enter');await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
});
