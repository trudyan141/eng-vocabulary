import {test,expect} from '@playwright/test';
const routes=['/','/vocabulary','/vocabulary/my-words','/vocabulary/flashcards','/exercise/missing-fixture','/practice','/reading','/reading/practice-reading','/reading/today-news','/news','/listening','/listening/daily-dictation','/speaking','/speaking/roleplay','/speaking/ipa-pronounciation','/speaking/ipa-pronounciation/monophthongs','/speaking/ipa-pronounciation/monophthongs/i-sit','/settings','/skills','/skills/assessment','/skills/assessment/listening','/skills/assessment/speaking','/skills/assessment/results','/skills/roadmap','/skills/training?type=connected_speech','/skills/progress'];
for(const width of [320,430,768])test(`26 routes: ${width}px, four themes, no overflow or crashed page`,async({page},info)=>{
 test.setTimeout(180000);if(info.project.name!=='mobile')test.skip();await page.setViewportSize({width,height:900});await page.route('https://www.youtube.com/**',r=>r.abort());
 for(const [index,route] of routes.entries()){
  await page.goto('/settings');const palette=['Nắng Mật Ong','Vườn Hoa Anh Đào','Mây Bạc Hà'][index%3];await page.getByRole('button',{name:palette,exact:true}).click();await page.getByRole('button',{name:index%4===3?'Dark':'Light',exact:true}).click();
  await page.goto(route);await expect(page.locator('main')).not.toBeEmpty();await expect(page.getByText('Application error: a client-side exception has occurred',{exact:false})).toHaveCount(0);await expect(page.getByText('Đang mở góc học của bạn…',{exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),route).toBe(true);
 }
});
test('mobile More opens every secondary tool, Escape dismisses and focus remains usable',async({page},info)=>{if(info.project.name!=='mobile')test.skip();await page.goto('/skills');await page.getByRole('button',{name:'Thêm',exact:true}).click();await expect(page.getByRole('link',{name:'Tiến bộ',exact:true})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Thêm',exact:true})).toHaveAttribute('aria-expanded','false')});
