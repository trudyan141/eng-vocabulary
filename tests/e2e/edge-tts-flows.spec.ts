import { test, expect } from '@playwright/test';
import { fixture, start, send, finish } from './speaking-fixture';

import { selectEdgeVoice, wav } from './edge-audio-fixture';

for (const mode of ['Roleplay', 'Opinions', 'Your questions']) test(`Edge ${mode} opening/reply preserves selection, stop and reload`, async ({ page }) => {
  await fixture(page); await selectEdgeVoice(page, 0.8);
  const requests: { text: string; voiceId: string; speed: number }[] = [];
  await page.route('**/api/tts/edge', async route => { requests.push(route.request().postDataJSON()); await route.fulfill({ contentType: 'audio/wav', body: wav() }); });
  await start(page, mode);
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  expect(requests[0]).toMatchObject({ voiceId: 'en-US-EmmaNeural', speed: 0.8 });
  expect(requests[0].text).toBe(mode === 'Roleplay' ? 'Check in for a flight.\n\nWhere are you flying?' : 'Why learn English?');
  await page.keyboard.press('Escape'); await expect(page.locator('.audio-playback-status')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Your speaking response')).toBeVisible();
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  await page.keyboard.press('Escape');
  await send(page);
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  expect(requests.at(-1)).toMatchObject({ text: 'May I have your passport?', voiceId: 'en-US-EmmaNeural', speed: 0.8 });
  const count = requests.length; await page.reload();
  await expect(page.getByLabel('Your speaking response')).toBeVisible();
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  expect(requests.length).toBe(count);
  await page.keyboard.press('Escape');
  await finish(page);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();
  await expect(page.locator('.audio-playback-status')).toHaveCount(0);
});

test('switching to Edge selects Emma by default and keeps a manually chosen Edge voice on reload', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('radio', { name: /^Edge Neural/ }).click();
  await expect(page.getByLabel('Giọng đọc', { exact: true })).toHaveValue('en-US-EmmaNeural');
  await page.getByLabel('Giọng đọc', { exact: true }).selectOption('en-US-BrianNeural');
  await expect(page.getByTestId('voice-resolution')).toContainText('Brian');
  await page.reload();
  await expect(page.getByLabel('Giọng đọc', { exact: true })).toHaveValue('en-US-BrianNeural');
});

test('Edge Dictation errors stay visible, retry/rate/repeat use the selected voice', async ({ page }) => {
  await page.goto('/listening/daily-dictation'); await expect(page.getByRole('button', { name: 'Bật âm hiệu ứng', exact: true })).toBeEnabled();
  await selectEdgeVoice(page);
  let fail = true;
  const requests: { text: string; voiceId: string; speed: number }[] = [];
  await page.route('**/api/tts/edge', async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill(fail ? { status: 502, json: { error: 'Synthetic Edge unavailable.' } } : { contentType: 'audio/wav', body: wav() });
  });
  await page.getByRole('button', { name: 'Tạo theo trình độ', exact: true }).click();
  await page.getByRole('button', { name: /^A quiet morning.*A1.*10 câu$/ }).click();
  await page.getByRole('button', { name: 'Nghe đoạn', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Dictation practice' }).getByRole('alert')).toHaveText('Chưa phát được giọng đọc. Kiểm tra giọng trong Cài đặt và thử lại.');
  fail = false;
  await page.getByRole('button', { name: 'Nghe đoạn', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  expect(requests.at(-1)).toMatchObject({ voiceId: 'en-US-EmmaNeural', speed: 1 });
  await page.keyboard.press('Escape');
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'idle');
  await page.getByRole('button', { name: '0.75×', exact: true }).click();
  await page.getByRole('button', { name: 'Nghe đoạn', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  expect(requests.at(-1)).toMatchObject({ voiceId: 'en-US-EmmaNeural', speed: 0.75 });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Nghe đoạn', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  await page.goto('/speaking'); await expect(page.locator('.audio-playback-status')).toHaveCount(0);
});
