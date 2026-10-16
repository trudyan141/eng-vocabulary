import { test, expect } from '@playwright/test';

async function setup(page: import('@playwright/test').Page, liveWordMeaning = false) {
  await page.addInitScript(() => {
    const story = { id: 'word-meaning', title: 'Synthetic word meaning', cefrLevel: 'B1', duration: 3,
      content: 'An amazing journey.', createdAt: '2026-10-16T00:00:00Z', vocabularyWords: [
        { word: 'amazing', meaning: 'Fixture' }, { word: 'journey', meaning: 'Fixture' }] };
    localStorage.setItem('reading_stories', JSON.stringify([story]));
    localStorage.setItem('story_word-meaning', JSON.stringify(story));
  });
  await page.route('**/api.dictionaryapi.dev/**', route => {
    const word = route.request().url().split('/').pop()!;
    return route.fulfill({ json: [{ word, phonetics: [], meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: `${word} English definition`, synonyms: [], antonyms: [] }] }] }] });
  });
  await page.route('**/api/translate', async route => {
    const b=route.request().postDataJSON();const texts=b.texts||[b.text];if(texts.length===1&&['amazing','journey'].includes(texts[0]))return route.fallback();
    if (liveWordMeaning) return route.continue();
    await new Promise(resolve => setTimeout(resolve, 600));
    await route.fulfill({ json: {translations:texts.map(()=> 'Bản dịch định nghĩa riêng'),...(texts.length===1?{translated:'Bản dịch định nghĩa riêng'}:{})} });
  });
  await page.goto('/reading/practice-reading');
  if (await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).isVisible()) await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).click();
  await page.getByRole('button', { name: /Mở bài Synthetic word meaning/ }).click();
}

async function study(page: import('@playwright/test').Page, word = 'amazing') {
  await page.getByRole('button', { name: word, exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  return page.getByRole('dialog', { name: `Study ${word}`, exact: true });
}

test('word gloss appears separately from definitions, survives save/reload and never blocks dictionary', async ({ page }, info) => {
  let calls = 0;
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/translate', async route => {
    expect(route.request().postDataJSON().text).toBe('amazing');
    calls++;
    await held;
    await route.fulfill({ json: { translated: 'tuyệt vời' } });
  });
  await setup(page);
  const dialog = await study(page);
  const gloss = dialog.getByRole('region', { name: 'Nghĩa tiếng Việt', exact: true });
  await expect(gloss.getByText('Đang dịch nghĩa từ…', { exact: true })).toBeVisible();
  await expect(dialog.getByText('amazing English definition', { exact: true })).toBeVisible();
  release();
  await expect(gloss.getByText('tuyệt vời', { exact: true })).toBeVisible();
  await expect(dialog.getByText('→ Bản dịch định nghĩa riêng', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Synthetic word meaning',exact:true})).toBeVisible();
  if (await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).isVisible()) await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).click();
  await page.getByRole('button', { name: /Mở bài Synthetic word meaning/ }).click();
  await study(page);
  await expect(gloss.getByText('tuyệt vời', { exact: true })).toBeVisible();
  expect(calls).toBe(1);
  await page.screenshot({ path: `.local/reading-word-meaning/saved-${info.project.name}.png` });
});

test('invalid word translation shows retry and cannot masquerade as a Vietnamese gloss', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/translate', route => route.fulfill({ json: { translated: ++calls === 1 ? 'amazing' : 'tuyệt vời' } }));
  await setup(page);
  const dialog = await study(page);
  const gloss = dialog.getByRole('region', { name: 'Nghĩa tiếng Việt', exact: true });
  await expect(gloss.getByText('Chưa dịch được nghĩa của từ này.', { exact: true })).toBeVisible();
  await expect(dialog.getByText('amazing English definition', { exact: true })).toBeVisible();
  await gloss.getByRole('button', { name: 'Thử dịch lại', exact: true }).press('Enter');
  await expect(gloss.getByText('tuyệt vời', { exact: true })).toBeVisible();
});

test('switching words cancels stale gloss and keeps the new meaning', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  let started!: () => void;
  const ready = new Promise<void>(resolve => { started = resolve; });
  await page.route('**/api/translate', async route => {
    const word = route.request().postDataJSON().text;
    if (word === 'amazing') { started(); await held; }
    await route.fulfill({ json: { translated: word === 'amazing' ? 'STALE_MEANING' : 'hành trình' } }).catch(() => {});
  });
  await setup(page);
  const oldDialog = await study(page);
  await ready;
  await oldDialog.getByRole('button', { name: 'Close word details', exact: true }).click();
  const dialog = await study(page, 'journey');
  release();
  await expect(dialog.getByRole('region', { name: 'Nghĩa tiếng Việt', exact: true }).getByText('hành trình', { exact: true })).toBeVisible();
  await expect(page.getByText('STALE_MEANING', { exact: true })).toHaveCount(0);
});

test('live amazing has a Vietnamese word meaning', async ({ page }, info) => {
  test.skip(!process.env.RUN_LIVE_DICTIONARY, 'Live translation evidence is opt-in.');
  await setup(page, true);
  const dialog = await study(page);
  await expect(dialog.getByRole('region', { name: 'Nghĩa tiếng Việt', exact: true }).getByText(/tuyệt vời|kinh ngạc/i)).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: `.local/reading-word-meaning/live-${info.project.name}.png` });
});

test('older saved word without gloss translates on open without requiring dictionary network', async ({ page }) => {
  await page.route('**/api/translate', route => route.fulfill({ json: { translated: 'tuyệt vời' } }));
  await setup(page);
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('vocabulary-app');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('words', 'readwrite');
      tx.objectStore('words').put({ id: 'synthetic-old-amazing', word: 'amazing', meanings: [{ partOfSpeech: 'adjective',
        definitions: [{ definition: 'Older saved English definition', synonyms: [], antonyms: [] }] }], examples: [], createdAt: 1, updatedAt: 1 });
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    };
  }));
  let dictionaryRequests = 0;
  await page.route('**/api.dictionaryapi.dev/**', route => { dictionaryRequests++; return route.abort(); });
  const dialog = await study(page);
  await expect(dialog.getByText('Older saved English definition', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('region', { name: 'Nghĩa tiếng Việt', exact: true }).getByText('tuyệt vời', { exact: true })).toBeVisible();
  expect(dictionaryRequests).toBe(0);
});
