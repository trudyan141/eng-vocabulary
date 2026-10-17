import { test, expect } from '@playwright/test';

for (const width of [320, 390, 430, 768, 1280]) test(`news, words and diagnostic controls follow four themes at ${width}px`, async ({page}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({width, height:900});
  await page.route('**/api/news?**', route => route.fulfill({json:{success:true,articles:[{id:'fixture',title:'A little reading practice every day',description:'A synthetic description recovered from publisher metadata.',link:'https://example.com/story',imageUrl:'/brand-mark.svg',source:'Fixture News',sourceId:'fixture',pubDate:''}]}}));
  await page.goto('/settings');
  await expect(page.getByRole('button',{name:'Light',exact:true})).toBeEnabled();
  await page.evaluate(async () => {
    localStorage.setItem('custom_news_sources',JSON.stringify([{id:'fixture',name:'Fixture News',url:'https://example.com',description:'',imageUrl:''}]));
    const db = await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open('vocabulary-app');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
    await new Promise<void>((resolve,reject)=>{const tx=db.transaction('words','readwrite');tx.objectStore('words').put({id:'theme-word',word:'Beautiful',meanings:[{partOfSpeech:'adjective',definitions:[{definition:'Pleasing to the senses',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}],examples:[],createdAt:1,updatedAt:1});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close();
  });
  for (const [palette,mode,label] of [['Nắng Mật Ong','Light','sunshine'],['Vườn Hoa Anh Đào','Light','sakura'],['Mây Bạc Hà','Light','mint'],['Nắng Mật Ong','Dark','night']]) {
    await page.goto('/settings');
    await page.getByRole('button',{name:palette,exact:true}).click();
    await page.getByRole('button',{name:mode,exact:true}).click();
    await page.goto('/reading/today-news');
    await expect(page.getByText('A synthetic description recovered from publisher metadata.')).toBeVisible();
    await expect(page.locator('.news-page img')).toHaveAttribute('referrerpolicy','no-referrer');
    expect(await page.locator('.news-hero').evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
    await page.getByRole('button',{name:'Add News Source',exact:true}).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog').getByRole('button',{name:/Đóng/})).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Add News Source',exact:true})).toBeFocused();
    await page.screenshot({path:`.local/news-theme-fix/news-${width}-${label}.png`,fullPage:true});
    for(const path of ['/vocabulary/my-words','/skills/assessment']){
      await page.goto(path);
      if(path.includes('my-words')){
        const buttons=page.getByRole('button',{name:/Play audio \((UK|US)\)/});
        await expect(buttons).toHaveCount(2);
        const boxes=await Promise.all((await buttons.all()).map(b=>b.boundingBox()));
        for(const box of boxes){expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44)}
        expect(boxes[1]!.x-(boxes[0]!.x+boxes[0]!.width)).toBeGreaterThanOrEqual(8);
      }else{
        const panel=await page.locator('.club-panel').first().boundingBox();
        const action=await page.getByRole('button',{name:'Bắt đầu bài đánh giá mới',exact:true}).boundingBox();
        expect(action!.y-panel!.y-panel!.height).toBeGreaterThanOrEqual(20);
        await expect(page.getByRole('button',{name:'Bắt đầu bài đánh giá mới',exact:true})).toBeDisabled();
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      await page.screenshot({path:`.local/news-theme-fix/${path.includes('my-words')?'words':'assessment'}-${width}-${label}.png`,fullPage:true});
    }
  }
});

test('news empty, failed, loading and malformed-source states remain usable',async({page})=>{
  await page.goto('/reading/today-news');
  await expect(page.getByRole('button',{name:'Add News Source'})).toBeVisible();
  await page.evaluate(()=>localStorage.setItem('custom_news_sources',JSON.stringify([{id:'fixture',name:'Fixture News',url:'https://example.com'}])));
  await page.route('**/api/news?**',async route=>{await new Promise(resolve=>setTimeout(resolve,400));await route.fulfill({status:502,json:{success:false}})});
  await page.reload();
  await expect(page.getByText('Loading your news feed...')).toBeVisible();
  await expect(page.getByText('Failed to fetch news. Please try again.')).toBeVisible();
  await page.unroute('**/api/news?**');
  await page.route('**/api/news?**',route=>route.fulfill({json:{success:true,articles:[]}}));
  await page.getByRole('button',{name:'Try Again',exact:true}).click();
  await expect(page.getByRole('heading',{name:'No articles found'})).toBeVisible();
});
