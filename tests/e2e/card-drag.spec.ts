import { test, expect, type Page } from '@playwright/test';

async function dragTo(page: Page, x: number, y: number) {
  const pet = page.getByRole('button', { name: 'Di chuyển Pami', exact: true });
  const box = (await pet.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 40);await page.mouse.down();
  await page.mouse.move(x + 40, y + 40, { steps: 12 });await page.mouse.up();
  const dropped = (await pet.boundingBox())!;
  expect(Math.abs(dropped.x - x)).toBeLessThanOrEqual(1);expect(Math.abs(dropped.y - y)).toBeLessThanOrEqual(1);
}

test('manual Pami drop does not snap away from content or sidebar and survives reload', async ({ page }, info) => {
  await page.goto('/');const pet = page.getByRole('button', { name: 'Di chuyển Pami', exact: true });await expect(pet).toBeVisible();
  const input = (await page.locator('.desk-search input').boundingBox())!;
  const target = { x: input.x + 8, y: input.y + 8 };
  await dragTo(page, target.x, target.y);
  await page.reload();await expect(pet).toBeVisible();
  const restored = (await pet.boundingBox())!;expect(Math.abs(restored.x - target.x)).toBeLessThanOrEqual(1);expect(Math.abs(restored.y - target.y)).toBeLessThanOrEqual(1);
  await dragTo(page, 16, 84);await pet.focus();await page.keyboard.press('ArrowRight');expect((await pet.boundingBox())!.x).toBe(32);
  await page.screenshot({ path: `.local/ui-ux-refresh/card-drag/drop-${info.project.name}.png` });
  await page.setViewportSize({ width: 320, height: 600 });const small = (await pet.boundingBox())!;expect(small.x).toBeGreaterThanOrEqual(0);expect(small.x + small.width).toBeLessThanOrEqual(320);
  await page.getByRole('button',{name:'Tuỳ chọn Pami',exact:true}).click();const menu=(await page.locator('.floating-pami-menu').boundingBox())!;expect(menu.x).toBeGreaterThanOrEqual(0);expect(menu.x+menu.width).toBeLessThanOrEqual(320);expect(menu.y).toBeGreaterThanOrEqual(0);expect(menu.y+menu.height).toBeLessThanOrEqual(600);
});

test('colored cards derive their edge and shadow from their own surface in every theme', async ({ page }, info) => {
  await page.goto('/skills');await page.getByRole('button',{name:'Tạo lộ trình luyện tập',exact:true}).click();await expect(page).toHaveURL(/skills\/roadmap/);await page.goto('/skills');
  const cards = page.locator('.club-tool');await expect(cards).toHaveCount(3);
  for (const palette of ['sunshine', 'sakura', 'mint', 'night']) {
    await page.evaluate(p => {document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light';document.documentElement.classList.toggle('dark',p==='night')},palette);
    const colors = await cards.evaluateAll(nodes => nodes.map(e => { const s = getComputedStyle(e); return { fill:s.backgroundColor,border:s.borderBottomColor,shadow:s.boxShadow }; }));
    expect(new Set(colors.map(c=>c.border)).size).toBe(3);expect(new Set(colors.map(c=>c.shadow)).size).toBe(3);
    for (const color of colors) { expect(color.shadow).not.toBe('none');expect(color.shadow).toContain(color.border); }
    if (palette === 'sunshine') await page.screenshot({ path: `.local/ui-ux-refresh/card-drag/cards-${info.project.name}.png`, fullPage:true });
  }
  await page.goto('/');const activity = await page.locator('.activity-panel').evaluateAll(nodes => nodes.map(e => getComputedStyle(e).boxShadow));expect(new Set(activity).size).toBe(3);
});

test('word suggestions and specimen action are plain text; saved words keep a real inset and search behavior', async ({ page }, info) => {
  await page.route('**/api/dictionary?**',r=>r.fulfill({json:[{word:'learn',phonetic:'/lɜːn/',phonetics:[],meanings:[{partOfSpeech:'verb',definitions:[{definition:'To gain knowledge.',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}]}]}));
  await page.goto('/');await expect(page.locator('.desk-search input')).toBeVisible();
  await page.evaluate(async()=>{const r=indexedDB.open('vocabulary-app');const db=await new Promise<IDBDatabase>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});await new Promise<void>((resolve,reject)=>{const tx=db.transaction('words','readwrite');['learn','fluent','beautiful'].forEach((word,i)=>tx.objectStore('words').put({id:`plain-${i}`,word,ukIpa:'/fixture/',meanings:[],examples:[],createdAt:i+1,updatedAt:i+1}));tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close()});
  await page.reload();await expect(page.locator('.shelf-word')).toHaveCount(3);
  for (const action of await page.locator('.text-action').all()) { const style=await action.evaluate(e=>{const s=getComputedStyle(e);return {bg:s.backgroundColor,border:s.borderWidth,shadow:s.boxShadow}});expect(style.bg).toBe('rgba(0, 0, 0, 0)');expect(style.border).toBe('0px');expect(style.shadow).toBe('none'); }
  const insets = await page.locator('.shelf-word').evaluateAll(nodes=>nodes.map(e=>({left:parseFloat(getComputedStyle(e).paddingLeft),right:parseFloat(getComputedStyle(e).paddingRight),radius:getComputedStyle(e).borderRadius})));for(const row of insets){expect(row.left).toBeGreaterThanOrEqual(16);expect(row.right).toBeGreaterThanOrEqual(16);expect(row.radius).toBe('0px')}
  await page.screenshot({path:`.local/ui-ux-refresh/card-drag/words-${info.project.name}.png`,fullPage:true});
  await page.locator('.shelf-word').filter({hasText:'learn'}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('heading',{name:'learn',exact:true})).toBeVisible();
});
