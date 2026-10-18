import { test, expect, type Page } from '@playwright/test';

async function fixture(page: Page) {
  // Only synthetic text is added to an isolated browser context; routes/layout are real.
  await page.locator('main').evaluate(main => {
    const section = document.createElement('section');
    section.id = 'lookup-fixture';
    section.innerHTML = '<p id="lookup-first">garden</p><p id="lookup-second">journey</p><textarea aria-label="Synthetic editing">garden</textarea><button>garden</button><code>garden</code><p data-word-lookup-ignore>garden</p><p id="lookup-phrase">two words</p>';
    main.prepend(section);
  });
}
async function select(page: Page, selector = '#lookup-first') {
  await page.locator(selector).evaluate(element => {
    (document.activeElement as HTMLElement | null)?.blur();
    const range = document.createRange(); range.selectNodeContents(element);
    const selection = window.getSelection()!; selection.removeAllRanges(); selection.addRange(range);
  });
}
const popup = (page: Page, word = 'garden') => page.getByRole('dialog', { name: `Study ${word}`, exact: true });

test('shared selection is lazy, excludes editing/controls, Fast error/retry and stale responses, route cleanup', async ({ page }) => {
  let requests = 0, fail = true;
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/translate', async route => {
    requests++;
    const body = route.request().postDataJSON();
    if (body.text === 'journey') { await held; await route.fulfill({ json: { translated: 'hành trình' } }).catch(() => {}); return; }
    await route.fulfill(fail ? { status: 503, json: { error: 'Synthetic unavailable' } } : { json: { translated: 'khu vườn' } });
  });
  await page.goto('/'); await fixture(page);
  for (const selector of ['#lookup-fixture button', '#lookup-fixture code', '#lookup-fixture [data-word-lookup-ignore]', '#lookup-phrase']) {
    await select(page, selector); await page.waitForTimeout(250); await expect(popup(page)).toHaveCount(0);
  }
  await page.getByRole('textbox', { name: 'Synthetic editing' }).evaluate(element => { (element as HTMLTextAreaElement).focus(); (element as HTMLTextAreaElement).select(); });
  await page.waitForTimeout(250); await expect(popup(page)).toHaveCount(0);
  await select(page); await expect(popup(page)).toBeVisible(); expect(requests).toBe(0);
  await popup(page).getByRole('button', { name: 'Fast', exact: true }).click();
  await expect(popup(page).getByRole('status')).toHaveText(/Chưa dịch được/);
  fail = false;
  await popup(page).getByRole('button', { name: 'Fast', exact: true }).click();
  await expect(popup(page).getByRole('status')).toHaveText('khu vườn');
  await page.keyboard.press('Escape'); await expect(popup(page)).toHaveCount(0);
  await select(page); await expect(popup(page)).toBeVisible();
  await page.keyboard.press('Escape'); await expect(popup(page)).toHaveCount(0);
  await select(page, '#lookup-second'); await expect(popup(page, 'journey')).toBeVisible();
  await popup(page, 'journey').getByRole('button', { name: 'Fast', exact: true }).click();
  await page.keyboard.press('Escape');
  await select(page); await expect(popup(page)).toBeVisible(); release();
  await expect(popup(page).getByText('hành trình', { exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  // Next Link navigation exercises the persistent root layout's route cleanup.
  await page.locator('main').evaluate(main => {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/settings"]');
    if (link) { const trigger = document.createElement('button'); trigger.id = 'route-trigger'; trigger.onclick = () => link.click(); main.append(trigger); }
  });
  await select(page, '#lookup-second'); await expect(popup(page, 'journey')).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLElement>('#route-trigger')!.click());
  await expect(page).toHaveURL(/\/settings/); await expect(page.locator('.word-tooltip')).toHaveCount(0);
});

test('Study/save works outside Reading and retains word + flashcard after reload', async ({ page }) => {
  await page.route('**/api.dictionaryapi.dev/**', route => route.abort());
  await page.route('**/api/dictionary?**', route => route.fulfill({ json: [{ word: 'garden', phonetic: '/ˈɡɑːdən/', phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A place for plants.' }] }] }] }));
  await page.route('**/api/translate', route => {
    const body = route.request().postDataJSON();
    return route.fulfill({ json: body.texts ? { translations: body.texts.map(() => 'Nơi trồng cây.') } : { translated: 'khu vườn' } });
  });
  await page.goto('/vocabulary/my-words');
  await expect(page.getByRole('heading', { name: 'No words saved yet', exact: true })).toBeVisible();
  await fixture(page); await select(page);
  await popup(page).getByRole('button', { name: 'Study', exact: true }).click();
  await expect(popup(page).getByText('A place for plants.', { exact: true })).toBeVisible();
  await expect(popup(page).getByRole('region', { name: 'Nghĩa tiếng Việt' })).toContainText('khu vườn');
  await popup(page).getByRole('button', { name: 'Save', exact: true }).click();
  await expect(popup(page).getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
  const saved = await page.evaluate(async () => new Promise<{ words: number; cards: number }>((resolve, reject) => {
    const req = indexedDB.open('vocabulary-app'); req.onerror = () => reject(req.error);
    req.onsuccess = () => { const db = req.result, tx = db.transaction('cloudEntities'); const rows = tx.objectStore('cloudEntities').getAll(); tx.oncomplete = () => { const active = rows.result.filter(row => !row.deleted && row.scope === 'guest'); resolve({ words: active.filter(row => row.kind === 'words').length, cards: active.filter(row => row.kind === 'flashcards').length }); db.close(); }; };
  }));
  expect(saved).toEqual({ words: 1, cards: 1 });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'garden', exact: true })).toBeVisible();
  await page.reload(); await fixture(page); await select(page);
  await popup(page).getByRole('button', { name: 'Study', exact: true }).click();
  await expect(popup(page).getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
});

test('one popup on Reading word clicks, preserves contextual saving', async ({ page }) => {
  await page.route('**/api.dictionaryapi.dev/**', route => route.abort());
  await page.route('**/api/dictionary?**', route => route.fulfill({ json: [{ word: 'garden', phonetic: '/ˈɡɑːdən/', phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A place for plants.' }] }] }] }));
  await page.route('**/api/translate', route => { const b = route.request().postDataJSON(); return route.fulfill({ json: b.texts ? { translations: b.texts.map(() => 'Nơi trồng cây.') } : { translated: 'khu vườn' } }); });
  await page.goto('/reading/practice-reading');
  await page.getByRole('button', { name: /A Garden for Everyone Bài mẫu/ }).click();
  await page.locator('article span.cursor-pointer').filter({ hasText: /^garden[.,]?$/i }).first().click();
  await expect(page.locator('.word-tooltip')).toHaveCount(1);
  await popup(page, 'garden').getByRole('button', { name: 'Study', exact: true }).click();
  await expect(popup(page).getByRole('region', { name: 'Nghĩa tiếng Việt' })).toContainText('khu vườn');
  await popup(page).getByRole('button', { name: 'Save', exact: true }).click();
  await expect(popup(page).getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
  const contexts = await page.evaluate(async () => new Promise<number>((resolve, reject) => {
    const req = indexedDB.open('vocabulary-app'); req.onerror = () => reject(req.error);
    req.onsuccess = () => { const db = req.result, tx = db.transaction('cloudEntities'); const get = tx.objectStore('cloudEntities').get(JSON.stringify(['guest', 'readingLearning', 'curated-garden-a2-v1'])); get.onsuccess = () => { resolve(get.result.value.contexts.length); db.close(); }; };
  }));
  expect(contexts).toBe(1);
});
