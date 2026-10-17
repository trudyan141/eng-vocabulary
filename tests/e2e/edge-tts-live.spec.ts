import { test, expect } from '@playwright/test';
import { selectEdgeVoice } from './edge-audio-fixture';
import { fixture, start } from './speaking-fixture';

test('live Edge Speaking opens and re-enters all three modes with automatic audio', async ({ browser }, info) => {
  test.skip(process.env.LIVE_EDGE_TTS !== '1', 'Opt in to real Edge with synthetic questions only.');
  test.setTimeout(90000);
  const baseURL = process.env.E2E_BASE_URL;
  if (!baseURL || !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(baseURL).hostname)) throw Error('Live checks require an isolated local preview.');
  for (const mode of ['Roleplay', 'Opinions', 'Your questions']) {
    const context = await browser.newContext({ baseURL, viewport: info.project.use.viewport,
      isMobile: info.project.use.isMobile, hasTouch: info.project.use.hasTouch });
    try {
      const page = await context.newPage();
      await fixture(page); await selectEdgeVoice(page);
      await start(page, mode);
      await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing', { timeout: 20000 });
      await page.keyboard.press('Escape');
      await page.reload();
      await expect(page.getByLabel('Your speaking response')).toBeVisible();
      await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing', { timeout: 20000 });
      await page.keyboard.press('Escape');
    } finally { await context.close(); }
  }
});

test('live Edge click-to-playing and cached replay on an isolated production origin', async ({ browser }, info) => {
  test.skip(process.env.LIVE_EDGE_TTS !== '1', 'Opt in explicitly; this test calls the real free Edge service with the fixed Settings sample.');
  test.setTimeout(90000);
  const baseURL = process.env.E2E_BASE_URL;
  if (!baseURL || !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(baseURL).hostname)) throw Error('Live checks require an isolated local preview.');
  const rows: { round: number; coldMs: number; replayMs: number; requests: number; chars: number; serverTiming: string | null }[] = [];
  for (let round = 1; round <= 3; round++) {
    const context = await browser.newContext({ baseURL,
      viewport: info.project.use.viewport, isMobile: info.project.use.isMobile, hasTouch: info.project.use.hasTouch });
    try {
      const page = await context.newPage();
      await selectEdgeVoice(page);
      let requests = 0, chars = 0, serverTiming: string | null = null;
      page.on('request', request => { if (new URL(request.url()).pathname === '/api/tts/edge') { requests++; chars = request.postDataJSON().text.length; } });
      page.on('response', response => { if (new URL(response.url()).pathname === '/api/tts/edge') serverTiming = response.headers()['server-timing'] || null; });
      await page.evaluate(() => {
        type Probe = { start: number; first: number | null };
        const target = window as unknown as { edgeLiveProbe: Probe };
        target.edgeLiveProbe = { start: 0, first: null };
        const original = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          if (this.src.startsWith('blob:')) this.addEventListener('playing', () => {
            target.edgeLiveProbe.first ??= performance.now() - target.edgeLiveProbe.start;
          }, { once: true });
          return original.call(this);
        };
      });
      const measure = async () => {
        await page.evaluate(() => {
          const target = window as unknown as { edgeLiveProbe: { start: number; first: number | null } };
          target.edgeLiveProbe = { start: 0, first: null };
        });
        await page.getByRole('button', { name: 'Nghe thử giọng', exact: true }).evaluate(button => {
          button.addEventListener('click', () => {
            (window as unknown as { edgeLiveProbe: { start: number } }).edgeLiveProbe.start = performance.now();
          }, { capture: true, once: true });
        });
        await page.getByRole('button', { name: 'Nghe thử giọng', exact: true }).click();
        await expect.poll(() => page.evaluate(() => (window as unknown as { edgeLiveProbe: { first: number | null } }).edgeLiveProbe.first), { timeout: 20000 }).not.toBeNull();
        const elapsed = await page.evaluate(() => Math.round((window as unknown as { edgeLiveProbe: { first: number } }).edgeLiveProbe.first));
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Nghe thử giọng', exact: true })).toBeVisible();
        return elapsed;
      };
      const coldMs = await measure(), replayMs = await measure();
      expect(requests).toBe(1);
      expect(serverTiming).toContain('edge_complete');
      rows.push({ round, coldMs, replayMs, requests, chars, serverTiming });
    } finally { await context.close(); }
  }
  await info.attach('live-edge-timings', { body: JSON.stringify({ project: info.project.name, rows,
    limits: 'Real Edge provider and HTML playing events, fresh synthetic browser storage per round. Mobile is Chrome emulation, not a physical phone or audible quality assessment. No before-build browser comparison.' }, null, 2), contentType: 'application/json' });
  console.log(JSON.stringify({ liveEdgeTimings: info.project.name, rows }));
});
