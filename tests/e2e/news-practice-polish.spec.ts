import {test,expect} from '@playwright/test';
for(const width of [320,390,430,768,1280])test(`illustrated practice puts all nine activities first at ${width}px in four themes`,async({page},info)=>{
 test.skip(info.project.name!=='desktop');test.setTimeout(120_000);await page.setViewportSize({width,height:900});
 for(const [palette,mode,label] of [['Nắng Mật Ong','Light','sunshine'],['Vườn Hoa Anh Đào','Light','sakura'],['Mây Bạc Hà','Light','mint'],['Nắng Mật Ong','Dark','night']]){
  await page.goto('/settings');await page.getByRole('button',{name:palette,exact:true}).click();await expect(page.getByRole('button',{name:palette,exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('button',{name:mode,exact:true})).toBeEnabled();await page.getByRole('button',{name:mode,exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');
  await page.goto('/practice');await expect(page.locator('html')).toHaveAttribute('data-theme',mode==='Dark'?'dark':'light');await expect(page.locator('html')).toHaveAttribute('data-palette',label==='night'?'sunshine':label);
  await expect(page.getByLabel('Mức luyện Listening')).toBeEnabled();await expect(page.locator('.practice-activity')).toHaveCount(9);await expect(page.locator('.practice-activity-art .pami-sprite')).toHaveCount(9);
  await page.getByLabel('Mức luyện Listening').selectOption('C1');await page.getByLabel('Mức luyện Speaking').selectOption('A2');
  await expect(page.locator('a[href*="type=connected_speech"]')).toHaveAttribute('href',/level=C1/);await expect(page.locator('a[href*="/speaking/shadowing"]')).toHaveAttribute('href',/level=A2/);
  expect(await page.locator('.practice-discover').evaluate(el=>{const a=document.querySelector('.practice-activity-grid:last-of-type')!;return !!(a.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)})).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByText('Chọn mức nào để luyện vừa sức?',{exact:true}).click();await expect(page.getByText('Chọn mức nghe hiểu phần lớn ý chính',{exact:false})).toBeVisible();
  await page.screenshot({path:`.local/news-practice-polish/practice-${width}-${label}.png`,fullPage:true});
 }
});
test('missing and broken article images use the same default illustration',async({page})=>{
 await page.route('**/deliberately-broken.jpg',r=>r.fulfill({status:404,body:''}));
 await page.route('**/api/news?**',r=>r.fulfill({json:{success:true,articles:[{id:'one',title:'Article without an available image',description:'First summary',link:'https://example.com/one',source:'Fixture',sourceId:'f',pubDate:''},{id:'two',title:'Article with a broken image address',description:'Second summary',link:'https://example.com/two',imageUrl:'/deliberately-broken.jpg',source:'Fixture',sourceId:'f',pubDate:''}]}}));
 await page.goto('/reading/today-news');await page.evaluate(()=>localStorage.setItem('custom_news_sources',JSON.stringify([{id:'f',name:'Fixture',url:'https://example.com'}])));await page.reload();
 const images=page.locator('.news-page .group img');await expect(images).toHaveCount(2);for(const image of await images.all())await expect(image).toHaveAttribute('src','/brand/news-placeholder.svg');
 expect(await images.evaluateAll(nodes=>nodes.every(node=>(node as HTMLImageElement).complete&&(node as HTMLImageElement).naturalWidth>0))).toBe(true);
 await page.screenshot({path:`.local/news-practice-polish/default-news-${test.info().project.name}.png`,fullPage:true});
});
