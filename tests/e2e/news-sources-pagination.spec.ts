import {test,expect} from '@playwright/test';

const sources=Array.from({length:18},(_,i)=>({id:`s${i}`,name:`Source ${i} — Long website name for reading practice`,url:`https://source${i}.example.com/long-address`,description:'',imageUrl:''}));
const article=(i:number)=>({id:`a${i}`,title:`A useful article number ${i} for reading practice`,description:'A synthetic description for reading practice.',link:`https://example.com/article/${i}`,pubDate:'',source:'Fixture',sourceId:'fixture'});

test('source popup filters, deletes, restores focus; load more keeps cards and retries only missing pages',async({page})=>{
 let failed=false;
 await page.addInitScript(s=>localStorage.setItem('custom_news_sources',JSON.stringify(s)),sources.slice(0,2));
 await page.route('**/api/news?**',async route=>{
  const url=new URL(route.request().url());const offset=Number(url.searchParams.get('offset'));const second=url.searchParams.get('url')?.includes('source1.');
  if(second){await route.fulfill({json:{success:true,articles:[],hasMore:false,nextOffset:0}});return;}
  if(offset===12&&!failed){failed=true;await route.fulfill({status:502,json:{success:false}});return;}
  await route.fulfill({json:{success:true,articles:offset===0?Array.from({length:12},(_,i)=>article(i)):[article(11),article(12)],nextOffset:offset+12,hasMore:offset===0}});
 });
 await page.goto('/reading/today-news');await expect(page.locator('.news-page .group')).toHaveCount(12);
 await page.getByRole('button',{name:'Load more',exact:true}).click();await expect(page.getByRole('status')).toContainText('Some sources');await expect(page.locator('.news-page .group')).toHaveCount(12);
 await page.getByRole('button',{name:'Try Again',exact:true}).click();await expect(page.locator('.news-page .group')).toHaveCount(13);await expect(page.getByRole('button',{name:'Load more',exact:true})).toHaveCount(0);
 const picker=page.getByRole('button',{name:'All Sources (2)',exact:true});await picker.click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(picker).toBeFocused();await picker.click();await page.getByRole('button',{name:/Source 0 — Long website name/,exact:false}).first().click();
 await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.locator('.news-page .group')).toHaveCount(12);
 await page.locator('.news-source-picker').click();
 const selected=page.locator('.news-source-choice[aria-pressed="true"]');
 expect(await selected.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:`Remove ${sources[0].name}`,exact:true}).click();
 await expect(page.getByRole('dialog').getByText(sources[0].name,{exact:true})).toHaveCount(0);
 await expect.poll(()=>page.evaluate(async()=>{const q=indexedDB.open('vocabulary-app');return new Promise<number>((resolve,reject)=>{q.onsuccess=()=>{const db=q.result,r=db.transaction('cloudEntities').objectStore('cloudEntities').get(JSON.stringify(['guest','local','custom_news_sources']));r.onsuccess=()=>{resolve(r.result.value.length);db.close()};r.onerror=()=>reject(r.error)}})})).toBe(1);
 await page.keyboard.press('Escape');await expect(page.locator('.news-source-picker')).toContainText('All Sources (1)');
});

for(const width of [320,390,430,768,1280])test(`many sources fit popup and page at ${width}px in four themes`,async({page},info)=>{
 test.skip(info.project.name!=='desktop');test.setTimeout(120_000);await page.setViewportSize({width,height:900});
 await page.route('**/api/news?**',route=>route.fulfill({json:{success:true,articles:[article(0)],nextOffset:12,hasMore:true}}));
 await page.addInitScript(s=>localStorage.setItem('custom_news_sources',JSON.stringify(s)),sources);
 for(const [palette,mode,label] of [['Nắng Mật Ong','Light','sunshine'],['Vườn Hoa Anh Đào','Light','sakura'],['Mây Bạc Hà','Light','mint'],['Nắng Mật Ong','Dark','night']]){
  await page.goto('/settings');await page.getByRole('button',{name:palette,exact:true}).click();await page.getByRole('button',{name:mode,exact:true}).click();
  await page.goto('/reading/today-news');await expect(page.locator('.news-page .group')).toHaveCount(1);await page.locator('.news-source-picker').click();
  const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.locator('.news-source-row')).toHaveCount(18);
  expect(await dialog.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const toolbarBoxes=await page.locator('.news-toolbar > button').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}}));
  for(let i=1;i<toolbarBoxes.length;i++){const a=toolbarBoxes[i-1],b=toolbarBoxes[i];expect(b.top>=a.bottom+8||b.left>=a.right+8).toBe(true);}
  const row=dialog.locator('.news-source-row').first();expect(await row.evaluate(el=>getComputedStyle(el).display)).toBe('grid');
  const name=row.locator('strong'),address=row.locator('.news-source-choice span'),remove=row.getByRole('button',{name:/Remove/});
  const nameBox=await name.boundingBox(),addressBox=await address.boundingBox(),removeBox=await remove.boundingBox();
  expect(addressBox!.y).toBeGreaterThanOrEqual(nameBox!.y+nameBox!.height+4);expect(removeBox!.x).toBeGreaterThanOrEqual(nameBox!.x+nameBox!.width+8);
  await expect(remove.locator('.lucide-trash-2')).toHaveCount(1);
  await expect(dialog.getByRole('button',{name:'Remove all sources',exact:true})).toHaveAttribute('data-intent','danger');
  const reset=dialog.getByRole('button',{name:'Remove all sources',exact:true});
  expect(await reset.evaluate(el=>{const probe=document.createElement('span');probe.style.color='var(--danger)';el.append(probe);const expected=getComputedStyle(probe).color;probe.remove();return getComputedStyle(el).color===expected;})).toBe(true);
  const choice=dialog.locator('.news-source-choice').first();expect(await choice.evaluate(el=>getComputedStyle(el).minHeight)).toBe('44px');
  await dialog.getByRole('button',{name:'Remove all sources',exact:true}).scrollIntoViewIfNeeded();await expect(dialog.getByRole('button',{name:'Remove all sources',exact:true})).toBeInViewport();
  await page.screenshot({path:`.local/news-sources-pagination/popup-${width}-${label}.png`});await page.keyboard.press('Escape');await expect(page.locator('.news-source-picker')).toBeFocused();
  await page.getByRole('button',{name:'Add News Source',exact:true}).click();await expect(page.getByLabel('Website URL')).toBeVisible();await page.keyboard.press('Escape');
 }
 // Browser layout equivalent of 200% zoom: halve CSS viewport at same physical size.
 if(width===1280){await page.setViewportSize({width:640,height:450});await page.locator('.news-source-picker').click();expect(await page.getByRole('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);await page.screenshot({path:'.local/news-sources-pagination/zoom200.png'});}
});

test('empty, delayed, failed feed and add/reset controls stay usable',async({page})=>{
 let state='loading';
 await page.route('**/api/news?**',async route=>{
   if(state==='loading')await new Promise(resolve=>setTimeout(resolve,700));
   await route.fulfill(state==='error'?{status:502,json:{success:false}}:{json:{success:true,articles:[],hasMore:false,nextOffset:0}});
 });
 await page.route('**/api/news/meta?**',route=>route.fulfill({json:{success:true,data:sources[0]}}));
 await page.goto('/reading/today-news');await page.getByRole('button',{name:'Add News Source',exact:true}).click();
 await page.getByLabel('Website URL').fill(sources[0].url);await page.getByRole('button',{name:'Add Source',exact:true}).click();
 await expect(page.getByText('Loading your news feed...')).toBeVisible();await expect(page.getByRole('heading',{name:'No articles found'})).toBeVisible();
 state='error';await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.getByText('Failed to fetch news. Please try again.')).toBeVisible();
 state='empty';await page.getByRole('button',{name:'Try Again',exact:true}).click();await expect(page.getByRole('heading',{name:'No articles found'})).toBeVisible();
 await page.locator('.news-source-picker').click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Remove all sources',exact:true}).click();
 await page.keyboard.press('Escape');await expect(page.locator('.news-source-picker')).toHaveCount(0);await expect(page.getByRole('button',{name:'Load more',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>localStorage.getItem('custom_news_sources'))).toBe(null);
});
