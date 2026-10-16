import {test,expect} from '@playwright/test';
test('settings switches share pill geometry in every palette and remain keyboard operable',async({page},info)=>{
 await page.goto('/settings');const switches=page.getByRole('switch');await expect(switches.first()).toBeVisible();expect(await switches.count()).toBeGreaterThanOrEqual(4);
 for(const palette of ['sunshine','sakura','mint','night']){
  await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light';document.documentElement.classList.toggle('dark',p==='night')},palette);
  for(const control of await switches.all()){
   await expect(control).toHaveClass('ui-switch');const track=control.locator('.ui-switch-track');const geometry=await track.evaluate(e=>{const b=e.getBoundingClientRect(),i=e.firstElementChild!.getBoundingClientRect(),s=getComputedStyle(e);return {w:b.width,h:b.height,r:s.borderRadius,dy:Math.abs(b.y+b.height/2-i.y-i.height/2)}});expect(geometry).toEqual({w:48,h:28,r:'999px',dy:0});
  }
 }
 const control=page.getByRole('switch',{name:'Giảm chuyển động',exact:true});const before=await control.getAttribute('aria-checked');await control.focus();await page.keyboard.press('Space');await expect(control).toHaveAttribute('aria-checked',before==='true'?'false':'true');await page.screenshot({path:`.local/ui-ux-refresh/switch-${info.project.name}.png`});
});
test('missing dictionary IPA falls through empty/error Gemini models and persists in collapsed word header',async({page})=>{
 const calls:string[]=[];
 await page.route('**/api.dictionaryapi.dev/**',r=>r.fulfill({json:[{word:'deliberate',phonetics:[],meanings:[]}]}));await page.route('**/api/dictionary?**',r=>r.fulfill({json:[{word:'deliberate',phonetics:[],meanings:[]}]}));
 await page.route('**/api/skills/connection',r=>r.fulfill({json:{models:['gemini-test-empty','gemini-test-ok']}}));
 await page.route('**/v1beta/models/**',r=>{const model=r.request().url().split('/models/')[1].split(':')[0];calls.push(model);return model==='gemini-test-ok'?r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify({ukIpa:'/dɪˈlɪbərət/',usIpa:'/dɪˈlɪbərət/'})}]}}]}}):model==='gemini-test-empty'?r.fulfill({json:{candidates:[{content:{parts:[{text:'{}'}]}}]}}):r.fulfill({status:404,json:{error:{message:'Synthetic model missing'}}})});
 await page.goto('/vocabulary/my-words');await expect(page.getByRole('heading',{name:'My Words',exact:true})).toBeVisible();
 await page.evaluate(async()=>{const r=indexedDB.open('vocabulary-app');const db=await new Promise<IDBDatabase>(resolve=>{r.onsuccess=()=>resolve(r.result)});const tx=db.transaction(['words','settings'],'readwrite');tx.objectStore('words').put({id:'fallback-ipa',word:'deliberate',meanings:[],examples:[],createdAt:1,updatedAt:1});tx.objectStore('settings').put({id:'app-settings',geminiApiKey:'synthetic',geminiSkillsModel:'gemini-test-first',mascotEnabled:false});await new Promise<void>(resolve=>{tx.oncomplete=()=>resolve()});db.close()});await page.reload();
 await page.getByRole('button',{name:'Tải IPA',exact:true}).click();await expect(page.locator('.saved-word-accent[data-accent=uk]')).toContainText('/dɪˈlɪbərət/');expect(calls).toEqual(['gemini-test-first','gemini-test-empty','gemini-test-ok']);await page.reload();await expect(page.locator('.saved-word-accent[data-accent=us]')).toContainText('/dɪˈlɪbərət/');
});
test('dictionary title includes IPA beside the word without overflow',async({page})=>{
 const entry={word:'resilient',phonetic:'/rɪˈzɪliənt/',phonetics:[],meanings:[{partOfSpeech:'adjective',synonyms:[],antonyms:[],definitions:[{definition:'Able to recover.',synonyms:[],antonyms:[]}]}]};
 await page.route('**/api.dictionaryapi.dev/**',r=>r.fulfill({json:[entry]}));await page.route('**/api/dictionary?**',r=>r.fulfill({json:[entry]}));await page.route('**/api/translate',r=>r.fulfill({json:{translated:'kiên cường'}}));
 await page.goto('/');await page.getByRole('button',{name:'resilient',exact:true}).click();const group=page.locator('.word-heading-with-ipa');await expect(group).toContainText('resilient');await expect(group.locator('.word-heading-ipa')).toHaveText('/rɪˈzɪliənt/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('saving before generated IPA arrives still enriches the persisted word',async({page})=>{
 let release!:()=>void;const held=new Promise<void>(resolve=>{release=resolve});
 const entry={word:'resilient',phonetics:[],meanings:[{partOfSpeech:'adjective',synonyms:[],antonyms:[],definitions:[{definition:'Able to recover.',synonyms:[],antonyms:[]}]}]};
 await page.route('**/api.dictionaryapi.dev/**',r=>r.fulfill({json:[entry]}));await page.route('**/api/dictionary?**',r=>r.fulfill({json:[entry]}));
 await page.route('**/api/translate',r=>{const data=r.request().postDataJSON();return r.fulfill({json:data.text?{translated:'kiên cường'}:{translations:data.texts.map(()=>'Có thể phục hồi.')}})});
 await page.route('**/v1beta/models/**',async r=>{const ipa=JSON.stringify(r.request().postDataJSON()).includes('Provide standard UK');if(ipa)await held;await r.fulfill({json:{candidates:[{content:{parts:[{text:JSON.stringify(ipa?{ukIpa:'/rɪˈzɪliənt/',usIpa:'/rɪˈzɪliənt/'}:{vietnamesePronunciation:'ri-zi-li-ờnt'})}],role:'model'},finishReason:'STOP'}]}})});
 await page.goto('/settings');await expect(page.getByRole('switch').first()).toBeVisible();await page.evaluate(async()=>{const r=indexedDB.open('vocabulary-app');const db=await new Promise<IDBDatabase>(resolve=>{r.onsuccess=()=>resolve(r.result)});const tx=db.transaction('settings','readwrite');tx.objectStore('settings').put({id:'app-settings',geminiApiKey:'synthetic',geminiSkillsModel:'gemini-test-first',mascotEnabled:false});await new Promise<void>(resolve=>{tx.oncomplete=()=>resolve()});db.close()});await page.goto('/');await page.reload();await page.getByRole('button',{name:'resilient',exact:true}).click();await page.getByRole('button',{name:'Save Word',exact:true}).click();await expect(page.getByRole('button',{name:'Saved',exact:true})).toBeDisabled();release();await expect(page.locator('.word-heading-ipa')).toHaveText('/rɪˈzɪliənt/');
 await page.goto('/vocabulary/my-words');await expect(page.locator('.saved-word-accent[data-accent=uk]')).toContainText('/rɪˈzɪliənt/');
});
