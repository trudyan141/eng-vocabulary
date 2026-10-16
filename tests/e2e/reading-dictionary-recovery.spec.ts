import { test, expect } from '@playwright/test';

async function openAdventure(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const record = { id: 'recovery-fixture', title: 'Synthetic dictionary recovery', cefrLevel: 'B1', duration: 3,
      content: 'An adventure begins.', createdAt: '2026-10-16T00:00:00Z', vocabularyWords: [{ word: 'adventure', meaning: 'Fixture' }] };
    localStorage.setItem('reading_stories', JSON.stringify([record]));
    localStorage.setItem('story_recovery-fixture', JSON.stringify(record));
  });
  await page.route('**/api/translate', route => route.fulfill({ status: 503, body: 'Synthetic optional translation failure' }));
  await page.goto('/reading/practice-reading');
  if (await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).isVisible()) await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).click();
  await page.getByRole('button', { name: /Mở bài Synthetic dictionary recovery/ }).click();
  await page.getByRole('button', { name: 'adventure', exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  return page.getByRole('dialog', { name: 'Study adventure', exact: true });
}

test('network outage shows retry and disables Save; retry recovers and preserves source after save/reopen', async ({ page }) => {
  let fail = true;
  const entries = [{ word: 'adventure', phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'Synthetic recovered adventure definition', synonyms: [], antonyms: [] }] }],
    license: { name: 'Wiktionary · CC BY-SA', url: 'https://en.wiktionary.org/wiki/Wiktionary:Copyrights' }, sourceUrls: ['https://en.wiktionary.org/wiki/adventure'] }];
  await page.route('**/api.dictionaryapi.dev/**', route => route.fulfill({ status: 404, contentType: 'text/html', body: '<html>404 page</html>' }));
  await page.route('**/api/dictionary?**', route => route.fulfill(fail ? { status: 502, json: { error: 'Chưa kết nối được từ điển. Hãy thử lại.' } } : { json: entries }));
  const dialog = await openAdventure(page);
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await expect(dialog.getByText('Word not found', { exact: true })).toHaveCount(0);
  await page.screenshot({ path: `.local/reading-dictionary-recovery/error-${test.info().project.name}.png` });
  fail = false;
  await dialog.getByRole('button', { name: 'Thử lại', exact: true }).focus();
  await dialog.getByRole('button', { name: 'Thử lại', exact: true }).press('Enter');
  await expect(dialog.getByText('Synthetic recovered adventure definition', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Saved', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Close word details', exact: true }).click();
  await page.getByRole('button', { name: 'adventure', exact: true }).click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await expect(dialog.getByRole('link', { name: 'Nguồn: Wiktionary · CC BY-SA' })).toHaveAttribute('href', entries[0].sourceUrls[0]);
});

test('live adventure resolves through actual dictionary providers', async ({ page }, info) => {
  test.skip(!process.env.RUN_LIVE_DICTIONARY, 'Live upstream evidence is opt-in, separate from deterministic CI.');
  const started = Date.now();
  const dialog = await openAdventure(page);
  await expect(dialog.locator('li').first()).toBeVisible({ timeout: 10000 });
  console.log(JSON.stringify({ liveDictionary: 'adventure', elapsedIncludingNavigationMs: Date.now() - started, project: info.project.name }));
  await expect(dialog.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
  await expect(dialog.getByRole('button', { name: 'Thử lại', exact: true })).toHaveCount(0);
  await page.screenshot({ path: `.local/reading-dictionary-recovery/live-${info.project.name}.png` });
});
