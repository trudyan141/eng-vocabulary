import {test,expect} from '@playwright/test';
test('existing self-selected roadmap exposes placement and ten fresh forms stay distinct, reload resumes',async({page})=>{
 test.setTimeout(90000);await page.goto('/skills/roadmap');await expect(page.getByRole('link',{name:'Kiểm tra trình độ',exact:true}).first()).toBeVisible();await page.getByRole('button',{name:'Tạo lộ trình luyện tập',exact:true}).click();await expect(page.locator('.roadmap-placement')).toContainText('hồ sơ tự chọn');await page.screenshot({path:`.local/roadmap-placement/roadmap-${test.info().project.name}.png`,fullPage:true});
 await page.locator('.roadmap-placement').getByRole('link',{name:'Kiểm tra trình độ',exact:true}).click();await expect(page.locator('.assessment-bank-note')).toContainText('720 câu hỏi');
 for(let n=0;n<10;n++){
  if(n)await page.goto('/skills/assessment');await page.getByRole('button',{name:'Dùng chế độ gõ / đã sẵn sàng',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu bài đánh giá mới',exact:true}).click();await expect(page.getByRole('heading',{name:'Lắng nghe một chút nhé',exact:true})).toBeVisible();
  if(n===0){const url=page.url();const question=await page.locator('.club-panel h2').textContent();await page.reload();await expect(page).toHaveURL(url);await expect(page.locator('.club-panel h2')).toHaveText(question!)}
 }
 const versions=await page.evaluate(()=>new Promise<string[]>((resolve,reject)=>{const r=indexedDB.open('vocabulary-app');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,get=db.transaction('skillAssessments').objectStore('skillAssessments').getAll();get.onsuccess=()=>{resolve(get.result.map((a:{bankVersion:string})=>a.bankVersion));db.close()}}}));expect(versions).toHaveLength(10);expect(new Set(versions).size).toBe(10);
});
test('assessment hero has a small top-right kitten in four themes and five widths',async({page},info)=>{
 test.skip(info.project.name!=='desktop');test.setTimeout(120000);
 for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:900});for(const [palette,mode]of [['Nắng Mật Ong','Light'],['Vườn Hoa Anh Đào','Light'],['Mây Bạc Hà','Light'],['Nắng Mật Ong','Dark']]){
  await page.goto('/settings');await page.getByRole('button',{name:palette,exact:true}).click();await expect(page.getByRole('button',{name:palette,exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:mode,exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');
  await page.goto('/skills/assessment');await expect(page.locator('.assessment-mascot')).toBeVisible();expect(await page.locator('.assessment-hero').evaluate(el=>{const r=el.getBoundingClientRect(),p=el.querySelector('.assessment-mascot')!.getBoundingClientRect();return p.width<=64&&p.right<=r.right&&p.top>=r.top&&p.top-r.top<25&&r.right-p.right<25})).toBe(true);await expect(page.locator('.assessment-hero .pami-message')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  if(palette==='Nắng Mật Ong'&&(width===390||width===1280))await page.screenshot({path:`.local/roadmap-placement/assessment-${width}-${mode}.png`,fullPage:true});
 }}
});
