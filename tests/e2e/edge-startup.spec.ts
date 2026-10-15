import { test, expect } from '@playwright/test';

// Real HTML audio events with synthetic silent PCM, no live provider or learner data.
function wav() {
  const bytes = 8000 * 2 * 5;
  const buffer = Buffer.alloc(44 + bytes);
  buffer.write('RIFF');buffer.writeUInt32LE(36 + bytes, 4);buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
  buffer.writeUInt32LE(8000,24);buffer.writeUInt32LE(16000,28);buffer.writeUInt16LE(2,32);buffer.writeUInt16LE(16,34);
  buffer.write('data',36);buffer.writeUInt32LE(bytes,40);return buffer;
}

test('Edge opening plays while the remainder is pending; Escape and navigation prevent late audio', async ({ page }) => {
  const requests: { text: string; voiceId: string; speed: number }[] = [];
  const release: (() => void)[] = [];
  await page.route('**/api/tts/edge', async route => {
    requests.push(route.request().postDataJSON());
    if (requests.length > 1) await new Promise<void>(resolve => release.push(resolve));
    await route.fulfill({ contentType: 'audio/wav', body: wav() }).catch(() => {});
  });
  await page.goto('/settings');await expect(page.getByRole('button', { name: 'Light', exact: true })).toBeEnabled();
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const r = indexedDB.open('vocabulary-app');r.onsuccess = () => resolve(r.result);r.onerror = () => reject(r.error); });
    await new Promise<void>((resolve, reject) => {
      const t = db.transaction('settings', 'readwrite');const s = t.objectStore('settings');const r = s.get('app-settings');
      r.onsuccess = () => s.put({ ...r.result, id: 'app-settings', tts: { provider: 'edge', selectedVoice: 'en-US-EmmaNeural', speed: 1 } });
      t.oncomplete = () => resolve();t.onerror = () => reject(t.error);
    });db.close();
  });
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
