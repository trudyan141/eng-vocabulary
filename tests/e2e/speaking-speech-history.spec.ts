import { test, expect, type Page } from '@playwright/test';
import { fixture, start, send } from './speaking-fixture';
import { selectEdgeVoice, wav } from './edge-audio-fixture';
async function setup(page: Page, decorate = false) {
  await fixture(page);
  await page.addInitScript(() => {
    const calls: string[] = [];
    Object.assign(window, { speechCalls: calls });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { constructor(public text: string) {} } });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [{ name: 'Fixture English', voiceURI: 'fixture:en', lang: 'en-US', default: true, localService: true }],
      cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
      speak(u: SpeechSynthesisUtterance) { calls.push(u.text); }
    } });
  });
  await page.reload();
  if (decorate) await page.route('**/api/roleplay', r => r.fulfill({ json: {
    scenario: { title: 'Airport', context: '🎭 Check in for a flight.', userRole: 'Passenger', aiRole: 'Agent', objectives: [{ id: 'destination', description: 'State destination' }], rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' } },
    aiMessage: '💬 Where are you flying?', question: '💬 Opinion: Benefits of learning languages', topic: 'Learning', suggestions: []
  } }));
}
const calls = (page: Page) => page.evaluate(() => (window as unknown as { speechCalls: string[] }).speechCalls);
for (const mode of ['Roleplay', 'Opinions', 'Your questions']) {
  test(`${mode} never speaks decorative emoji on automatic or manual reading`, async ({ page }) => {
    await setup(page, true); await start(page, mode);
    const expected = mode === 'Roleplay' ? 'Check in for a flight. Where are you flying?' : 'Opinion: Benefits of learning languages';
    await expect.poll(() => calls(page)).toEqual([expected]);
    await expect(page.locator('.sp-message p').filter({ hasText: '💬' }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: mode === 'Roleplay' ? 'Nghe lại' : 'Nghe câu hỏi', exact: true }).first().click();
    const manual = mode === 'Roleplay' ? 'Where are you flying?' : expected;
    await expect.poll(() => calls(page)).toEqual([expected, manual]);
  });
  test(`${mode} reads once on sidebar history entry, including reopening the same session`, async ({ page }) => {
    await setup(page); await start(page, mode, 'Synthetic first session');
    await expect.poll(() => calls(page)).toHaveLength(1);
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Chọn bài luyện', exact: true }).click();
    const rail = page.getByRole('region', { name: 'Speaking history', exact: true });
    if (!await rail.isVisible()) await page.getByRole('button', { name: 'Lịch sử Speaking', exact: true }).click();
    await rail.getByRole('link', { name: /^Mở buổi/ }).first().click();
    await expect.poll(() => calls(page)).toHaveLength(2);
    const expected = mode === 'Roleplay' ? 'Where are you flying?' : 'Why learn English?';
    expect((await calls(page))[1]).toBe(expected);
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Chọn bài luyện', exact: true }).click();
    if (!await rail.isVisible()) await page.getByRole('button', { name: 'Lịch sử Speaking', exact: true }).click();
    await rail.getByRole('link', { name: /^Mở buổi/ }).first().click();
    await expect.poll(() => calls(page)).toEqual([mode === 'Roleplay' ? 'Check in for a flight. Where are you flying?' : expected, expected, expected]);
    await page.getByLabel('Your speaking response').fill('A draft does not read again.');
    expect((await calls(page)).length).toBe(3);
    await page.keyboard.press('Escape');
    await send(page);
    await expect.poll(() => calls(page)).toHaveLength(4);
  });
}


test('Edge receives cleaned text and emoji speakers keep playback/cache identity', async ({ page }) => {
  await setup(page, true); await selectEdgeVoice(page);
  const requests: {text: string; voiceId: string}[] = [];
  await page.route('**/api/tts/edge', r => { requests.push(r.request().postDataJSON()); return r.fulfill({ contentType: 'audio/wav', body: wav() }); });
  await start(page, 'Your questions');
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase', 'playing');
  expect(requests).toEqual([expect.objectContaining({text:'Opinion: Benefits of learning languages',voiceId:'en-US-EmmaNeural'})]);
  await expect(page.locator('.sp-current-question .audio-speaking')).toBeVisible();
  await expect(page.locator('.sp-current-question p')).toContainText('💬');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Nghe câu hỏi',exact:true}).click();
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','playing');
  expect(requests).toHaveLength(1);
});

test('Escape cancels a pending history activation without a late automatic reading', async ({ page }) => {
  await setup(page); await start(page,'Your questions');
  await expect.poll(()=>calls(page)).toHaveLength(1);
  await page.keyboard.press('Escape');
  await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();
  const rail=page.getByRole('region',{name:'Speaking history',exact:true});
  if(!await rail.isVisible())await page.getByRole('button',{name:'Lịch sử Speaking',exact:true}).click();
  await page.evaluate(async()=>{
    let acquired!:()=>void;
    const ready=new Promise<void>(resolve=>{acquired=resolve});
    void navigator.locks.request('coachmyenglish-speaking-write',async()=>{
      acquired();await new Promise<void>(resolve=>Object.assign(window,{releaseHistoryFixture:resolve}));
    });
    await ready;
  });
  await rail.getByRole('link',{name:/^Mở buổi/}).first().click();
  await expect.poll(()=>page.evaluate(async()=>(await navigator.locks.query()).pending?.filter(lock=>lock.name==='coachmyenglish-speaking-write').length)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await page.evaluate(async()=>{
    (window as unknown as {releaseHistoryFixture:()=>void}).releaseHistoryFixture();
    await navigator.locks.request('coachmyenglish-speaking-write',()=>{});
  });
  await expect(page.getByRole('button',{name:'Start speaking practice',exact:true})).toBeVisible();
  expect(await calls(page)).toHaveLength(1);
});

test('completed history stays silent when selected', async ({ page }) => {
  await setup(page); await start(page,'Your questions');
  await page.keyboard.press('Escape');
  await page.getByLabel('Your speaking response').fill('End this conversation');
  await page.getByRole('button',{name:'Send response',exact:true}).click();
  await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();
  await page.keyboard.press('Escape');
  const count=(await calls(page)).length;
  await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();
  const rail=page.getByRole('region',{name:'Speaking history',exact:true});
  if(!await rail.isVisible())await page.getByRole('button',{name:'Lịch sử Speaking',exact:true}).click();
  await rail.getByRole('link',{name:/^Mở buổi/}).first().click();
  await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible();
  expect(await calls(page)).toHaveLength(count);
});

test('rapid history selections only read the last chosen session', async ({ page }) => {
  await setup(page);
  await page.route('**/api/roleplay', r => {
    const topic = r.request().postDataJSON().topic as string;
    const question=topic==='First lesson'?'First question?':'Second question?';
    return r.fulfill({json:{question,aiMessage:question,topic,suggestions:[]}});
  });
  for(const topic of ['First lesson','Second lesson']){
    await start(page,'Your questions',topic);
    await expect.poll(()=>calls(page)).toHaveLength(topic==='First lesson'?1:2);
    await page.keyboard.press('Escape');
    await page.getByRole('link',{name:'Chọn bài luyện',exact:true}).click();
  }
  const rail=page.getByRole('region',{name:'Speaking history',exact:true});
  if(!await rail.isVisible())await page.getByRole('button',{name:'Lịch sử Speaking',exact:true}).click();
  await page.evaluate(async()=>{
    let acquired!:()=>void;const ready=new Promise<void>(resolve=>{acquired=resolve});
    void navigator.locks.request('coachmyenglish-speaking-write',async()=>{acquired();await new Promise<void>(resolve=>Object.assign(window,{releaseHistoryFixture:resolve}));});
    await ready;
  });
  await rail.getByRole('link',{name:'Mở buổi First lesson',exact:true}).click();
  await expect.poll(()=>page.evaluate(async()=>(await navigator.locks.query()).pending?.filter(lock=>lock.name==='coachmyenglish-speaking-write').length)).toBeGreaterThan(0);
  await rail.getByRole('link',{name:'Mở buổi Second lesson',exact:true}).click();
  await expect.poll(()=>page.evaluate(async()=>(await navigator.locks.query()).pending?.filter(lock=>lock.name==='coachmyenglish-speaking-write').length)).toBeGreaterThanOrEqual(2);
  await page.evaluate(async()=>{(window as unknown as {releaseHistoryFixture:()=>void}).releaseHistoryFixture();await navigator.locks.request('coachmyenglish-speaking-write',()=>{});});
  await expect(page.locator('.sp-current-question p')).toHaveText('Second question?');
  await expect.poll(()=>calls(page)).toEqual(['First question?','Second question?','Second question?']);
});
