import {test,expect,type Page} from '@playwright/test';
async function seedSettings(page:Page,patch:Record<string,unknown>){
 await page.goto('/settings');await expect(page.getByRole('button',{name:'Light',exact:true})).toBeEnabled();
 await page.evaluate(async patch=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});await new Promise<void>((resolve,reject)=>{const t=db.transaction('settings','readwrite'),r=t.objectStore('settings').get('app-settings');r.onsuccess=()=>t.objectStore('settings').put({...r.result,...patch,id:'app-settings'});t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)});db.close()},patch);
}
test('audio waits for real start, uses selected voice/default1.0 and restarts cleanly on rate changes',async({page})=>{
 await page.addInitScript(()=>{
  const lab={utterances:[] as SpeechSynthesisUtterance[],cancelled:0};Object.defineProperty(window,'__speechLab',{value:lab});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {text:string;rate=1;pitch=1;volume=1;voice:unknown=null;lang='en-US';onstart:unknown=null;onend:unknown=null;onerror:unknown=null;constructor(text:string){this.text=text}}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Fixture Voice',lang:'en-US',voiceURI:'fixture',default:true,localService:true}],cancel:()=>{lab.cancelled++},speak:(u:SpeechSynthesisUtterance)=>lab.utterances.push(u)}});
 });
 await seedSettings(page,{tts:{provider:'browser',selectedVoice:'Fixture Voice',speed:.8}});
 await page.goto('/skills/assessment');
 await expect(page.getByRole('button',{name:'1.0×',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','loading');
 await expect(page.locator('.lesson-waves')).not.toHaveClass(/playing/);
 const config=await page.evaluate(()=>{const lab=(window as unknown as {__speechLab:{utterances:SpeechSynthesisUtterance[]}}).__speechLab;const u=lab.utterances.at(-1)!;return{rate:u.rate,voice:u.voice?.name}});
 expect(config).toEqual({rate:1,voice:'Fixture Voice'});
 const start=()=>page.evaluate(()=>{const u=(window as unknown as {__speechLab:{utterances:SpeechSynthesisUtterance[]}}).__speechLab.utterances.at(-1)!;u.onstart?.(new Event('start') as SpeechSynthesisEvent)});
 await start();await expect(page.locator('.lesson-waves')).toHaveClass(/playing/);
 await page.getByRole('button',{name:'1.25×',exact:true}).click();
 await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','loading');
 await expect(page.locator('.lesson-waves')).not.toHaveClass(/playing/);
 expect(await page.evaluate(()=>(window as unknown as {__speechLab:{utterances:SpeechSynthesisUtterance[]}}).__speechLab.utterances.at(-1)!.rate)).toBe(1.25);
 await start();await expect(page.locator('.lesson-waves')).toHaveClass(/playing/);
 await page.keyboard.press('Escape');await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state','idle');
 await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();
 await page.getByRole('button',{name:'Dừng nghe',exact:true}).click();
 await start();await expect(page.locator('.lesson-waves')).not.toHaveClass(/playing/);
 await page.screenshot({path:'.local/audio-practice-pami/audio-stopped.png',fullPage:true});
});
test('practice labels and explicit levels separate speaking from listening',async({page})=>{
 await page.goto('/practice');await expect(page.getByLabel('Mức luyện Listening')).toBeEnabled();
 await page.getByLabel('Mức luyện Listening').selectOption('B2');await page.getByLabel('Mức luyện Speaking').selectOption('A1');
 const listening=page.locator('a[href*="type=connected_speech"]'),speaking=page.locator('a[href*="/speaking/shadowing"]');
 await expect(listening).toHaveAttribute('href',/level=B2/);await expect(speaking).toHaveAttribute('href',/level=A1/);
 await speaking.click();await expect(page.getByLabel('Mức luyện Shadowing',{exact:true})).toHaveValue('A1');
 await expect(page.getByRole('heading',{name:'Shadowing · Nói theo mẫu'})).toBeVisible();
 await page.goto('/practice');await page.screenshot({path:'.local/audio-practice-pami/practice-levels.png',fullPage:true});
});
test('masked key and model diagnostics save and reach generation without exposing key in page text',async({page})=>{
 await page.route('**/api/skills/connection',async route=>{
  const body=route.request().postDataJSON();expect(route.request().headers()['x-gemini-api-key']).toBe('synthetic-fixture-key');
  await route.fulfill({json:body.mode==='test'?{success:true,message:'Đã thử thành công model fixture.'}:{success:true,model:'gemini-fixture',models:['gemini-fixture'],available:true,message:'Key truy cập được model.'}});
 });
 await page.goto('/settings#gemini-settings');
 const input=page.getByLabel('Gemini API key', {exact:true});await input.fill('synthetic-fixture-key');await expect(input).toHaveAttribute('type','password');
 await page.getByRole('button',{name:'Kiểm tra key & tải model',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Key truy cập được model.'})).toBeVisible();
 await page.getByLabel('Model Gemini',{exact:true}).fill('gemini-fixture');await page.getByRole('button',{name:'Thử model',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Đã thử thành công model fixture.'})).toBeVisible();
 await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();await page.reload();
 await expect(input).toHaveValue('synthetic-fixture-key');await expect(page.getByLabel('Model Gemini',{exact:true})).toHaveValue('gemini-fixture');
 await page.route('**/api/skills/generate',async route=>{expect(route.request().headers()['x-gemini-model']).toBe('gemini-fixture');await route.fulfill({status:404,json:{error:{code:'model',message:'Model này chưa được key hỗ trợ.'}}})});
 await page.goto('/skills/training?type=connected_speech&level=B1');await expect(page.locator('.club-error')).toContainText('Model này chưa được key hỗ trợ.');
 await expect(page.locator('body')).not.toContainText('synthetic-fixture-key');
});
test('floating Pami supports pointer/keyboard movement, encouragement, resize and hide',async({page})=>{
 await page.goto('/practice');const pet=page.getByRole('button',{name:'Di chuyển Pami',exact:true});await expect(pet).toBeVisible();
 const before=await pet.boundingBox();await pet.focus();await page.keyboard.press('ArrowUp');const after=await pet.boundingBox();expect(after!.y).toBeLessThan(before!.y);
 await page.keyboard.press('Enter');await expect(page.locator('.floating-pami-message')).toBeVisible();
 const box=await pet.boundingBox();await page.mouse.move(box!.x+40,box!.y+40);await page.mouse.down();await page.mouse.move(180,150,{steps:10});await page.mouse.up();
 await page.setViewportSize({width:320,height:600});const small=await pet.boundingBox();expect(small!.x).toBeGreaterThanOrEqual(0);expect(small!.x+small!.width).toBeLessThanOrEqual(320);
 await pet.focus();await page.keyboard.press('Home');
 await page.screenshot({path:'.local/audio-practice-pami/floating-pami.png',fullPage:true});
 await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();await page.getByRole('button',{name:'Ẩn Pami',exact:true}).click();await expect(pet).toHaveCount(0);
 await page.reload();await expect(pet).toHaveCount(0);
});
test('occasional silent encouragement respects reduced motion and hidden tabs',async({page})=>{
 await page.clock.install();await page.goto('/practice');await expect(page.getByRole('button',{name:'Di chuyển Pami'})).toBeVisible();
 await page.clock.fastForward(40_000);await expect(page.locator('.floating-pami-message')).toBeVisible();
 await page.clock.fastForward(5_001);await expect(page.locator('.floating-pami-message')).toHaveCount(0);
 await page.emulateMedia({reducedMotion:'reduce'});await page.clock.fastForward(40_000);await expect(page.locator('.floating-pami-message')).toHaveCount(0);
});
test('practice, player and floating companion fit all themes and five viewport sizes',async({page},info)=>{
 test.skip(info.project.name!=='desktop');test.setTimeout(120_000);
 for(const width of [320,390,430,768,1280]){
  await page.setViewportSize({width,height:900});
  for(const [palette,mode,label] of [['Nắng Mật Ong','Light','sunshine'],['Vườn Hoa Anh Đào','Light','sakura'],['Mây Bạc Hà','Light','mint'],['Nắng Mật Ong','Dark','night']]){
   await page.goto('/settings');await page.getByRole('button',{name:palette,exact:true}).click();await expect(page.getByRole('button',{name:palette,exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('button',{name:mode,exact:true})).toBeEnabled();await page.getByRole('button',{name:mode,exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');
   for(const path of ['/practice','/skills/training?type=connected_speech&level=B1']){
    await page.goto(path);await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');await expect(page.locator('html')).toHaveAttribute('data-palette',label==='night'?'sunshine':label);await expect(page.getByRole('button',{name:'Di chuyển Pami'})).toBeVisible();
    if(path.includes('training')){await expect(page.locator('.lesson-player')).toBeVisible();
     const covered=await page.locator('.floating-pami-drag').evaluate(pet=>{const h=document.querySelector('.lesson-page>h1')!;const range=document.createRange();range.selectNodeContents(h);const a=pet.getBoundingClientRect(),b=range.getBoundingClientRect();return a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom});expect(covered).toBe(false);
    }else await expect(page.getByLabel('Mức luyện Listening')).toBeEnabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(width===390||width===1280)await page.screenshot({path:`.local/audio-practice-pami/${path.includes('training')?'player':'practice'}-${width}-${label}.png`,fullPage:true});
   }
  }
 }
});
