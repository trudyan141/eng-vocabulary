import { test, expect, type Page } from '@playwright/test';
import { fixture, start, feedback } from './speaking-fixture';
import { wav } from './edge-audio-fixture';
async function captureFixture(page: Page, options: { noASR?: boolean; delayedPermission?: boolean; timeout?: boolean } = {}) {
    await page.addInitScript(options => {
        const lab = { starts: 0, stops: 0, recognitions: 0, final: 'I would like some water.', constraints: [] as unknown[], release: null as (() => void) | null, current: null as unknown };
        Object.assign(window, { captureLab: lab });
        Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async (constraints: unknown) => {
            lab.constraints.push(constraints); lab.starts++;
            if (options.delayedPermission) await new Promise<void>(resolve => { lab.release = resolve; });
            let stopped = false; return { getTracks: () => [{ stop() { if (!stopped) { stopped = true; lab.stops++; } } }] };
        } } });
        Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: class {
            static isTypeSupported(type: string) { return type === 'audio/webm;codecs=opus'; }
            state = 'inactive'; mimeType = 'audio/wav';
            ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null;
            start() { this.state = 'recording'; }
            stop() { this.state = 'inactive'; setTimeout(() => { this.ondataavailable?.({ data: new Blob([(() => { const bytes = new Uint8Array(80044), view = new DataView(bytes.buffer); const write = (at: number, text: string) => [...text].forEach((char, index) => { bytes[at + index] = char.charCodeAt(0); }); write(0, 'RIFF'); view.setUint32(4, 80036, true); write(8, 'WAVEfmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 8000, true); view.setUint32(28, 16000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); write(36, 'data'); view.setUint32(40, 80000, true); return bytes; })()], { type: this.mimeType }) }); this.onstop?.(); }, 80); }
        } });
        class Recognition {
            onstart: (() => void) | null = null; onend: (() => void) | null = null;
            onerror: ((e: unknown) => void) | null = null; onresult: ((e: unknown) => void) | null = null;
            late: ((e: unknown) => void) | null = null;
            start() { lab.recognitions++; lab.current = this; this.late = this.onresult; this.onstart?.(); }
            stop() { if (!options.timeout) setTimeout(() => { this.onresult?.({ results: [Object.assign([{ transcript: lab.final }], { isFinal: true })] }); this.onend?.(); }, 50); }
            abort() {}
        }
        Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: options.noASR ? undefined : Recognition });
        Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, value: undefined });
    }, options);
    await page.route('**/api/tts/edge', route => route.fulfill({ contentType: 'audio/wav', body: wav() }));
}
async function emit(page: Page, text: string, final = false) {
    await expect.poll(() => page.evaluate(() => !!(window as unknown as {captureLab:{current:unknown}}).captureLab.current)).toBe(true);
    await page.evaluate(({ text, final }) => {
        const lab = (window as unknown as { captureLab: { current: { onresult: ((e: unknown) => void) | null } } }).captureLab;
        lab.current.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: final })] });
    }, { text, final });
}
async function chat(page: Page, mode = 'Roleplay', options = {}) {
    await fixture(page); await captureFixture(page, options); await page.reload(); await start(page, mode);
}
for (const mode of ['Roleplay', 'Opinions', 'Your questions']) test(`${mode}: send waits for final words and final bytes; feedback remains end-only`, async ({ page }) => {
    await chat(page, mode); const sent: { action: string; answer: string }[] = [];
    await page.route('**/api/speaking-coach', route => {
        const body = route.request().postDataJSON(); sent.push(body);
        return route.fulfill({ json: body.action === 'feedback' ? { feedback: feedback(body.answer) } : { aiMessage: 'Thank you. What else would you like?', suggestions: [] } });
    });
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Dừng mic', exact: true })).toBeVisible(); await emit(page, 'I would');
    await page.getByRole('button', { name: 'Send response', exact: true }).click();
    await expect.poll(() => sent.filter(row => row.action === 'reply').length).toBe(1);
    expect(sent.find(row => row.action === 'reply')?.answer).toBe('I would like some water.'); expect(sent.filter(row => row.action === 'feedback')).toHaveLength(0);
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Đã có kết quả cuối'); const audio = page.getByRole('dialog').locator('audio'); await expect(audio).toHaveAttribute('src', /^blob:/); await audio.evaluate(el => (el as HTMLAudioElement).play()); await expect.poll(() => audio.evaluate(el => (el as HTMLAudioElement).paused)).toBe(false); await page.evaluate(() => window.dispatchEvent(new Event('learning-stop-audio'))); await expect.poll(() => audio.evaluate(el => (el as HTMLAudioElement).paused)).toBe(true);
    await page.keyboard.press('Escape'); await page.getByLabel('Your speaking response').fill('End this conversation'); await page.getByRole('button', { name: 'Send response', exact: true }).click();
    await expect(page.getByLabel('AI tổng kết buổi học')).toBeVisible(); await expect.poll(() => sent.filter(row => row.action === 'feedback').length).toBe(1);
});
test('interim/caret revision keeps new text and measurements export omits learner content', async ({ page }) => {
    await chat(page); const input = page.getByLabel('Your speaking response');
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click(); await emit(page, 'I want');
    await input.evaluate(element => { const input = element as HTMLTextAreaElement; input.focus(); input.setSelectionRange(6, 6); input.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
    await emit(page, 'You want some water'); await expect(input).toHaveValue('I want some water'); await expect(page.locator('.capture-status')).toContainText('sửa phần chữ');
    await page.evaluate(() => { (window as unknown as { captureLab: { final: string } }).captureLab.final = 'You want some water'; });
    await page.getByRole('button', { name: 'Dừng mic', exact: true }).click(); await expect(page.locator('.capture-status').filter({ hasText: 'Đang chốt' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    const downloading = page.waitForEvent('download'); await page.getByRole('button', { name: 'Tải số đo không kèm nội dung' }).click(); const download = await downloading;
    const stream = await download.createReadStream(); let data = ''; for await (const chunk of stream!) data += chunk;
    const report = JSON.parse(data); expect(report.bytes).toBeGreaterThan(0); expect(report.prefixRevised).toBe(true); expect(data).not.toMatch(/You want|I want|transcript|apiKey|audio:/);
});
test('late permission after Escape is released; no recognition or saved result appears', async ({ page }) => {
    await chat(page, 'Roleplay', { delayedPermission: true }); await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click();
    await expect(page.locator('.capture-status')).toContainText('Đang mở'); await expect.poll(() => page.evaluate(() => typeof (window as unknown as {captureLab:{release:unknown}}).captureLab.release)).toBe('function'); await page.keyboard.press('Escape');
    await page.evaluate(() => { (window as unknown as { captureLab: { release: () => void } }).captureLab.release(); });
    await expect.poll(() => page.evaluate(() => (window as unknown as { captureLab: { stops: number } }).captureLab.stops)).toBe(1);
    expect(await page.evaluate(() => (window as unknown as { captureLab: { recognitions: number } }).captureLab.recognitions)).toBe(0);
    await expect(page.locator('.sp-attempt')).toHaveCount(0);
});
test('no ASR still allows local recording; profile changes apply only to a new local stream', async ({ page }) => {
    await chat(page, 'Opinions', { noASR: true }); await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await page.getByRole('switch', { name: 'Thu đối chiếu không lọc vọng và ồn' }).click(); await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click(); await expect(page.getByRole('button', { name: 'Dừng mic', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Dừng mic', exact: true }).click(); await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Nhận chữ chưa có');
    expect(await page.evaluate(() => (window as unknown as { captureLab: { constraints: unknown[] } }).captureLab.constraints[0])).toEqual({ audio: { echoCancellation: false, noiseSuppression: false } });
});
test('IPA uses shared raw capture, automatically grades audio and nested review restores focus', async ({ page }, info) => {
    await captureFixture(page); await page.goto('/settings');
    await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-ipa-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();
    await page.route('**/api/speaking/ipa/assess',r=>r.fulfill({json:{quality:'usable',practiceScore:100,reason:'Synthetic clear word.',provider:'Gemini',model:r.request().headers()['x-gemini-model'],assessedAt:Date.now(),pronunciation:null,fluency:null,prosody:null,rubricVersion:'ipa-audio-2'}}));
    await page.goto('/speaking/ipa-pronounciation/monophthongs/i-sit');await page.getByRole('button',{name:/^sit \/sɪt\//}).click();
    await page.getByRole('button',{name:'Thu và chấm phát âm',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as unknown as {captureLab:{starts:number}}).captureLab.starts)).toBe(1);
    await page.getByRole('button',{name:'Dừng ghi âm phát âm',exact:true}).click();await expect(page.getByText('Điểm luyện tập · 100%',{exact:true})).toBeVisible();
    await page.evaluate(()=>{document.documentElement.style.zoom='2'});const parent=page.getByRole('dialog');
    await expect.poll(()=>parent.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=(visualViewport?.width??innerWidth)+1&&r.bottom<=(visualViewport?.height??innerHeight)+1})).toBe(true);
    await page.getByRole('button',{name:'Bản thu và chất lượng micro',exact:true}).click();await expect(page.locator('dialog[open]')).toHaveCount(2);await page.screenshot({path:`.local/speaking-recognition-accuracy/ipa-review-${info.project.name}.png`});
    await page.keyboard.press('Escape');await expect(page.locator('dialog[open]')).toHaveCount(1);await expect(page.getByRole('button',{name:'Bản thu và chất lượng micro'})).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('capture/review inner states fit narrow widths, themes and 200 percent zoom with reachable controls', async ({ page }, info) => {
    test.setTimeout(120_000); page.setDefaultTimeout(10_000);
    await chat(page, 'Opinions');
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click(); await emit(page, 'I enjoy practising every day.');
    await page.getByRole('button', { name: 'Dừng mic', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Nói bằng mic', exact: true })).toBeEnabled();
    for (const width of [320, 390, 430, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        for (const theme of ['sunshine', 'sakura', 'mint', 'night']) {
            await page.evaluate(theme => { document.documentElement.dataset.theme = theme === 'night' ? 'dark' : 'light'; document.documentElement.dataset.palette = theme === 'night' ? 'sunshine' : theme; }, theme);
            for (const zoom of ['1', '2']) {
                await page.evaluate(zoom => { document.documentElement.style.zoom = zoom; }, zoom);
                const review = page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true });
                await review.scrollIntoViewIfNeeded(); await review.click();
                const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible();
                expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
                const layout = await dialog.evaluate(el => ({ width: el.clientWidth, scrollWidth: el.scrollWidth, height: el.getBoundingClientRect().height, viewport: innerHeight, overflow: [...el.querySelectorAll('*')].filter(child => child.getBoundingClientRect().right > el.getBoundingClientRect().right).slice(0, 8).map(child => ({ tag: child.tagName, cls: child.className, width: child.getBoundingClientRect().width })) }));
                expect(layout.scrollWidth <= layout.width + 1 && layout.height <= layout.viewport, JSON.stringify({ width, theme, zoom, layout })).toBe(true);
                const download = dialog.getByRole('button', { name: 'Tải số đo không kèm nội dung' }); await download.scrollIntoViewIfNeeded();
                expect(await download.evaluate(el => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return hit === el || el.contains(hit); })).toBe(true);
                if ((width === 390 || width === 1280) && theme === 'night' && zoom === '1') await page.screenshot({ path: `.local/speaking-recognition-accuracy/review-${width}-${info.project.name}.png` });
                await page.keyboard.press('Escape'); await expect(review).toBeFocused();
            }
        }
    }
    await page.evaluate(() => { document.documentElement.style.zoom = '1'; });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await page.evaluate(() => { Object.defineProperty(window.visualViewport!, 'height', { configurable: true, value: 420 }); window.visualViewport!.dispatchEvent(new Event('resize')); });
    const keyboardDialog = page.getByRole('dialog');
    await expect.poll(() => keyboardDialog.evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= 421; })).toBe(true);
    await page.screenshot({ path: `.local/speaking-recognition-accuracy/keyboard-review-${info.project.name}.png` });
    await page.getByRole('button', { name: 'Đóng bản thu và chất lượng micro', exact: true }).click();
    await page.evaluate(() => { Reflect.deleteProperty(window.visualViewport!, 'height'); window.visualViewport!.dispatchEvent(new Event('resize')); });
});

test('long draft, preparing, finalizing and recognition failure remain usable at 200 percent', async ({ page }, info) => {
    await chat(page, 'Your questions', { timeout: true });
    const input = page.getByLabel('Your speaking response');
    await input.fill('A long confirmed draft with a name and a negative: I do not agree. '.repeat(25));
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click(); await emit(page, 'I need more time', false);
    await page.getByRole('button', { name: 'Dừng mic', exact: true }).click(); await expect(page.locator('.capture-status')).toContainText('Đang chốt');
    await expect(page.locator('.capture-status')).toContainText('chưa được trình duyệt chốt');
    await page.setViewportSize({ width: info.project.name === 'mobile' ? 390 : 1280, height: 900 });
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    const dialog = page.getByRole('dialog'); await expect(dialog).toContainText('Hết thời gian chờ chốt');
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await dialog.getByRole('button', { name: 'Tải số đo không kèm nội dung' }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `.local/speaking-recognition-accuracy/long-timeout-${info.project.name}.png` });
    await page.keyboard.press('Escape'); await page.evaluate(() => { document.documentElement.style.zoom = '1'; });
    await page.getByRole('button', { name: 'Nói bằng mic', exact: true }).click(); await expect.poll(() => page.evaluate(() => (window as unknown as {captureLab:{recognitions:number}}).captureLab.recognitions)).toBe(2); await emit(page, 'Keep this sentence', false);
    await page.evaluate(() => { const lab = (window as unknown as {captureLab:{current:{onerror:(event:unknown)=>void}}}).captureLab; lab.current.onerror({ error: 'network' }); });
    await expect(page.locator('.capture-status')).toContainText('gián đoạn');
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Nhận chữ bị gián đoạn');
});


test('Skills local audio review remains scrollable and playable at 200 percent', async ({ page }, info) => {
    await captureFixture(page, { noASR: true }); await page.goto('/skills/training?type=vocab_activator&level=A1');
    await page.locator('#lesson-answer').fill('I practise English every day.');
    await page.getByRole('button', { name: 'Ghi âm để nghe lại', exact: true }).click(); await expect(page.getByRole('button', { name: 'Dừng ghi âm', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Dừng ghi âm', exact: true }).click();
    await page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true }).click();
    await expect(page.getByRole('dialog').locator('audio')).toHaveAttribute('src', /^blob:/);
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    const dialog = page.getByRole('dialog'); expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await dialog.getByRole('button', { name: 'Tải số đo không kèm nội dung' }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `.local/speaking-recognition-accuracy/skills-review-${info.project.name}.png` });
    await page.keyboard.press('Escape'); await expect(page.getByRole('button', { name: 'Bản thu và chất lượng micro', exact: true })).toBeFocused();
});
