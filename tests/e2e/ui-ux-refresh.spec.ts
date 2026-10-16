import { test, expect, type Page } from '@playwright/test';

async function deviceVoices(page: Page) {
  await page.addInitScript(() => {
    const events = new EventTarget();
    let list: object[] = [];
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { constructor(public text: string) {} }, configurable: true });
    const synth = {
      getVoices: () => list, cancel() {}, pause() {}, resume() {},
      addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
      speak(u: SpeechSynthesisUtterance) {
        Object.assign(window, { refreshUtterance: u });
        u.onstart?.(new Event('start') as SpeechSynthesisEvent);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    Object.assign(window, { releaseRefreshVoices() {
      list = [
        { name: 'Fixture Standard', voiceURI: 'fixture:standard', lang: 'en-US', localService: true, default: true },
        { name: 'Fixture English Premium', voiceURI: 'fixture:enhanced', lang: 'en-US', localService: true },
        { name: 'Google Fixture', voiceURI: 'fixture:google', lang: 'en-US', localService: false },
        { name: 'Bad News', voiceURI: 'fixture:novelty', lang: 'en-US', localService: true },
      ];
      events.dispatchEvent(new Event('voiceschanged'));
    } });
  });
}
async function release(page: Page) { await page.evaluate(() => (window as unknown as { releaseRefreshVoices: () => void }).releaseRefreshVoices()); }
async function startChat(page: Page) {
  await page.route('**/api/roleplay', r => r.fulfill({ json: { scenario: { title: 'A bright Pami lesson', context: 'You are checking in for your flight.', userRole: 'Passenger', aiRole: 'Agent', objectives: [{ id: 'one', description: 'Greet the agent and state your destination.' }, { id: 'two', description: 'Provide your passport and booking reference, then ask a question about your baggage or seat preference.' }], rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' } }, aiMessage: 'Good morning! Where are you flying today?', suggestions: [] } }));
  await page.goto('/speaking/roleplay?new=1');await release(page);
  await page.getByLabel('Speaking scenario or questions').fill('A flight check-in');await page.getByRole('button', { name: 'Start speaking practice', exact: true }).click();await expect(page.getByLabel('Your speaking response')).toBeVisible();await page.keyboard.press('Escape');
}
function contrast(a: string, b: string) {
  const luminance = (color: string) => { const rgb = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => { const n = v / 255; return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; });return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722; };
  const x = luminance(a), y = luminance(b);return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

test('plain colored chat utilities and compact objectives work with keyboard and touch', async ({ page }, info) => {
  await deviceVoices(page);await startChat(page);
  const actions = page.locator('.sp-message').last().locator('.icon-action');
  const styles = await actions.evaluateAll(nodes => nodes.map(e => { const s = getComputedStyle(e);return { color: s.color, background: s.backgroundColor, border: s.borderWidth, shadow: s.boxShadow }; }));
  expect(styles[0].color).not.toBe(styles[1].color);
  for (const s of styles) { expect(s.background).toBe('rgba(0, 0, 0, 0)');expect(s.border).toBe('0px');expect(s.shadow).toBe('none'); }
  await expect(page.getByLabel('Giọng đọc')).toHaveCount(0);await expect(page.getByText('Tự động chọn giọng tiếng Anh', { exact: true })).toHaveCount(0);
  const trigger = page.getByRole('button', { name: /Mục tiêu/ });await trigger.focus();await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: /Mục tiêu buổi học/ });await expect(dialog).toBeVisible();
  for (const width of [320,390,768,1280]) {
    await page.setViewportSize({ width, height: 900 });const rect = await dialog.boundingBox();expect(rect!.x).toBeGreaterThanOrEqual(0);expect(rect!.x + rect!.width).toBeLessThanOrEqual(width);expect(rect!.y + rect!.height).toBeLessThanOrEqual(900);
  }
  const rows = await dialog.locator('li').evaluateAll(nodes => nodes.map(e => ({ background: getComputedStyle(e).backgroundColor, padding: getComputedStyle(e).padding })));
  for (const row of rows) { expect(row.background).toBe('rgba(0, 0, 0, 0)');expect(row.padding).toBe('0px'); }
  await page.setViewportSize(info.project.name === 'mobile' ? { width:390,height:844 } : { width:1280,height:900 });
  await page.screenshot({ path: `.local/ui-ux-refresh/objectives-${info.project.name}.png` });
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
  await trigger.click();await page.getByRole('button',{name:'Đóng mục tiêu',exact:true}).click();await expect(dialog).not.toBeVisible();
  await trigger.click();await page.mouse.click(2,2);await expect(dialog).not.toBeVisible();
  await page.screenshot({path:`.local/ui-ux-refresh/chat-${info.project.name}.png`});
});

test('Settings owns auto voices, explicit selections, previews, missing voices and persistence', async ({page}, info) => {
  await deviceVoices(page);await page.goto('/settings');await release(page);
  const voice = page.getByLabel('Giọng đọc',{exact:true});await expect(voice).toHaveValue('');await expect(page.getByTestId('voice-resolution')).toContainText('Fixture English Premium');
  await expect(voice.locator('option')).toHaveCount(4);
  await page.getByRole('button',{name:'Nghe thử giọng',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {refreshUtterance?:SpeechSynthesisUtterance}).refreshUtterance?.voice?.name)).toBe('Fixture English Premium');
  await expect(page.locator('.audio-playback-status')).toHaveAttribute('data-phase','playing');
  await voice.selectOption('fixture:standard');await expect(page.locator('.audio-playback-status')).toHaveCount(0);await expect(page.getByTestId('voice-resolution')).toContainText('Fixture Standard');
  await page.reload();await release(page);await expect(voice).toHaveValue('fixture:standard');await expect(page.getByTestId('voice-resolution')).toContainText('Fixture Standard');
  await page.getByRole('button',{name:'Nghe thử giọng',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as unknown as {refreshUtterance?:SpeechSynthesisUtterance}).refreshUtterance?.voice?.name)).toBe('Fixture Standard');
  await page.getByRole('button',{name:'Dừng giọng đọc',exact:true}).click();await expect(page.locator('.audio-playback-status')).toHaveCount(0);
  await voice.selectOption('');await expect(page.getByTestId('voice-resolution')).toContainText('Tự động chọn: Fixture English Premium');
  await page.screenshot({path:`.local/ui-ux-refresh/settings-${info.project.name}.png`,fullPage:true});
  await page.evaluate(async()=>{const open=indexedDB.open('vocabulary-app');await new Promise<void>((resolve,reject)=>{open.onsuccess=()=>{const db=open.result,tx=db.transaction('settings','readwrite'),store=tx.objectStore('settings'),r=store.get('app-settings');r.onsuccess=()=>store.put({...r.result,tts:{...r.result.tts,selectedVoice:'Missing fixture voice'}});tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)}})});
  await page.reload();await release(page);await expect(page.getByTestId('voice-resolution')).toContainText('Giọng đã lưu chưa có');
  await page.getByRole('button',{name:'Nghe thử giọng',exact:true}).click();await expect(page.getByRole('alert').filter({hasText:'Chưa phát được giọng đọc'})).toBeVisible();
});

test('bright shared themes keep readable text, CTA and audio colors across feature pages',async({page},info)=>{
  test.setTimeout(90000);
  const routes=['/skills','/practice','/reading','/listening','/speaking','/vocabulary','/settings','/skills/progress'];
  for(const route of routes){
    await page.goto(route);await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();
    for(const palette of ['sunshine','sakura','mint','night']){
      await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light';document.documentElement.classList.toggle('dark',p==='night')},palette);
      const pairs=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement);const rgb=(token:string)=>{const e=document.createElement('span');e.style.color=s.getPropertyValue(token);document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};return [['--foreground','--surface'],['--muted','--surface'],['--cta-ink','--button'],['--audio-ink','--accent-soft'],['--translation-ink','--accent-soft']].map(([a,b])=>({a:rgb(a),b:rgb(b),name:a}))});
      for(const pair of pairs)expect(contrast(pair.a,pair.b),`${route} ${palette} ${pair.name}`).toBeGreaterThanOrEqual(4.5);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    }
    if(['/skills','/reading','/speaking'].includes(route))await page.screenshot({path:`.local/ui-ux-refresh/${route.slice(1)}-${info.project.name}.png`,fullPage:true});
  }
});
