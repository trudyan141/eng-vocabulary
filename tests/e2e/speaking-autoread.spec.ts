import { test, expect, type Page } from '@playwright/test';
import { fixture, start, send, saved } from './speaking-fixture';

async function speechFixture(page: Page) {
 await fixture(page);
 await page.addInitScript(() => {
  const calls: string[] = [];
  Object.assign(window, { speechCalls: calls });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { constructor(public text: string) {} } });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
   getVoices: () => [{ name: 'Synthetic English', voiceURI: 'fixture:en', lang: 'en-US', default: true, localService: true }],
   cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
   speak(u: SpeechSynthesisUtterance) { calls.push(u.text); Object.assign(window, { activeSpeech: u }); }
  } });
 });
 await page.reload();
}
const calls = (page: Page) => page.evaluate(() => (window as unknown as { speechCalls: string[] }).speechCalls);

for (const mode of ['Roleplay', 'Opinions', 'Your questions']) {
 test(`${mode} automatically reads opening and new replies, including after reload`, async ({ page }) => {
  await speechFixture(page);
  await start(page, mode);
  await expect.poll(() => calls(page)).toEqual([mode === 'Roleplay' ? 'Check in for a flight. Where are you flying?' : 'Why learn English?']);
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'loading');
  await page.evaluate(() => { const u = (window as unknown as { activeSpeech: SpeechSynthesisUtterance }).activeSpeech; u.onstart?.(new Event('start') as SpeechSynthesisEvent); });
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  await page.getByRole('button', { name: 'Dừng giọng đọc', exact: true }).click();
  await expect(page.locator('.audio-playback-status')).toHaveCount(0);
  await send(page);
  await expect.poll(() => calls(page)).toHaveLength(2);
  expect((await calls(page))[1]).toBe('May I have your passport?');
  await saved(page);
  await page.reload();
  await expect(page.getByLabel('Your speaking response')).toBeVisible();
  const entry = mode === 'Roleplay' ? 'May I have your passport?' : 'Why learn English?';
  await expect.poll(() => calls(page)).toEqual([entry]);
  await page.getByLabel('Your speaking response').fill('A draft without another automatic reading.');
  await saved(page);
  expect(await calls(page)).toEqual([entry]);
  await page.keyboard.press('Escape');
  await send(page, 'Here is my passport.');
  await expect.poll(() => calls(page)).toEqual([entry, 'May I have your passport?']);
  await page.getByRole('link', { name: 'Chọn bài luyện', exact: true }).click();
  await expect(page.locator('.audio-playback-status')).toHaveCount(0);
 });
}

test('cancelling delayed generation never starts a late opening', async ({ page }) => {
 await speechFixture(page);
 let release!: () => void;
 const held = new Promise<void>(resolve => { release = resolve; });
 await page.route('**/api/roleplay', async route => { await held; await route.fallback().catch(() => {}); });
 await page.getByLabel('Speaking scenario or questions').fill('Synthetic delayed flight');
 await page.getByRole('button', { name: 'Start speaking practice', exact: true }).click();
 await page.keyboard.press('Escape');
 release();
 await expect(page.getByRole('button', { name: 'Start speaking practice', exact: true })).toBeEnabled();
 expect(await calls(page)).toEqual([]);
 await expect(page.locator('.sp-lesson')).toHaveCount(0);
});

test('hidden tab cancels speech and a pending reply without late autoplay', async ({ page }) => {
 await speechFixture(page);
 await start(page, 'Your questions');
 await expect.poll(() => calls(page)).toHaveLength(1);
 await page.evaluate(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: true });
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await expect(page.locator('.audio-playback-status')).toHaveCount(0);
 await page.evaluate(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  document.dispatchEvent(new Event('visibilitychange'));
 });
 let release!: () => void;
 let requested = false;
 const held = new Promise<void>(resolve => { release = resolve; });
 await page.route('**/api/speaking-coach', async route => {
  requested = true;
  await held;
  await route.fulfill({ json: { aiMessage: 'This cancelled reply must not speak.', suggestions: [] } }).catch(() => {});
 });
 await page.getByLabel('Your speaking response').fill('A synthetic answer.');
 await page.getByRole('button', { name: 'Send response', exact: true }).click();
 await expect.poll(() => requested).toBe(true);
 await page.evaluate(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: true });
  document.dispatchEvent(new Event('visibilitychange'));
 });
 release();
 await expect(page.getByRole('button', { name: 'Send response', exact: true })).toBeVisible();
 await expect(page.locator('.audio-playback-status')).toHaveCount(0);
 expect(await calls(page)).toEqual(['Why learn English?']);
});

test('failed automatic speech preserves chat and manual replay remains available', async ({ page }) => {
 await speechFixture(page);
 await start(page, 'Opinions');
 await expect.poll(() => calls(page)).toHaveLength(1);
 await page.evaluate(() => {
  const u = (window as unknown as { activeSpeech: SpeechSynthesisUtterance }).activeSpeech;
  u.onerror?.({ error: 'not-allowed' } as SpeechSynthesisErrorEvent);
 });
 await expect(page.locator('.sp-error')).toContainText('Chưa phát được giọng đã chọn');
 await expect(page.getByLabel('Your speaking response')).toBeVisible();
 await page.getByRole('button', { name: 'Nghe câu hỏi', exact: true }).click();
 await expect.poll(() => calls(page)).toEqual(['Why learn English?', 'Why learn English?']);
 await page.keyboard.press('Escape');
 await expect(page.locator('.audio-playback-status')).toHaveCount(0);
});
