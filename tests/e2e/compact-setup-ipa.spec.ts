import {test,expect} from '@playwright/test';
test('setup fits ordinary desktop and offers question prompts without nested scrolling',async({page},info)=>{
 if(info.project.name==='desktop')await page.setViewportSize({width:1280,height:720});
 await page.goto('/speaking/roleplay?new=1');await expect(page.locator('.sp-setup')).toBeVisible();
 await page.getByRole('button',{name:'Your questions',exact:true}).click();
 const prompts=page.locator('.sp-prompts button');await expect(prompts).toHaveCount(3);await prompts.first().click();await expect(page.locator('#speaking-setup')).not.toHaveValue('');
 const geometry=await page.evaluate(()=>({body:getComputedStyle(document.documentElement).overflowY,inner:document.querySelector('.sp-workspace')!.scrollHeight-document.querySelector('.sp-workspace')!.clientHeight}));expect(geometry.body).toBe('hidden');if(info.project.name==='desktop')expect(geometry.inner).toBeLessThanOrEqual(1);
});
test('old word can load missing IPA in collapsed header and retain it after reload',async({page})=>{
 await page.route('**/api.dictionaryapi.dev/**',r=>r.fulfill({json:[{word:'learn',phonetics:[{text:'/lɜːn/',audio:'https://example.test/learn-uk.mp3'},{text:'/lɝːn/',audio:'https://example.test/learn-us.mp3'}],meanings:[]}]}));
 await page.goto('/vocabulary/my-words');await expect(page.getByRole('heading',{name:'My Words',exact:true})).toBeVisible();
 await page.evaluate(async()=>{const q=indexedDB.open('vocabulary-app');const db=await new Promise<IDBDatabase>(r=>{q.onsuccess=()=>r(q.result)});const tx=db.transaction('words','readwrite');tx.objectStore('words').put({id:'missing-ipa',word:'learn',meanings:[],examples:[],createdAt:1,updatedAt:1});await new Promise<void>(r=>{tx.oncomplete=()=>r()});db.close()});await page.reload();
 await page.getByRole('button',{name:'Tải IPA',exact:true}).click();await expect(page.locator('.saved-word-accent[data-accent=uk]')).toContainText('/lɜːn/');await expect(page.locator('.saved-word-accent[data-accent=us]')).toContainText('/lɝːn/');await page.reload();await expect(page.locator('.saved-word-accent[data-accent=uk]')).toContainText('/lɜːn/');await expect(page.getByRole('button',{name:'Tải IPA',exact:true})).toHaveCount(0);
});
