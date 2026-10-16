import { test, expect } from '@playwright/test';

for (const mode of ['story', 'conversation'] as const) test(`${mode}: malformed generation/history recover without losing records`, async ({ page }, info) => {
  const crashes: string[] = [];
  page.on('pageerror', error => crashes.push(error.message));
  await page.goto('/settings#gemini-settings');
  await page.getByLabel('Gemini API key', { exact: true }).fill('synthetic-reading-key');
  await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click();
  await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
  const metadata = { id: 'synthetic-reading', title: `Synthetic valid ${mode}`, cefrLevel: 'B1', duration: 3, createdAt: '2026-10-16T00:00:00Z', mode, vocabularyWords: [] };
  const text = (mode === 'story' ? 'Synthetic readable paragraph. ' : 'Synthetic readable dialogue. ').repeat(120).trim();
  let requests = 0;
  await page.route('**/api/reading/generate', async route => {
    expect(route.request().postDataJSON().mode).toBe(mode);
    requests++;
    const body=route.request().postDataJSON();
    const blocks=[{kind:mode==='story'?'paragraph':'line',text,...(mode==='conversation'?{speaker:'Alex'}:{})}];
    const contentHash=await page.evaluate(async payload=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)))),b=>b.toString(16).padStart(2,'0')).join(''),{format:mode,title:metadata.title,blocks});
    const valid={...metadata,content:text,...(mode==='conversation'?{conversationLines:[{speaker:'Alex',text,gender:'male'}]}:{}),contentHash,actualWordCount:360,materialSource:'ai',readingSpec:{schemaVersion:1,format:mode,studyMode:body.studyMode,cefrLevel:body.cefrLevel,durationMinutes:body.duration,topic:body.topic,extraInstructions:body.prompt}};
    return route.fulfill({ json: { success: true, story: requests === 1 ? metadata : valid } });
  });
  await page.goto('/reading/practice-reading');
  await page.getByRole('button', { name: mode === 'story' ? 'Truyện' : 'Hội thoại', exact: true }).click();
  await page.getByLabel('Chủ đề Reading', {exact:true}).fill('Synthetic test prompt');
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
  if (await page.getByRole('button', {name:'Lịch sử Reading',exact:true}).isVisible()) await page.getByRole('button', {name:'Lịch sử Reading',exact:true}).click();
  await page.getByRole('button', { name: 'Mở bài Synthetic broken history', exact: true }).click();
  await expect(page.getByText('Bài đọc đã lưu thiếu nội dung hoặc sai định dạng.', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('reading_story_broken-history')!))).toEqual(legacy);
  await page.getByRole('button', { name: mode === 'story' ? 'Truyện' : 'Hội thoại', exact: true }).click();
  await page.getByLabel('Chủ đề Reading', {exact:true}).fill('Synthetic valid prompt');
  await page.getByRole('button', { name: 'Generate reading', exact: true }).click();
  await expect(page.locator('.reader-content')).toContainText(mode === 'story' ? 'Synthetic readable paragraph.' : 'Synthetic readable dialogue.');
  await page.getByTitle('Toggle Exercise Mode', { exact: true }).click();
  await page.getByRole('button', {name:'Quay lại bài đọc',exact:true}).click();
  await page.reload();
  await expect(page.getByRole('heading',{name:`Synthetic valid ${mode}`,exact:true})).toBeVisible();
  if (await page.getByRole('button', {name:'Lịch sử Reading',exact:true}).isVisible()) await page.getByRole('button', {name:'Lịch sử Reading',exact:true}).click();
  await page.getByRole('button', { name: `Mở bài Synthetic valid ${mode}`, exact: true }).click();
  await expect(page.locator('.reader-content')).toContainText('Synthetic readable');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('reading_story_broken-history')!).progress)).toBe(70);
  expect(crashes).toEqual([]);
  await page.screenshot({ path: `.local/reading-client-crash/${mode}-${info.project.name}.png` });
});
