import {test,expect} from '@playwright/test';
test('Pami tap cycles six complete messages/poses, generated sounds, mute and reduced motion',async({page})=>{
 await page.addInitScript(()=>{
  const stats={starts:0,stops:0};Object.assign(window,{pamiAudioStats:stats});
  const create=AudioContext.prototype.createOscillator;
  AudioContext.prototype.createOscillator=function(){const node=create.call(this),start=node.start.bind(node),stop=node.stop.bind(node);node.start=(...args:Parameters<typeof start>)=>{stats.starts++;start(...args)};node.stop=(...args:Parameters<typeof stop>)=>{stats.stops++;stop(...args)};return node};
 });
 await page.goto('/reading');const pet=page.getByRole('button',{name:'Di chuyển Pami',exact:true});await expect(pet).toBeVisible();
 await pet.click();await expect(page.locator('.floating-pami-message')).toContainText('Âm thanh đang tắt');
 const starts=()=>page.evaluate(()=>(window as unknown as {pamiAudioStats:{starts:number}}).pamiAudioStats.starts);
 expect(await starts()).toBe(0);
 await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();await page.getByRole('button',{name:'Bật tiếng Pami',exact:true}).click();await expect(page.getByRole('button',{name:'Tắt tiếng Pami',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 const seen=new Set<string>(),animations=new Set<string>();
 for(let i=0;i<6;i++){
  await page.waitForTimeout(170);const before=await starts();await pet.click();const root=page.locator('.floating-pami');const mood=await root.getAttribute('data-mood');seen.add(mood!);animations.add(await pet.locator('.pami-sprite').evaluate(e=>getComputedStyle(e).animationName));
  await expect.poll(starts).toBeGreaterThan(before);await expect(page.locator('.floating-pami-message')).toContainText('Âm thanh đang bật');
  expect(await page.locator('.floating-pami-message').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.scrollHeight<=el.clientHeight+1})).toBe(true);
 }
 expect(seen.size).toBe(6);expect(animations.size).toBe(6);expect(animations.has('none')).toBe(false);
 await page.screenshot({path:`.local/pami-interactions/reaction-${test.info().project.name}.png`,fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await pet.focus();await page.keyboard.press('Enter');await expect(page.locator('.floating-pami-message')).toBeVisible();await expect(pet.locator('.pami-sprite')).toHaveCSS('animation-name','none');
 await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();await page.getByRole('button',{name:'Tắt tiếng Pami',exact:true}).click();await page.keyboard.press('Escape');await page.waitForTimeout(170);const muted=await starts();await pet.click();expect(await starts()).toBe(muted);
 await page.goto('/speaking');await expect(page.locator('.floating-pami-message')).toHaveCount(0);
 await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();await page.getByRole('button',{name:'Bật tiếng Pami',exact:true}).click();await page.keyboard.press('Escape');await page.waitForTimeout(170);await page.evaluate(()=>{document.documentElement.dataset.audioBusy='true'});const duringLesson=await starts();await pet.click();expect(await starts()).toBe(duringLesson);await page.evaluate(()=>{delete document.documentElement.dataset.audioBusy});
});
test('illustrated feature cards fit all four themes and responsive widths',async({page},info)=>{
 test.skip(info.project.name!=='desktop');test.setTimeout(120000);
 for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:900});
  for(const [palette,mode]of [['Nắng Mật Ong','Light'],['Vườn Hoa Anh Đào','Light'],['Mây Bạc Hà','Light'],['Nắng Mật Ong','Dark']]){
   await page.goto('/settings');await page.getByRole('button',{name:palette,exact:true}).click();await expect(page.getByRole('button',{name:palette,exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:mode,exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');
   for(const path of ['/reading','/speaking']){await page.goto(path);await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');const cards=page.locator('.pami-feature-link');await expect(cards).toHaveCount(2);await expect(page.locator('.pami-feature-art .pami-sprite')).toHaveCount(2);await expect(cards.first()).toHaveCSS('display','flex');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if((width===390||width===1280)&&palette==='Nắng Mật Ong')await page.screenshot({path:`.local/pami-interactions/${path.slice(1)}-${width}-${mode}.png`,fullPage:true});
   }
  }
 }
 await page.goto('/reading');await page.locator('.pami-feature-link').first().focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/reading\/today-news/);
});
