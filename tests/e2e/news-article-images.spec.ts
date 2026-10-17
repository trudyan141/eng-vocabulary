import {test,expect} from '@playwright/test';
test('cached news reader removes profile images but keeps editorial photos',async({page})=>{
 await page.route('**/editorial.jpg',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect width="600" height="300" fill="#777"/></svg>'}));
 await page.addInitScript(()=>{
  const article={id:'fixture',title:'A synthetic news story about learning',link:'https://example.com/story',source:'Fixture',sourceId:'fixture',description:'Synthetic story',pubDate:'',imageUrl:'https://cdn-avatars.huggingface.co/author.jpg'};
  localStorage.setItem('reading_article',JSON.stringify(article));
  localStorage.setItem('reading_article_detail',JSON.stringify({...article,content:'A long synthetic paragraph describes how people learn new things together.\n\n[[IMAGE:https://cdn-avatars.huggingface.co/reader.jpg]]\n\n[[IMAGE:https://example.com/avatars/voter.svg]]\n\n[[IMAGE:https://example.com/editorial.jpg]]\n\nThe second paragraph describes an actual story instead of reader profile information.'}));
 });
 await page.goto('/reading/today-news');await expect(page.locator('.reader-content')).toContainText('The second paragraph');
 await expect(page.locator('.reader-content img')).toHaveCount(1);await expect(page.locator('.reader-content img')).toHaveAttribute('src','https://example.com/editorial.jpg');
 await expect(page.locator('img[src*="cdn-avatars"],img[src*="/avatars/voter"]')).toHaveCount(0);
 await page.screenshot({path:`.local/news-sources-pagination/reader-images-${test.info().project.name}.png`,fullPage:true});
});
