import {test,expect,type Page} from '@playwright/test';
async function setup(page:Page, mode='Roleplay'){
 await page.addInitScript(()=>{
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(public text:string){}},configurable:true});
  class Recognition{onstart:(()=>void)|null=null;start(){this.onstart?.()}stop(){}abort(){}}
  Object.defineProperty(window,'SpeechRecognition',{value:Recognition,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Synthetic Standard English',voiceURI:'synthetic:english',lang:'en-US',default:true,localService:true}],cancel(){},pause(){},resume(){},addEventListener(){},removeEventListener(){},speak(u:SpeechSynthesisUtterance){Object.assign(window,{syntheticUtterance:u})}},configurable:true});
 });
 await page.route('**/api/roleplay',r=>r.fulfill({json:{scenario:{title:'Synthetic final flight',context:'You are at the airport check-in counter.',userRole:'Passenger',aiRole:'Agent',objectives:[{id:'checkin',description:'Check in'},{id:'bag',description:'Check luggage'},{id:'seat',description:'Choose a seat'}],rules:{tone:'friendly',maxUserSentences:3,aiResponseLength:'short'}},aiMessage:'Welcome! May I see your passport?',question:'What do you enjoy about travelling?',topic:'Travel',suggestions:[]}}));
 await page.route('**/api/speaking-coach',r=>{const b=r.request().postDataJSON();return r.fulfill({json:b.action==='feedback'?{feedback:{source:'text',rubric:'speaking-text-v3',model:'synthetic',assessedAt:1,quality:'sufficient',strength:'Clear answer.',improvement:'Use a complete sentence.',rewrite:'Thank you. Goodbye!',criteria:['Relevance','Organisation','Vocabulary','Grammar'].map(name=>({name,evidence:b.answer,score:3,advice:'Keep practising.'})),acoustic:{score:null,reason:'Text only.'}}}:{aiMessage:'Goodbye! Thank you for flying with us today.',suggestions:[],objectiveIds:['checkin'],sessionComplete:true}})});
 await page.goto('/speaking/roleplay?new=1');await page.getByRole('button',{name:mode,exact:true}).click();await page.getByLabel('Speaking scenario or questions').fill('Synthetic flight');await page.getByRole('button',{name:'Start speaking practice',exact:true}).click();
}
async function voice(page:Page,event:'onstart'|'onend'){await page.evaluate(event=>{const u=(window as unknown as {syntheticUtterance:SpeechSynthesisUtterance}).syntheticUtterance;u[event]?.(new Event(event) as SpeechSynthesisEvent)},event)}
test('intro is first in chat and speech; pending and speaking states remain distinct and cancellable',async({page},info)=>{
 await setup(page);await expect(page.getByLabel('Giới thiệu tình huống')).toBeVisible();await expect(page.locator('.sp-chat').locator(':scope > article').first()).toHaveAttribute('aria-label','Giới thiệu tình huống');
 await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','loading');
 const text=await page.evaluate(()=>(window as unknown as {syntheticUtterance:SpeechSynthesisUtterance}).syntheticUtterance.text);expect(text.indexOf('airport check-in')).toBeLessThan(text.indexOf('Welcome!'));
 await voice(page,'onstart');await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','playing');await page.screenshot({path:`.local/speaking-learning-upgrade/audio-finish/speaking-${info.project.name}.png`});
 await page.getByRole('button',{name:'Dừng giọng đọc',exact:true}).click();await expect(page.locator('.audio-playback-status')).toHaveCount(0);await expect(page.locator('.sp-error')).toHaveCount(0);
 await page.getByRole('button',{name:'Nói bằng mic',exact:true}).click();await expect(page.getByRole('button',{name:'Dừng mic',exact:true})).toBeVisible();await expect(page.getByText(/Chèn tại con trỏ|Kiểm tra bản chữ trước khi gửi/)).toHaveCount(0);await page.getByRole('button',{name:'Dừng mic',exact:true}).click();
 await page.getByRole('button',{name:'Nghe giới thiệu',exact:true}).click();await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','loading');await voice(page,'onstart');await expect(page.getByRole('button',{name:'Nghe giới thiệu',exact:true}).locator('.audio-speaking')).toHaveCount(1);await page.keyboard.press('Escape');await expect(page.locator('.audio-playback-status')).toHaveCount(0);
});
test('closing reply opens and persists graded final recap, including selected historical endings',async({page},info)=>{
 await setup(page);await page.getByLabel('Your speaking response').fill('Thank you, goodbye!');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();await expect(page.getByLabel('Your speaking response')).toHaveCount(0);await expect(page.locator('.sp-lesson')).toHaveAttribute('data-save-state','saved');await page.getByRole('button',{name:'Dừng giọng đọc',exact:true}).click();await page.screenshot({path:`.local/speaking-learning-upgrade/audio-finish/recap-${info.project.name}.png`});
 await page.reload();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();await expect(page.locator('.audio-playback-status')).toHaveCount(0);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('roleplay_session')!);s.isCompleted=false;localStorage.setItem('roleplay_session',JSON.stringify(s));localStorage.setItem(`roleplay_session_${s.id}`,JSON.stringify(s))});await page.reload();await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();
});

test('a short greeting and a premature provider end flag never trigger grading; explicit end does',async({page})=>{
 const grades:string[]=[];page.on('request',r=>{if(r.url().endsWith('/api/speaking-coach')&&r.postDataJSON().action==='feedback')grades.push(r.postDataJSON().answer)});
 await setup(page);await page.getByLabel('Your speaking response').fill('Good morning, I am ready.');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByText('Goodbye! Thank you for flying with us today.',{exact:true})).toBeVisible();await expect(page.getByLabel('Your speaking response')).toBeVisible();await expect(page.getByLabel('AI tổng kết buổi học')).toHaveCount(0);await expect(page.locator('.sp-auto-feedback,.sp-turn-tools')).toHaveCount(0);expect(grades).toHaveLength(0);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('roleplay_session')!);s.isCompleted=true;delete s.completionReason;localStorage.setItem('roleplay_session',JSON.stringify(s));localStorage.setItem(`roleplay_session_${s.id}`,JSON.stringify(s))});await page.reload();await expect(page.getByLabel('Your speaking response')).toBeVisible();await expect(page.getByLabel('AI tổng kết buổi học')).toHaveCount(0);
 await page.getByLabel('Your speaking response').fill('end conversation');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();expect(grades).toEqual(['Good morning, I am ready.']);
});
test('Opinions and Questions start from one prompt and converse without worksheet or navigation controls',async({page},info)=>{
 for(const mode of ['Opinions','Your questions']){
  await setup(page,mode);await expect(page.getByLabel('Your speaking response')).toBeVisible();await expect(page.locator('.sp-preview,.sp-navigation,.sp-composer-tools,.sp-list')).toHaveCount(0);await expect(page.getByText('What do you enjoy about travelling?',{exact:true}).last()).toBeVisible();
  await page.getByLabel('Your speaking response').fill('I enjoy meeting new people.');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByText('Goodbye! Thank you for flying with us today.',{exact:true})).toBeVisible();await expect(page.getByLabel('AI tổng kết buổi học')).toHaveCount(0);await expect(page.locator('.sp-auto-feedback,.sp-turn-tools')).toHaveCount(0);await page.screenshot({path:`.local/speaking-learning-upgrade/audio-finish/simple-${mode.replaceAll(' ','-')}-${info.project.name}.png`});
  await page.getByLabel('Your speaking response').fill('end conversation');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();
 }
});
test('all objectives and a natural closing open the recap; unavailable grades remain retryable',async({page})=>{
 await setup(page);let turn=0,available=false;
 await page.route('**/api/speaking-coach',r=>{const b=r.request().postDataJSON();if(b.action==='feedback')return available?r.fallback():r.fulfill({status:503,json:{error:'Synthetic grading unavailable'}});turn++;return r.fulfill({json:{aiMessage:turn===1?'Your passport is fine. Do you have any luggage?':'Goodbye! Have a pleasant flight.',objectiveIds:turn===1?['checkin']:['bag','seat'],suggestions:[],sessionComplete:turn!==1}})});
 await page.getByLabel('Your speaking response').fill('Here is my passport.');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByText('Your passport is fine. Do you have any luggage?',{exact:true})).toBeVisible();await expect(page.getByLabel('AI tổng kết buổi học')).toHaveCount(0);
 await page.getByLabel('Your speaking response').fill('One bag, and I would like a window seat.');await page.getByRole('button',{name:'Send response',exact:true}).click();await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();await expect(page.getByRole('button',{name:'Chấm các câu còn thiếu',exact:true})).toBeVisible();available=true;await page.getByRole('button',{name:'Chấm các câu còn thiếu',exact:true}).click();await expect(page.getByText('Điểm nội dung bài: 75/100',{exact:true})).toBeVisible();
});
test('shared speech status also covers Skills speakers and respects reduced motion and navigation cancellation',async({page})=>{
 await setup(page);await page.goto('/skills/assessment');await expect(page.locator('.audio-playback-status')).toHaveCount(0);await page.getByRole('button',{name:'Nghe câu mẫu',exact:true}).click();await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','loading');await voice(page,'onstart');await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','playing');await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.audio-playback-status .audio-speaking').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await page.goto('/speaking');await expect(page.locator('.audio-playback-status')).toHaveCount(0);
});

test('simple Questions keeps prompt on generation failure and preserves saved drafts and exact history URLs',async({page})=>{
 await setup(page,'Your questions');await page.getByLabel('Your speaking response').fill('A draft to keep while choosing another conversation.');await expect(page.locator('.sp-lesson')).toHaveAttribute('data-save-state','saved');const id=await page.evaluate(()=>JSON.parse(localStorage.getItem('roleplay_session')!).id);await page.reload();await expect(page.getByLabel('Your speaking response')).toHaveValue('A draft to keep while choosing another conversation.');
 await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();await page.getByRole('button',{name:'Your questions',exact:true}).click();await page.getByLabel('Speaking scenario or questions').fill('Ask me a random question about food.');let fail=true;await page.route('**/api/roleplay',r=>fail?r.fulfill({status:503,json:{error:'Synthetic setup temporarily unavailable'}}):r.fallback());await page.getByRole('button',{name:'Start speaking practice',exact:true}).click();await expect(page.locator('.sp-error')).toContainText('Synthetic setup temporarily unavailable');await expect(page.getByLabel('Speaking scenario or questions')).toHaveValue('Ask me a random question about food.');await expect(page.locator('.sp-preview')).toHaveCount(0);fail=false;await page.getByRole('button',{name:'Start speaking practice',exact:true}).click();await expect(page.getByLabel('Your speaking response')).toBeVisible();
 await page.goto(`/speaking/roleplay?session=${id}`);await expect(page.getByLabel('Your speaking response')).toHaveValue('A draft to keep while choosing another conversation.');await expect(page.locator('.sp-coach-sidebar')).toHaveCount(0);
});

for (const mode of ['Roleplay', 'Opinions', 'Your questions']) {
 test(`${mode} uses per-message speakers and independent inline Vietnamese translations`,async({page},info)=>{
  const requests:string[]=[];
  let fail=true;
  await page.route('**/api/translate',r=>{
   const text=r.request().postDataJSON().text;requests.push(text);
   if(fail){fail=false;return r.fulfill({status:503,json:{error:'Synthetic translation unavailable'}})}
   return r.fulfill({json:{translated:text==='I enjoy meeting new people.'?'Tôi thích gặp gỡ những người mới.':'Bạn thích điều gì khi đi du lịch?'}});
  });
  await setup(page,mode);await expect(page.getByLabel('Your speaking response')).toBeVisible();await page.keyboard.press('Escape');
  await expect(page.locator('.sp-question,.sp-audio-menu')).toHaveCount(0);
  const opening=page.locator('.sp-chat > .sp-message').last();
  await expect(opening.locator('.sp-message-actions button')).toHaveCount(2);
  await opening.getByRole('button',{name:/Nghe/}).click();await voice(page,'onstart');
  await expect(opening.locator('.audio-speaking')).toHaveCount(1);await page.keyboard.press('Escape');
  await opening.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).click();
  await expect(opening.getByRole('alert')).toContainText('Synthetic translation unavailable');
  await opening.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).click();
  await expect(opening.locator('.sp-message-translation')).toHaveText('Bạn thích điều gì khi đi du lịch?');
  await expect(opening.getByRole('alert')).toHaveCount(0);
  await page.getByLabel('Your speaking response').fill('I enjoy meeting new people.');await page.getByRole('button',{name:'Send response',exact:true}).click();
  const user=page.locator('.sp-attempt .sp-user');const bot=page.locator('.sp-attempt .sp-bubble');
  await expect(bot.locator('.sp-message-actions button')).toHaveCount(2);
  await user.getByRole('button',{name:'Nghe câu trả lời của bạn',exact:true}).click();await voice(page,'onstart');await expect(user.locator('.audio-speaking')).toHaveCount(1);await page.keyboard.press('Escape');
  await user.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).click();
  await expect(user.locator('.sp-message-translation')).toHaveText('Tôi thích gặp gỡ những người mới.');
  await expect(bot.locator('.sp-message-translation')).toHaveCount(0);
  const styles=await user.evaluate(e=>({source:parseFloat(getComputedStyle(e.querySelector('p')!).fontSize),translation:parseFloat(getComputedStyle(e.querySelector('.sp-message-translation')!).fontSize),style:getComputedStyle(e.querySelector('.sp-message-translation')!).fontStyle}));
  expect(styles.translation).toBeLessThan(styles.source);expect(styles.style).toBe('italic');
  await user.getByRole('button',{name:'Ẩn bản dịch',exact:true}).click();await expect(user.locator('.sp-message-translation')).toHaveCount(0);
  await user.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).focus();await page.keyboard.press('Enter');await expect(user.locator('.sp-message-translation')).toBeVisible();expect(requests).toHaveLength(3);
  await bot.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).click();await expect(bot.locator('.sp-message-translation')).toBeVisible();
  await page.screenshot({path:`.local/speaking-learning-upgrade/message-actions/${mode.replaceAll(' ','-')}-${info.project.name}.png`});
  for(const width of [320,430,768,1280]){
   await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const button of await user.locator('.sp-message-actions button').all()){const rect=await button.boundingBox();expect(rect!.width).toBeGreaterThanOrEqual(44);expect(rect!.height).toBeGreaterThanOrEqual(36)}
   for(const palette of ['sunshine','sakura','mint','night']){
    await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
    await expect(user.locator('.sp-message-translation')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   }
  }
  await page.emulateMedia({reducedMotion:'reduce'});await user.getByRole('button',{name:'Nghe câu trả lời của bạn',exact:true}).click();await voice(page,'onstart');expect(await user.locator('.audio-speaking').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await page.keyboard.press('Escape');
  await page.reload();await expect(page.locator('.sp-message-translation')).toHaveCount(0);await expect(page.locator('.sp-attempt .sp-user')).toContainText('I enjoy meeting new people.');
 });
}

test('translation cancellation never leaks late text into another session',async({page})=>{
 let release:()=>void=()=>{};const held=new Promise<void>(r=>{release=r});
 await page.route('**/api/translate',async r=>{await held;await r.fulfill({json:{translated:'Bản dịch cũ không được hiển thị.'}}).catch(()=>{})});
 await setup(page,'Opinions');const opening=page.locator('.sp-current-question');
 await opening.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true}).click();await expect(opening.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true})).toBeDisabled();
 await page.keyboard.press('Escape');await expect(opening.getByRole('button',{name:'Dịch sang tiếng Việt',exact:true})).toBeEnabled();
 await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();release();await expect(page.getByRole('heading',{name:'What would you like to talk about?'})).toBeVisible();await expect(page.locator('.sp-message-translation')).toHaveCount(0);
});

test('history cards show distinct mode icons and level badges in rail and full archive',async({page},info)=>{
 for(const mode of ['Roleplay','Opinions','Your questions']){
  await setup(page,mode);await expect(page.getByLabel('Your speaking response')).toBeVisible();await expect(page.locator('.sp-lesson')).toHaveAttribute('data-save-state','saved');
 }
 await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();
 if(info.project.name==='mobile')await page.getByRole('button',{name:'Lịch sử Speaking',exact:true}).click();
 for(const mode of ['Roleplay','Opinions','Your questions']){
  const badge=page.locator('.sp-history-mode').filter({hasText:mode});await expect(badge).toBeVisible();await expect(badge.locator('svg')).toHaveCount(1);
 }
 await expect(page.locator('.sp-history-level')).toHaveCount(3);await expect(page.locator('.sp-history-level').first()).toHaveText('CEFR B1');
 expect(new Set(await page.locator('.sp-history-mode svg').evaluateAll(icons=>icons.map(icon=>icon.innerHTML))).size).toBe(3);
 await page.screenshot({path:`.local/speaking-learning-upgrade/message-actions/history-badges-${info.project.name}.png`});
 await page.goto('/speaking/history');await expect(page.locator('.sp-history-badges')).toHaveCount(3);expect(await page.locator('.sp-history-card-link').first().evaluate(e=>getComputedStyle(e).display)).toBe('block');
 for(const width of [320,390,768,1280]){
  await page.setViewportSize({width,height:900});
  for(const palette of ['sunshine','sakura','mint','night']){
   await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   const badge=page.locator('.sp-history-mode').filter({hasText:'Your questions'});await expect(badge).toBeVisible();
   expect(await badge.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   if(width===390&&info.project.name==='mobile')await page.screenshot({path:`.local/speaking-learning-upgrade/message-actions/history-${palette}.png`});
  }
 }
 await page.locator('.sp-history-card-link').first().focus();await page.keyboard.press('Enter');await expect(page.getByLabel('Your speaking response')).toBeVisible();
});
