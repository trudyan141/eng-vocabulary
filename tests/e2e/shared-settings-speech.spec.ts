import { test, expect } from '@playwright/test';
import { selectEdgeVoice, wav } from './edge-audio-fixture';
const entry = [{ word: 'learn', phonetics: [
  { text: '/lɜːn/', audio: 'https://audio.example.test/learn-uk.mp3' },
  { text: '/lɝn/', audio: 'https://audio.example.test/learn-us.mp3' },
], meanings: [{ partOfSpeech: 'verb', definitions: [
  { definition: 'To gain knowledge.', example: 'I learn medicine.', synonyms: [], antonyms: [] },
  { definition: 'To become familiar with something.', example: 'We should learn from our mistakes and keep practising even when the next question feels difficult.', synonyms: [], antonyms: [] },
], synonyms: [], antonyms: [] }] }];
async function lookup(page: import('@playwright/test').Page) {
  await page.route('**/api/translate', r => r.fulfill({ json: { translated: 'Bản dịch mẫu.' } }));
  await page.route('https://api.dictionaryapi.dev/**', r => r.fulfill({ json: entry }));
  await page.route('**/api/dictionary?**', r => r.fulfill({ json: entry }));
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Look up an English word', exact: true }).fill('learn');
  await page.getByRole('button', { name: 'Look up word', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'learn', exact: true })).toBeVisible();
}
test('dictionary, saved words and flashcards use Settings instead of dictionary audio', async ({ page }) => {
  await selectEdgeVoice(page, 0.8);
  let external = 0;
  await page.route('https://audio.example.test/**', r => { external++; return r.abort(); });
  const calls: { text: string; voiceId: string; speed: number }[] = [];
  await page.route('**/api/tts/edge', r => { calls.push(r.request().postDataJSON()); return r.fulfill({ contentType: 'audio/wav', body: wav() }); });
  await lookup(page);
  await page.getByRole('button', { name: 'Play audio (US)', exact: true }).click();
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  expect(calls[0]).toMatchObject({ text: 'learn', voiceId: 'en-US-EmmaNeural', speed: 0.8 });
  expect(external).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save Word', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
  for (const url of ['/vocabulary/my-words', '/vocabulary/flashcards']) {
    await page.goto(url);
    await page.getByRole('button', { name: 'Play audio (UK)', exact: true }).first().click();
    await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
    expect(external).toBe(0);
    await page.keyboard.press('Escape');
  }
});
test('example text and speaker centers align and wrap without clipping', async ({ page }, info) => {
  await lookup(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rows = page.locator('.example-sentence');
  await expect(rows).toHaveCount(2);
  for (const palette of ['sunshine', 'sakura', 'mint', 'night']) for (const width of [320, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(palette => { document.documentElement.dataset.theme = palette === 'night' ? 'dark' : 'light'; document.documentElement.dataset.palette = palette; }, palette);
    const geometry = await rows.evaluateAll(elements => elements.map(el => {
      const button = el.querySelector('button')!.getBoundingClientRect(), copy = el.querySelector('.example-sentence-copy')!.getBoundingClientRect(), row = el.getBoundingClientRect();
      return { alignItems: getComputedStyle(el).alignItems, centerDelta: Math.abs(button.y + button.height / 2 - copy.y - copy.height / 2), clipped: copy.right > row.right || el.scrollWidth > el.clientWidth, targetWidth: button.width, targetHeight: button.height };
    }));
    await info.attach(`${palette}-${width}`, { body: JSON.stringify(geometry), contentType: 'application/json' });
    for (const row of geometry) { expect(row.centerDelta).toBeLessThanOrEqual(1); expect(row.clipped).toBe(false); expect(row.targetWidth).toBeGreaterThanOrEqual(44); expect(row.targetHeight).toBeGreaterThanOrEqual(44); }
    if ([390, 1280].includes(width)) { await rows.first().scrollIntoViewIfNeeded(); await page.screenshot({ path: `.local/shared-settings-speech/${info.project.name}-${palette}-${width}.png` }); }
  }
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  await rows.first().scrollIntoViewIfNeeded();
  expect(await rows.evaluateAll(elements => elements.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
  await rows.first().getByRole('button').focus();
  await expect(rows.first().getByRole('button')).toBeFocused();
});

for (const mode of ['story', 'conversation'] as const) test(`Reading ${mode} keeps Settings voice and speed on paragraph playback`, async ({ page }) => {
  await selectEdgeVoice(page, 0.8);
  await page.getByLabel('Giọng đọc', { exact: true }).selectOption('en-US-BrianNeural');
  await expect(page.getByTestId('voice-resolution')).toContainText('Brian');
  await page.getByLabel('Gemini API key', { exact: true }).fill('synthetic-reading-key');
  await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click();
  await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
  await page.route('**/api/reading/generate', async route => {
    const body = route.request().postDataJSON();
    const text = 'Synthetic readable paragraph. '.repeat(120).trim();
    const title = `Synthetic ${mode} voice check`;
    const blocks = [{ kind: mode === 'story' ? 'paragraph' : 'line', text, ...(mode === 'conversation' ? { speaker: 'Alex' } : {}) }];
    const contentHash = await page.evaluate(async payload => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload)))), b => b.toString(16).padStart(2, '0')).join(''), { format: mode, title, blocks });
    return route.fulfill({ json: { success: true, story: { id: `settings-${mode}`, title, mode, content: text, cefrLevel: 'B1', duration: 3, createdAt: '2026-10-17T00:00:00Z', vocabularyWords: [], contentHash, actualWordCount: 360, materialSource: 'ai', ...(mode === 'conversation' ? { conversationLines: [{ speaker: 'Alex', text, gender: 'male' }] } : {}), readingSpec: { schemaVersion: 1, format: mode, studyMode: body.studyMode, cefrLevel: body.cefrLevel, durationMinutes: body.duration, topic: body.topic, extraInstructions: body.prompt } } } });
  });
  const calls: { voiceId: string; speed: number }[] = [];
  await page.route('**/api/tts/edge', r => { calls.push(r.request().postDataJSON()); return r.fulfill({ contentType: 'audio/wav', body: wav() }); });
  await page.goto('/reading/practice-reading');
  await page.getByRole('button', { name: mode === 'story' ? 'Truyện' : 'Hội thoại', exact: true }).click();
  await page.getByLabel('Chủ đề Reading', { exact: true }).fill('Synthetic practice');
  await page.getByRole('button', { name: 'Generate reading', exact: true }).click();
  await expect(page.locator('.reader-content')).toBeVisible();
  await page.getByRole('button', { name: 'Nghe đoạn 2', exact: true }).click();
  await expect.poll(() => calls.length).toBeGreaterThan(0);
  expect(calls[0]).toMatchObject({ voiceId: 'en-US-BrianNeural', speed: 0.8 });
  await page.keyboard.press('Escape');
  await page.route('https://api.dictionaryapi.dev/**', r => r.fulfill({ json: entry }));
  await page.route('**/api/dictionary?**', r => r.fulfill({ json: entry }));
  await page.route('**/api/translate', r => r.fulfill({ json: { translated: 'Bản dịch mẫu.' } }));
  const prior = calls.length;
  await page.locator('.reader-content span').getByText('Synthetic', { exact: true }).first().click();
  await page.getByRole('button', { name: 'Study', exact: true }).click();
  await page.getByRole('button', { name: 'Play American pronunciation', exact: true }).click();
  await expect.poll(() => calls.length).toBeGreaterThan(prior);
  expect(calls.at(-1)).toMatchObject({ voiceId: 'en-US-BrianNeural', speed: 0.8 });
  await page.keyboard.press('Escape');
});

test('Skills begins with the Settings voice and speed', async ({ page }) => {
  await selectEdgeVoice(page, 0.9);
  const calls: { voiceId: string; speed: number }[] = [];
  await page.route('**/api/tts/edge', r => { calls.push(r.request().postDataJSON()); return r.fulfill({ contentType: 'audio/wav', body: wav() }); });
  await page.goto('/skills/training?type=speed_listener&level=B2');
  await page.getByRole('button', { name: 'Nghe câu mẫu', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  expect(calls[0]).toMatchObject({ voiceId: 'en-US-EmmaNeural', speed: 0.9 });
  await page.keyboard.press('Escape');
});

test('live vocabulary speaker uses the optimized Edge route', async ({ page }, info) => {
  test.skip(process.env.LIVE_EDGE_TTS !== '1', 'Opt in to real Edge speech with the fixed synthetic dictionary word.');
  const base = process.env.E2E_BASE_URL;
  if (!base || !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname)) throw Error('Live checks require a local preview.');
  await selectEdgeVoice(page);
  let calls = 0, external = 0;
  page.on('request', request => { if (new URL(request.url()).pathname === '/api/tts/edge') calls++; });
  await page.route('https://audio.example.test/**', r => { external++; return r.abort(); });
  await lookup(page);
  const started = Date.now();
  await page.getByRole('button', { name: 'Play audio (US)', exact: true }).click();
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing', { timeout: 20000 });
  const clickToObservedPlayingMs = Date.now() - started;
  expect(calls).toBe(1); expect(external).toBe(0);
  await page.keyboard.press('Escape');
  await info.attach('live-vocabulary', { body: JSON.stringify({ project: info.project.name, clickToObservedPlayingMs, calls, external, limits: 'One synthetic word, actual Edge MP3 and browser playing state; mobile emulation, no before latency baseline.' }), contentType: 'application/json' });
  console.log(JSON.stringify({ vocabularyLive: info.project.name, clickToObservedPlayingMs, calls, external }));
});

test('example alignment stays stable while loading, failing and retrying speech', async ({ page }, info) => {
  await selectEdgeVoice(page);
  await lookup(page);
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  let first = true;
  await page.route('**/api/tts/edge', async r => {
    if (first) { first = false; await held; await r.fulfill({ status: 502, json: { error: 'Synthetic unavailable.' } }); }
    else await r.fulfill({ contentType: 'audio/wav', body: wav() });
  });
  const row = page.locator('.example-sentence').first(), button = row.getByRole('button');
  await button.click(); await expect(button).toHaveAttribute('aria-busy', 'true');
  const delta = await row.evaluate(el => { const b = el.querySelector('button')!.getBoundingClientRect(), c = el.querySelector('.example-sentence-copy')!.getBoundingClientRect(); return Math.abs(b.y + b.height / 2 - c.y - c.height / 2); });
  expect(delta).toBeLessThanOrEqual(1);
  await page.screenshot({ path: `.local/shared-settings-speech/loading-${info.project.name}.png` });
  release(); await expect(button).toHaveAttribute('aria-busy', 'false');
  await button.click(); await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape'); await expect(button).toHaveAttribute('aria-pressed', 'false');
});
