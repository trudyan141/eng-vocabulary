import { test, expect, type Page } from '@playwright/test';
import { wav } from './edge-audio-fixture';
test.beforeEach(() => { test.setTimeout(90000); });
const user = '11111111-1111-4111-8111-111111111111';
async function setup(page: Page, options: { key?: boolean; account?: boolean; emptyAudio?: boolean } = {}) {
    await page.route('**/api/cloud/session', r => r.fulfill({ json: { configured: true, user: options.account ? { id: user, email: 'synthetic@example.test' } : null } }));
    // Hold sync offline to inspect the actual account-scoped durable outbox, without a real service.
    await page.route('**/api/cloud/sync*', r => r.fulfill({status:503,json:{error:'Synthetic offline cloud'}}));
    await page.addInitScript((emptyAudio) => {
        const lab = { streams: 0, stops: 0, samples: 0, voiceSamples: 0, voice: false }; Object.assign(window, { ipaLab: lab });
        Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => { lab.streams++; lab.samples = 0; return { getTracks: () => [{ stop: () => { lab.stops++; } }] }; } } });
        const NativeContext = window.AudioContext;
        class Context extends NativeContext {
            createMediaStreamSource() { return this.createGain() as unknown as MediaStreamAudioSourceNode; }
            createAnalyser() { const analyser = super.createAnalyser(); analyser.getFloatTimeDomainData = values => { lab.samples++; if(lab.voice)lab.voiceSamples++; values.fill(lab.voice ? 0.025 : 0.0002); }; return analyser; }
        }
        Object.defineProperty(window, 'AudioContext', { configurable: true, value: Context });
        Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: class {
            static isTypeSupported() { return true; } state = 'inactive'; mimeType = 'audio/webm'; onstop: (() => void) | null = null; ondataavailable: ((e: { data: Blob }) => void) | null = null;
            start() { this.state = 'recording'; } stop() { this.state = 'inactive'; setTimeout(() => { this.ondataavailable?.({ data: new Blob(emptyAudio?[]:['synthetic final bytes'], { type: this.mimeType }) }); this.onstop?.(); }, 20); }
        } });
        Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: class { constructor() { throw Error('IPA must not open a redundant ASR stream'); } } });
    },options.emptyAudio||false);
    await page.route('**/api/tts/edge', r => r.fulfill({ contentType: 'audio/wav', body: wav() }));
    await page.goto('/settings');
    if (options.key !== false) { await page.getByLabel('Gemini API key', { exact: true }).fill('synthetic-ipa-key'); await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click(); await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible(); }
    await page.goto('/speaking/ipa-pronounciation/monophthongs/i-sit');
}
const wordButton = (page: Page, word = 'sit') => page.getByRole('button', { name: new RegExp(`^${word} /`) });
async function open(page:Page, word='sit') { await wordButton(page,word).click(); await expect(page.getByRole('dialog',{name:'Luyện phát âm IPA'})).toBeVisible(); }
async function speak(page:Page) {
    const previous=await page.evaluate(()=>(window as unknown as {ipaLab:{streams:number}}).ipaLab.streams);
    await page.getByRole('button',{name:'Thu và chấm phát âm',exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>(window as unknown as {ipaLab:{streams:number}}).ipaLab.streams)).toBe(previous+1);
    await expect.poll(()=>page.evaluate(()=>(window as unknown as {ipaLab:{samples:number}}).ipaLab.samples)).toBeGreaterThanOrEqual(4);
    await page.evaluate(() => { const lab=(window as unknown as {ipaLab:{voice:boolean;voiceSamples:number}}).ipaLab;lab.voiceSamples=0;lab.voice=true; });
    await expect.poll(()=>page.evaluate(()=>(window as unknown as {ipaLab:{voiceSamples:number}}).ipaLab.voiceSamples)).toBeGreaterThanOrEqual(3);
    await page.evaluate(() => { (window as unknown as {ipaLab:{voice:boolean}}).ipaLab.voice=false; });
}
const response = (score:number|null=85,reason='Synthetic: giữ âm ngắn và thả lỏng lưỡi.') => ({quality:score===null?'insufficient':'usable',practiceScore:score,reason,provider:'Gemini',model:'selected-model',assessedAt:Date.now(),pronunciation:null,fluency:null,prosody:null,rubricVersion:'ipa-audio-2'});
async function rows(page:Page,store:string) { return page.evaluate(async store=>{const db=await new Promise<IDBDatabase>((yes,no)=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)});const result=await new Promise<unknown[]>((yes,no)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)});db.close();return result;},store); }
test('short IPA word auto stops, auto grades once, saves account word/sound/event/outbox and restores',async({page},info)=>{
    await setup(page,{account:true});let calls=0;
    await page.route('**/api/speaking/ipa/assess',r=>{calls++;const b=r.request().postDataJSON();expect(b.referenceText).toBe('sit');expect(b.targetSound).toBe('ɪ');expect(b.consent).toBe(true);expect(b.durationMs).toBeLessThan(6000);expect(b.audio.length).toBeGreaterThan(0);return r.fulfill({json:{...response(),model:r.request().headers()['x-gemini-model']}})});
    await open(page);await speak(page);await expect(page.getByRole('region',{name:'Kết quả luyện IPA'})).toContainText('85%');await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toBeVisible();expect(calls).toBe(1);
    await expect(page.getByText('Đang mở micro…',{exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Nhờ Gemini nghe và góp ý',exact:true})).toHaveCount(0);
    expect(await page.evaluate(()=>(window as unknown as {ipaLab:{stops:number}}).ipaLab.stops)).toBe(1);
    const entities=await rows(page,'cloudEntities') as {scope:string;kind:string;key:string;value:Record<string,unknown>}[];const map=entities.find(r=>r.kind==='local'&&r.key==='ipa-pronunciation-scores')!;expect(map.scope).toBe(`user:${user}`);expect((map.value['i-sit-sit'] as {score:number}).score).toBe(85);expect(entities.filter(r=>r.kind==='events'&&r.key.startsWith('ipa:'))).toHaveLength(1);
    const outbox=await rows(page,'cloudOutbox') as {key:string;scope:string}[];expect(outbox.some(r=>r.key==='ipa-pronunciation-scores'&&r.scope===map.scope)).toBe(true);
    await page.screenshot({path:`.local/ipa-progress-auto/result-${info.project.name}.png`});await page.keyboard.press('Escape');await expect(wordButton(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow','85');await expect(wordButton(page).locator('.ipa-progress')).toHaveAttribute('data-tone','green');
    await page.reload();await expect(wordButton(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow','85');await open(page);await expect(page.getByRole('region',{name:'Kết quả lần trước'})).toContainText('85%');expect(calls).toBe(1);await page.keyboard.press('Escape');await page.goto('/speaking/ipa-pronounciation/monophthongs');await expect(page.getByRole('progressbar',{name:/^Âm ɪ ·/})).toHaveAttribute('aria-valuenow','85');await page.screenshot({path:`.local/ipa-progress-auto/sound-progress-${info.project.name}.png`});
});
test('red/orange/green and insufficient preserve progress; API retry and save retry do not reopen mic',async({page})=>{
    await setup(page);let calls=0;
    await page.route('**/api/speaking/ipa/assess',r=>{calls++;if(calls===1)return r.fulfill({status:429,json:{error:{code:'quota',message:'Synthetic quota'}}});const score=calls===2?45:calls===3?50:calls===4?100:null;return r.fulfill({json:{...response(score),model:r.request().headers()['x-gemini-model']}})});
    await open(page);await speak(page);await expect(page.getByRole('alert').filter({hasText:'Synthetic quota'})).toBeVisible();await page.getByRole('button',{name:'Thử chấm lại bản thu',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toBeVisible();await expect(page.getByRole('region',{name:'Kết quả luyện IPA'}).locator('.ipa-progress')).toHaveAttribute('data-tone','red');
    expect(await page.evaluate(()=>(window as unknown as {ipaLab:{streams:number}}).ipaLab.streams)).toBe(1);
    await speak(page);await expect(page.getByRole('region',{name:'Kết quả luyện IPA'})).toContainText('50%');await expect(page.getByRole('region',{name:'Kết quả luyện IPA'}).locator('.ipa-progress')).toHaveAttribute('data-tone','orange');
    await speak(page);await expect(page.getByRole('region',{name:'Kết quả luyện IPA'})).toContainText('100%');await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toBeVisible();
    await speak(page);await expect(page.getByRole('region',{name:'Kết quả luyện IPA'})).toContainText('Chưa nghe đủ rõ');await page.keyboard.press('Escape');await expect(wordButton(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow','100');
});
test('closing/hidden cancels pending audio assessment; old results cannot attach to another word',async({page})=>{
    await setup(page);let calls=0,release!:()=>void;const held=new Promise<void>(yes=>{release=yes});
    await page.route('**/api/speaking/ipa/assess',async r=>{calls++;await held;await r.fulfill({json:{...response(85,'stale response'),model:r.request().headers()['x-gemini-model']}}).catch(()=>{})});
    await open(page);await speak(page);await expect(page.getByRole('status').filter({hasText:'Đang chấm bản thu'})).toBeVisible();await expect.poll(()=>calls).toBe(1);await page.keyboard.press('Escape');release();await open(page,'hit');await expect(page.getByText('stale response',{exact:true})).toHaveCount(0);
    let releaseHidden!:()=>void;const hiddenHeld=new Promise<void>(yes=>{releaseHidden=yes});await page.route('**/api/speaking/ipa/assess',async r=>{await hiddenHeld;await r.fulfill({json:{...response(85,'hidden stale'),model:r.request().headers()['x-gemini-model']}}).catch(()=>{})});
    await speak(page);await expect(page.getByRole('status').filter({hasText:'Đang chấm bản thu'})).toBeVisible();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});await expect(page.getByRole('status').filter({hasText:'Đang chấm bản thu'})).toHaveCount(0);releaseHidden();await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});await expect(page.getByText('hidden stale',{exact:true})).toHaveCount(0);await page.keyboard.press('Escape');
    const records=await rows(page,'cloudEntities') as {key:string}[];expect(records.some(r=>r.key==='ipa-pronunciation-scores')).toBe(false);
});
test('missing key is concise; scored/long/review inner states fit all widths, themes and zoom',async({page},info)=>{
    test.setTimeout(120000);await setup(page,{key:false});await open(page);await expect(page.getByRole('button',{name:'Thu và chấm phát âm',exact:true})).toBeDisabled();await expect(page.getByRole('dialog')).toContainText('Thêm Gemini key');await page.keyboard.press('Escape');
    await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();await page.goto('/speaking/ipa-pronounciation/monophthongs/i-sit');
    await page.route('**/api/speaking/ipa/assess',r=>r.fulfill({json:{...response(75,'Synthetic long feedback: luyện từ ngắn và nghe lại. '.repeat(35)),model:r.request().headers()['x-gemini-model']}}));await open(page);await speak(page);await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toBeVisible();
    for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:900});for(const theme of ['sunshine','sakura','mint','night']){await page.evaluate(t=>{document.documentElement.dataset.palette=t==='night'?'sunshine':t;document.documentElement.dataset.theme=t==='night'?'dark':'light'},theme);for(const zoom of ['1','2']){await page.evaluate(z=>{document.documentElement.style.zoom=z},zoom);const d=page.getByRole('dialog');await expect.poll(()=>d.evaluate(el=>{const r=el.getBoundingClientRect();return el.scrollWidth<=el.clientWidth+1&&r.left>=0&&r.right<=(visualViewport?.width??innerWidth)+1&&r.bottom<=(visualViewport?.height??innerHeight)+1})).toBe(true);await page.locator('.ipa-practice-actions').scrollIntoViewIfNeeded();
    const actions=page.locator('.ipa-practice-actions > button');await expect(actions).toHaveCount(3);
    const boxes=await actions.evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,text:el.textContent,label:el.getAttribute('aria-label'),title:el.getAttribute('title')}}));
    expect(Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top))).toBeLessThan(1);
    for(const box of boxes){expect(box.text).toBe('');expect(box.label).toBeTruthy();expect(box.title).toBeTruthy();expect(box.right-box.left).toBeGreaterThanOrEqual(44);}
    await expect(page.getByText('Sẽ đồng bộ theo tài khoản khi có kết nối.',{exact:false})).toHaveCount(0);
    await expect(page.locator('.ipa-practice-note')).toHaveCount(0);}}}
    await page.screenshot({path:`.local/ipa-progress-auto/long-${info.project.name}.png`});await page.evaluate(()=>{document.documentElement.style.zoom='1'});await page.keyboard.press('Escape');await page.screenshot({path:`.local/ipa-progress-auto/word-progress-${info.project.name}.png`});
});
test('failed durable save retries the same result without another mic or Gemini call',async({page})=>{
    await setup(page);let calls=0;await page.route('**/api/speaking/ipa/assess',r=>{calls++;return r.fulfill({json:{...response(),model:r.request().headers()['x-gemini-model']}})});
    await page.evaluate(()=>{Object.assign(window,{ipaFailWrites:true});const original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value:unknown,key?:IDBValidKey){if(this.name==='cloudOutbox'&&(window as unknown as {ipaFailWrites:boolean}).ipaFailWrites&&(value as {kind:string}).kind==='events')throw new DOMException('Synthetic quota','QuotaExceededError');return key===undefined?original.call(this,value):original.call(this,value,key);}});
    await open(page);await speak(page);await expect(page.getByRole('alert').filter({hasText:'Chưa lưu được tiến độ'})).toBeVisible();await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toHaveCount(0);
    const before=await rows(page,'cloudEntities') as {key:string}[];expect(before.some(r=>r.key==='ipa-pronunciation-scores')).toBe(false);
    await page.evaluate(()=>{(window as unknown as {ipaFailWrites:boolean}).ipaFailWrites=false});await page.getByRole('button',{name:'Thử lưu lại',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Đã lưu tiến độ'})).toBeVisible();expect(calls).toBe(1);expect(await page.evaluate(()=>(window as unknown as {ipaLab:{streams:number}}).ipaLab.streams)).toBe(1);
});

test('empty final audio shows a retry message and never asks Gemini to invent a score',async({page})=>{
 await setup(page,{emptyAudio:true});let calls=0;await page.route('**/api/speaking/ipa/assess',r=>{calls++;return r.fulfill({status:500,json:{error:{message:'must not call'}}})});await open(page);await speak(page);await expect(page.getByRole('alert').filter({hasText:'Chưa có bản thu để chấm'})).toBeVisible();expect(calls).toBe(0);
});
