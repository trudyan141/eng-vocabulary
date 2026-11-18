import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFile, rm, rmdir } from 'node:fs/promises';
import path from 'node:path';

const clip = Buffer.from([0x49, 0x44, 0x33, 0x04, 0x00, 0x00]);
const silentWav = () => {
  const pcm = Buffer.alloc(8_000 * 2 * 30);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(8_000, 24);
  header.writeUInt32LE(16_000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
};

test('local project MP3 endpoint writes the file inside the ignored folder', async ({ page }) => {
  await page.goto('/listening/create-mp3');
  const filename = `synthetic-${randomUUID()}.mp3`;
  const response = await page.request.post(new URL('/api/listening/interview-mp3/save', page.url()).toString(), {
    headers: { 'Content-Type': 'audio/mpeg', 'X-Interview-Mp3-Filename': filename },
    data: clip,
  });
  expect(response.status()).toBe(201);
  const payload = await response.json() as { path: string };
  expect(payload.path).toBe(`local-mp3-downloads/${filename}`);
  const savedFile = path.join(process.cwd(), payload.path);
  try {
    expect(await readFile(savedFile)).toEqual(clip);
  } finally {
    await rm(savedFile, { force: true });
    await rmdir(path.dirname(savedFile)).catch(() => undefined);
  }
});

test('question and answer generate as one ordered MP3 with their selected Edge voices', async ({ page }) => {
  const requests: Array<{ segments: Array<{ text: string; voiceId: string }> }> = [];
  await page.route('**/api/tts/edge', async route => {
    const body = route.request().postDataJSON();
    requests.push({ segments: body.segments });
    await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: clip });
  });
  const savedMp3Requests: Array<{ filename: string | undefined; body: Buffer | null }> = [];
  await page.route('**/api/listening/interview-mp3/save', async route => {
    savedMp3Requests.push({
      filename: route.request().headers()['x-interview-mp3-filename'],
      body: route.request().postDataBuffer(),
    });
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ path: 'local-mp3-downloads/synthetic-prompt-interview.mp3' }) });
  });
  await page.goto('/listening');
  await page.getByRole('link', { name: /Interview MP3/ }).click();
  const cards = page.locator('.interview-mp3-card');
  const question = cards.nth(0), answer = cards.nth(1);
  await expect(question.getByLabel('Giọng đọc câu hỏi')).toHaveValue('en-US-EmmaNeural');
  await expect(answer.getByLabel('Giọng đọc câu trả lời')).toHaveValue('en-US-AndrewNeural');
  await question.getByLabel('Nội dung').fill('Synthetic prompt.');
  await question.getByLabel('Giọng đọc câu hỏi').selectOption('en-GB-RyanNeural');
  await answer.getByLabel('Nội dung').fill('Synthetic interview answer.');
  await answer.getByLabel('Giọng đọc câu trả lời').selectOption('en-US-AvaNeural');
  await expect(page.getByRole('button', { name: 'Tạo MP3' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Tạo MP3' }).click();
  await expect(page.locator('.interview-mp3-output audio')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải MP3' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('synthetic-prompt-interview.mp3');
  await expect(page.getByRole('status')).toHaveText('Đã lưu bản project: local-mp3-downloads/synthetic-prompt-interview.mp3');
  expect(savedMp3Requests).toEqual([{ filename: 'synthetic-prompt-interview.mp3', body: clip }]);
  expect(requests).toEqual([{ segments: [
    { text: 'Synthetic prompt.', voiceId: 'en-GB-RyanNeural' },
    { text: 'Synthetic interview answer.', voiceId: 'en-US-AvaNeural' },
  ] }]);
});

test('browser download still works when the project folder is not writable', async ({ page }) => {
  await page.route('**/api/tts/edge', async route => {
    await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: clip });
  });
  await page.route('**/api/listening/interview-mp3/save', async route => {
    await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Synthetic write failure.' }) });
  });
  await page.goto('/listening/create-mp3');
  const cards = page.locator('.interview-mp3-card');
  await cards.nth(0).getByLabel('Nội dung').fill('Synthetic download fallback question.');
  await cards.nth(1).getByLabel('Nội dung').fill('Synthetic download fallback answer.');
  await page.getByRole('button', { name: 'Tạo MP3' }).click();
  await expect(page.locator('.interview-mp3-output audio')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải MP3' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('synthetic-download-fallback-question-interview.mp3');
  await expect(page.getByRole('status')).toContainText('File vẫn được tải xuống máy');
});

test('voice audition uses the selected Edge voice and the text in that section', async ({ page }) => {
  const requests: Array<{ text: string; voiceId: string }> = [];
  await page.route('**/api/tts/edge', async route => {
    const body = route.request().postDataJSON();
    requests.push({ text: body.text, voiceId: body.voiceId });
    await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: clip });
  });
  await page.goto('/listening/create-mp3');
  const question = page.locator('.interview-mp3-card').nth(0);
  await question.getByLabel('Nội dung').fill('Synthetic voice audition text.');
  await question.getByLabel('Giọng đọc câu hỏi').selectOption('en-GB-RyanNeural');
  await question.getByRole('button', { name: 'Nghe thử giọng' }).click();
  await expect(question.locator('.interview-mp3-voice-audio')).toBeVisible();
  expect(requests).toEqual([{ text: 'Synthetic voice audition text.', voiceId: 'en-GB-RyanNeural' }]);
  await question.getByLabel('Nội dung').fill('Updated audition text.');
  await expect(question.locator('.interview-mp3-voice-audio')).toHaveCount(0);
});

test('combined generation shows a service error and retries into one MP3', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/tts/edge', async route => {
    calls++;
    if (calls === 1) {
      await route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'Synthetic Edge unavailable.' }) });
      return;
    }
    await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: clip });
  });
  await page.goto('/listening/create-mp3');
  const cards = page.locator('.interview-mp3-card');
  await cards.nth(0).getByLabel('Nội dung').fill('Synthetic retry question.');
  await cards.nth(1).getByLabel('Nội dung').fill('Synthetic retry answer.');
  const generate = page.getByRole('button', { name: 'Tạo MP3' });
  await generate.click();
  await expect(page.locator('.interview-mp3-error[role="alert"]')).toHaveText('Synthetic Edge unavailable.');
  await generate.click();
  await expect(page.locator('.interview-mp3-output audio')).toBeVisible();
  expect(calls).toBe(2);
});

test('editing either segment cancels a pending combined generation without showing stale audio', async ({ page }) => {
  let releaseRoute: () => void = () => {};
  let announceStart: () => void = () => {};
  const started = new Promise<void>(resolve => { announceStart = resolve; });
  const heldRoute = new Promise<void>(resolve => { releaseRoute = resolve; });
  await page.route('**/api/tts/edge', async route => {
    announceStart();
    await heldRoute;
    try { await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: clip }); } catch { /* The browser aborted this stale response. */ }
  });
  await page.goto('/listening/create-mp3');
  const cards = page.locator('.interview-mp3-card');
  await cards.nth(0).getByLabel('Nội dung').fill('Synthetic cancel question.');
  await cards.nth(1).getByLabel('Nội dung').fill('Synthetic cancel answer.');
  const generate = page.getByRole('button', { name: 'Tạo MP3' });
  await generate.click();
  await started;
  await cards.nth(0).getByLabel('Nội dung').fill('Synthetic updated question.');
  releaseRoute();
  await expect(page.locator('.interview-mp3-output audio')).toHaveCount(0);
  await expect(generate).toBeEnabled();
  await expect(page.locator('.interview-mp3-error[role="alert"]')).toHaveCount(0);
});

test('playlist manifest persists, imports and relinks selected local files', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { this.dispatchEvent(new Event('play')); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () { this.dispatchEvent(new Event('pause')); };
  });
  await page.goto('/listening/create-mp3');
  await expect(page.getByRole('button', { name: 'Tạo playlist' })).toBeEnabled();
  await expect(page.locator('.local-player-action').nth(0).locator('input[type=file]')).toBeEnabled();
  await expect(page.locator('.local-player-action').nth(1).locator('input[type=file]')).toBeEnabled();
  const audioFile = { name: '01-synthetic.wav', mimeType: 'audio/wav', buffer: silentWav() };
  const dataTransfer = await page.evaluateHandle(({ name, mimeType, base64 }) => {
    const transfer = new DataTransfer();
    const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
    transfer.items.add(new File([bytes], name, { type: mimeType }));
    return transfer;
  }, { name: audioFile.name, mimeType: audioFile.mimeType, base64: audioFile.buffer.toString('base64') });
  await page.locator('.local-playlist-drop-zone').dispatchEvent('drop', { dataTransfer });
  await expect(page.locator('.local-playlist-track-select strong')).toHaveText('01-synthetic.wav');
  await expect(page.getByText('1 / 1 file sẵn sàng phát')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Playlist đã lưu' })).toContainText('Interview practice');
  await page.getByRole('button', { name: 'Ẩn danh sách phát' }).click();
  await expect(page.locator('.local-playlist-track-select')).toHaveCount(0);
  await page.getByRole('button', { name: 'Hiện danh sách phát' }).click();
  await expect(page.locator('.local-playlist-track-select')).toHaveCount(1);
  const downloadPromise = page.waitForEvent('download');
  const fileInputs = page.locator('.local-player-action');
  const audioInput = fileInputs.nth(0).locator('input[type=file]');
  await expect(fileInputs.nth(1).locator('input[type=file]')).toHaveAttribute('webkitdirectory', '');
  await audioInput.setInputFiles({ name: '02-synthetic.wav', mimeType: 'audio/wav', buffer: silentWav() });
  await expect(page.locator('.local-playlist-track-select strong')).toHaveText(['01-synthetic.wav', '02-synthetic.wav']);
  await expect(page.getByText('2 / 2 file sẵn sàng phát')).toBeVisible();
  const queueRows = page.locator('.local-playlist-track-select');
  await expect(page.locator('.local-player-audio')).toHaveAttribute('aria-label', 'Trình phát playlist');
  await queueRows.nth(0).click();
  const audioPlayer = page.locator('.local-player-audio');
  await expect(audioPlayer).toHaveCount(1);
  await expect(audioPlayer).not.toHaveAttribute('controls', '');
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
  const playingWave = queueRows.nth(0).locator('.local-player-track-number svg');
  await expect.poll(() => playingWave.evaluate(icon => getComputedStyle(icon).animationName)).toBe('local-player-wave');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => playingWave.evaluate(icon => getComputedStyle(icon).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await expect(page.locator('.local-playlist-tracks li').nth(0)).not.toHaveClass(/is-playing/);
  await page.getByRole('button', { name: 'Phát', exact: true }).click();
  await expect(page.locator('.local-playlist-tracks li').nth(0)).toHaveClass(/is-playing/);
  await expect.poll(() => page.locator('.local-playlist-tracks li').nth(0).locator('.local-player-track-number svg').evaluate(icon => getComputedStyle(icon).animationName)).toBe('local-player-wave');
  await audioPlayer.evaluate(audio => {
    Object.defineProperty(audio, 'duration', { configurable: true, value: 160 });
    Object.defineProperty(audio, 'currentTime', { configurable: true, writable: true, value: 0 });
    audio.dispatchEvent(new Event('loadedmetadata'));
  });
  const seek = page.getByRole('slider', { name: 'Vị trí phát' });
  await expect(seek).toHaveAttribute('max', '160');
  await seek.fill('30');
  await expect(seek).toHaveValue('30');
  const volume = page.getByRole('slider', { name: 'Âm lượng' });
  await volume.fill('0.4');
  await expect(volume).toHaveValue('0.4');
  await page.getByRole('button', { name: 'Bài tiếp theo' }).click();
  await expect(queueRows.nth(1)).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'Bài trước' }).click();
  await expect(queueRows.nth(0)).toHaveAttribute('aria-current', 'true');
  await audioPlayer.dispatchEvent('ended');
  await expect(queueRows.nth(1)).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('interview-practice.playlist.json');
  const stream = await download.createReadStream();
  let exported = '';
  for await (const chunk of stream || []) exported += chunk.toString();
  const exportedManifest = JSON.parse(exported);
  expect(exportedManifest.playlist.items).toHaveLength(2);
  expect(JSON.stringify(exportedManifest)).not.toContain(silentWav().toString('base64'));
  await page.reload();
  await expect(page.getByText('0 / 2 file sẵn sàng phát')).toBeVisible();
  await expect(page.locator('.local-playlist-track-select')).toHaveCount(0);
  await expect(page.getByText(/file chưa được chọn trên thiết bị/)).toBeVisible();
  await expect(page.locator('.interview-mp3-error[role="alert"]')).toHaveCount(0);
  await audioInput.setInputFiles([audioFile, { name: '02-synthetic.wav', mimeType: 'audio/wav', buffer: silentWav() }]);
  await expect(page.getByText('2 / 2 file sẵn sàng phát')).toBeVisible();
  await page.getByRole('button', { name: 'Bỏ 02-synthetic.wav khỏi playlist' }).click();
  await expect(page.getByText('1 / 1 file sẵn sàng phát')).toBeVisible();
  await page.getByRole('button', { name: 'Xóa file', exact: true }).click();
  await expect(page.getByText(/0 \/ 0 file sẵn sàng phát/)).toBeVisible();

  const importInput = page.locator('input[type=file][accept="application/json,.json"]');
  await importInput.setInputFiles({
    name: 'imported.playlist.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, playlist: { id: 'old', name: 'Imported synthetic', updatedAt: 1, items: [] } })),
  });
  await expect(page.getByRole('combobox', { name: 'Playlist đã lưu' })).toContainText('Imported synthetic');
});

test('workspace has no horizontal overflow at mobile, zoom-equivalent and desktop widths across themes', async ({ page }) => {
  await page.goto('/listening/create-mp3');
  await expect(page.locator('body .floating-pami')).toHaveCSS('display', 'none');
  for (const width of [320, 390, 430, 640, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
  }
  for (const [palette, theme] of [['sunshine', 'light'], ['sakura', 'light'], ['mint', 'light'], ['sunshine', 'dark']]) {
    await page.evaluate(([nextPalette, nextTheme]) => {
      document.documentElement.dataset.palette = nextPalette;
      document.documentElement.dataset.theme = nextTheme;
    }, [palette, theme]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow, `${palette}/${theme} horizontal overflow`).toBe(false);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const mobileClearance = await page.evaluate(() => {
    const player = document.querySelector('.local-player-bar')!.getBoundingClientRect();
    const dock = document.querySelector('.club-dock')!.getBoundingClientRect();
    return { playerBottom: player.bottom, dockTop: dock.top };
  });
  expect(mobileClearance.playerBottom).toBeLessThan(mobileClearance.dockTop);
});
