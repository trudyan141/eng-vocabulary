import { test, expect } from '@playwright/test';

const story = { id: 'study-speed', title: 'Synthetic study speed', cefrLevel: 'B1', duration: 3,
  createdAt: '2026-10-16T00:00:00Z', content: 'Curiosity supports learning.',
  vocabularyWords: [{ word: 'curiosity', meaning: 'Synthetic fixture' }, { word: 'learning', meaning: 'Synthetic fixture' }] };

async function seed(page: import('@playwright/test').Page) {
  await page.addInitScript(record => {
    localStorage.setItem('reading_stories', JSON.stringify([record]));
    localStorage.setItem(`story_${record.id}`, JSON.stringify(record));
  }, story);
  await page.goto('/reading/practice-reading');
  if (await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).isVisible()) await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).click();
  await page.getByRole('button', { name: /Mở bài Synthetic study speed/ }).click();
}

for (let run = 1; run <= 3; run++) test(`Study shows dictionary before slow enrichment ${run}`, async ({ page }, info) => {
  const enrichmentRequests: string[] = [];
  await page.route('**/api.dictionaryapi.dev/**', async route => {
    await new Promise(resolve => setTimeout(resolve, 100));
    await route.fulfill({ json: [{ word: 'curiosity', phonetics: [{ text: '/fixture/' }], meanings: [1, 2, 3].map(i => ({
      partOfSpeech: 'noun', definitions: [{ definition: `Synthetic definition ${i}`, example: `Synthetic example ${i}` }],
    })) }] });
  });
  await page.route('**/api/translate', async route => {
    enrichmentRequests.push(route.request().url());
    await new Promise(resolve => setTimeout(resolve, 1200));
    await route.fulfill({ json: {translations:(route.request().postDataJSON().texts||[route.request().postDataJSON().text]).map(()=> 'Bản dịch thử nghiệm'),translated:'Bản dịch thử nghiệm'} });
  });
  await seed(page);
  await page.getByRole('button', { name: 'curiosity', exact: true }).click();
  const started = Date.now();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Study curiosity', exact: true });
  await expect(dialog.getByText('Synthetic definition 1', { exact: true })).toBeVisible({ timeout: 10000 });
  const elapsedMs = Date.now() - started;
  console.log(JSON.stringify({ metric: 'Study click to visible definition', elapsedMs, project: info.project.name, run }));
  await info.attach('latency', { body: JSON.stringify({ elapsedMs, fixture: 'dictionary100ms-enrichment1200ms' }), contentType: 'application/json' });
  if (!process.env.STUDY_BASELINE) expect(elapsedMs).toBeLessThan(1200);
  await expect(dialog.getByText('→ Bản dịch thử nghiệm').first()).toBeVisible();
  expect(enrichmentRequests.length).toBeGreaterThan(0);
  await page.screenshot({ path: `.local/reading-study-speed/study-${info.project.name}-${run}.png` });
});

test('late enrichment cannot replace another word; failed enrichment keeps dictionary usable', async ({ page }) => {
  await page.route('**/api.dictionaryapi.dev/**', route => {
    const word = route.request().url().split('/').pop()!;
    return route.fulfill({ json: [{ word, phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: `${word} definition` }] }] }] });
  });
  let started!: () => void;
  const pending = new Promise<void>(resolve => { started = resolve; });
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/translate', async route => {
    if ((route.request().postDataJSON().texts||[route.request().postDataJSON().text]).some((text:string)=>text.startsWith('curiosity'))) {
      started();
      await held;
      await route.fulfill({ json: {translations:(route.request().postDataJSON().texts||[route.request().postDataJSON().text]).map(()=> 'STALE_TRANSLATION'),translated:'STALE_TRANSLATION'} }).catch(() => {});
    } else await route.fulfill({ status: 503, body: 'Synthetic unavailable' });
  });
  await seed(page);
  await page.getByRole('button', { name: 'curiosity', exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await expect(page.getByText('curiosity definition', { exact: true })).toBeVisible();
  await pending;
  await page.getByRole('button', { name: 'Close word details', exact: true }).click();
  await page.getByRole('button', { name: 'learning', exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await expect(page.getByText('learning definition', { exact: true })).toBeVisible();
  release();
  await expect(page.getByText('STALE_TRANSLATION')).toHaveCount(0);
  const dialog = page.getByRole('dialog', { name: 'Study learning', exact: true });
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Close word details', exact: true }).click();
  await page.getByRole('button', { name: 'learning', exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await expect(dialog.getByText('learning definition', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
});
