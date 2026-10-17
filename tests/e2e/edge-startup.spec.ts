import { test, expect } from '@playwright/test';

import { selectEdgeVoice, wav } from './edge-audio-fixture';

test('Edge opening plays while the remainder is pending; Escape and navigation prevent late audio', async ({ page }) => {
  const requests: { text: string; voiceId: string; speed: number }[] = [];
  const release: (() => void)[] = [];
  await page.route('**/api/tts/edge', async route => {
    requests.push(route.request().postDataJSON());
    if (requests.length > 1) await new Promise<void>(resolve => release.push(resolve));
    await route.fulfill({ contentType: 'audio/wav', body: wav() }).catch(() => {});
  });
  await selectEdgeVoice(page);
  await page.goto('/skills/training?type=speed_listener&level=B2');
  await page.getByRole('button', { name: 'Nghe câu mẫu', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[0].text.length).toBeLessThanOrEqual(240);
  expect(requests[0].voiceId).toBe('en-US-EmmaNeural');expect(requests[0].speed).toBe(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'idle');
  release.splice(0).forEach(done => done());
  await expect(page.locator('.lesson-waves')).not.toHaveClass(/playing/);
  await page.getByRole('button', { name: 'Nghe câu mẫu', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  await expect.poll(() => requests.length).toBe(3);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Reflect.deleteProperty(document, 'hidden');
  });
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'idle');
  release.splice(0).forEach(done => done());
  await page.getByRole('button', { name: 'Nghe câu mẫu', exact: true }).click();
  await expect(page.locator('.lesson-player')).toHaveAttribute('data-audio-state', 'playing');
  await expect.poll(() => requests.length).toBe(4);
  await page.getByRole('link', { name: 'Xem / đổi mức luyện', exact: true }).click();release.splice(0).forEach(done => done());
  await expect(page.locator('.lesson-player')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.dataset.audioBusy)).toBe('false');
});
