import { test, expect } from '@playwright/test';

for (const mode of ['story', 'conversation'] as const) test(`${mode}: malformed generation/history recover without losing records`, async ({ page }, info) => {
  const crashes: string[] = [];
  page.on('pageerror', error => crashes.push(error.message));
  await page.goto('/settings#gemini-settings');
  await page.getByLabel('Gemini API key', { exact: true }).fill('synthetic-reading-key');
  await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click();
  await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
  const metadata = { id: 'synthetic-reading', title: `Synthetic valid ${mode}`, cefrLevel: 'B1', duration: 3, createdAt: '2026-10-16T00:00:00Z', mode, vocabularyWords: [] };
  const valid = { ...metadata, content: 'Synthetic readable paragraph.', ...(mode === 'conversation' ? { conversationLines: [{ speaker: 'Alex', text: 'Synthetic readable dialogue.', gender: 'male' }] } : {}) };
  let requests = 0;
  await page.route('**/api/reading/generate', route => {
    expect(route.request().postDataJSON().mode).toBe(mode);
    requests++;
    return route.fulfill({ json: { success: true, story: requests === 1 ? metadata : valid } });
  });
  await page.goto('/reading/practice-reading');
  await page.getByRole('button', { name: mode === 'story' ? 'Story' : 'Conversation', exact: true }).click();
  await page.getByLabel('Reading topic and level').fill('Synthetic test prompt');
  await page.getByRole('button', { name: 'Generate reading', exact: true }).click();
  await expect(page.getByText('Bài đọc thiếu nội dung hoặc sai định dạng.', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('story_synthetic-reading'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('reading_stories'))).toBeNull();

  const legacy = { ...metadata, id: 'broken-history', title: 'Synthetic broken history', progress: 70, isRead: false };
  await page.evaluate(record => {
    localStorage.setItem('reading_history', JSON.stringify([record]));
    localStorage.setItem('reading_story_broken-history', JSON.stringify(record));
  }, legacy);
  await page.reload();
  if (info.project.name === 'mobile') await page.getByTitle('History', { exact: true }).click();
  await page.getByRole('button', { name: /Synthetic broken history/ }).click();
  await expect(page.getByText('Bài đọc đã lưu thiếu nội dung hoặc sai định dạng.', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('reading_story_broken-history')!))).toEqual(legacy);
  await page.getByRole('button', { name: mode === 'story' ? 'Story' : 'Conversation', exact: true }).click();
  await page.getByLabel('Reading topic and level').fill('Synthetic valid prompt');
  await page.getByRole('button', { name: 'Generate reading', exact: true }).click();
  await expect(page.locator('.reader-content')).toContainText(mode === 'story' ? 'Synthetic readable paragraph.' : 'Synthetic readable dialogue.');
  await page.getByTitle('Toggle Exercise Mode', { exact: true }).click();
  await page.getByTitle('Toggle Exercise Mode', { exact: true }).click();
  await page.reload();
  if (info.project.name === 'mobile') await page.getByTitle('History', { exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`Synthetic valid ${mode}`) }).click();
  await expect(page.locator('.reader-content')).toContainText('Synthetic readable');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('reading_story_broken-history')!).progress)).toBe(70);
  expect(crashes).toEqual([]);
  await page.screenshot({ path: `.local/reading-client-crash/${mode}-${info.project.name}.png` });
});
