import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {sample} from './shadowing-fixture';
import {selectEdgeVoice,wav} from './edge-audio-fixture';
async function fixture(page:Page,playable=true,learner=true){
 await page.addInitScript(learner=>{
  const lab={learner,opened:0,stopped:0,workers:0,terminated:0,contexts:0,closed:0,modelSources:0,requests:[] as unknown[],context:null as AudioContext|null,destination:null as MediaStreamAudioDestinationNode|null};
  Object.defineProperty(window,'__referenceLab',{value:lab});
  const NativeWorker=window.Worker;window.Worker=class extends NativeWorker{constructor(url:string|URL,options?:WorkerOptions){super(url,options);lab.workers++}terminate(){lab.terminated++;super.terminate()}};
  const NativeAudio=window.AudioContext;window.AudioContext=class extends NativeAudio{
   constructor(options?:AudioContextOptions){super(options);lab.context=this;lab.contexts++}
   close(){lab.closed++;return super.close()}
   createMediaElementSource(el:HTMLMediaElement){
    const source=super.createMediaElementSource(el);lab.modelSources++;
    if(lab.destination){const delay=this.createDelay();delay.delayTime.value=.08;const echo=this.createGain();echo.gain.value=.35*.6;source.connect(delay).connect(echo).connect(lab.destination)}
    return source;
   }
  };
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async(options:unknown)=>{
   lab.requests.push(options);lab.opened++;const ownContext=!lab.context||lab.context.state==='closed',context=ownContext?new window.AudioContext({sampleRate:48000}):lab.context!,dest=context.createMediaStreamDestination();lab.destination=dest;
   const voice=context.createBufferSource(),gain=context.createGain();voice.buffer=await context.decodeAudioData(await(await fetch('/__synthetic/shadowing-learner.wav')).arrayBuffer());voice.loop=true;gain.gain.value=lab.learner?.7:0;voice.connect(gain).connect(dest);voice.start();
   for(const track of dest.stream.getTracks()){const stop=track.stop.bind(track);track.stop=()=>{lab.stopped++;voice.stop();stop();if(ownContext)void context.close()}}
   return dest.stream;
  }}});
 },learner);
 await page.route('**/__synthetic/shadowing-learner.wav',r=>r.fulfill({contentType:'audio/wav',body:readFileSync('tests/fixtures/shadowing-synthetic/learner.wav')}));
 const clip=readFileSync('tests/fixtures/shadowing-synthetic/reference.wav');
 await page.route('**/api/tts/edge',r=>r.fulfill({contentType:'audio/wav',body:clip}));
 await sample(page);if(playable)await selectEdgeVoice(page);
}
async function start(page:Page){await page.getByRole('button',{name:'Luyện nhại từng câu',exact:true}).click();await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();}
const lab=(page:Page)=>page.evaluate(()=>{const l=(window as unknown as {__referenceLab:{opened:number;stopped:number;workers:number;terminated:number;contexts:number;closed:number;modelSources:number;requests:unknown[]}}).__referenceLab;return {opened:l.opened,stopped:l.stopped,workers:l.workers,terminated:l.terminated,contexts:l.contexts,closed:l.closed,modelSources:l.modelSources,requests:l.requests}});
async function openMicCheck(page:Page){
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();
 await page.getByRole('button',{name:'Kiểm tra mic khi nói bám',exact:true}).click();
 return page.getByRole('dialog',{name:'Kiểm tra mic khi nói bám',exact:true});
}
test('solo mic diagnostic records the same raw input without model playback, grading, or a lesson take',async({page},info)=>{
 await fixture(page,false);let synthesis=0;await page.route('**/api/tts/edge',route=>{synthesis++;return route.fulfill({contentType:'audio/wav',body:wav()})});
 const dialog=await openMicCheck(page);await dialog.getByRole('button',{name:'Thu mic riêng · 5 giây',exact:true}).click({timeout:3000});
 await expect(dialog.getByLabel('Mic riêng — không phát mẫu',{exact:true})).toBeVisible({timeout:12000});await expect(dialog.locator('audio')).toHaveCount(1);expect(synthesis).toBe(0);
 await expect(dialog.getByText(/Micro đang dùng:/)).toBeVisible();const clip=await dialog.locator('audio').evaluate(async el=>{const v=new DataView(await(await fetch((el as HTMLAudioElement).src)).arrayBuffer());return {rate:v.getUint32(24,true),seconds:(v.byteLength-44)/96000}});expect(clip.rate).toBe(48000);expect(clip.seconds).toBeGreaterThanOrEqual(4.9);expect(clip.seconds).toBeLessThan(5.5);
 const l=await lab(page);expect(l.modelSources).toBe(0);expect(l.stopped).toBe(1);expect(l.closed).toBe(l.contexts);expect(l.terminated).toBe(l.workers);await expect(page.locator('.shadow-take')).toHaveCount(0);
 await dialog.screenshot({path:info.outputPath('mic-only-result.png')});await page.keyboard.press('Escape');await openMicCheck(page);await expect(page.locator('dialog audio')).toHaveCount(0);
 await dialog.getByRole('button',{name:'Thu mic riêng · 5 giây',exact:true}).click();await expect.poll(async()=>(await lab(page)).opened).toBe(2);await page.keyboard.press('Escape');await expect.poll(async()=>(await lab(page)).stopped).toBe(2);await openMicCheck(page);await expect(page.locator('dialog audio')).toHaveCount(0);expect(synthesis).toBe(0);
});
test('opt-in comparison exposes aligned local channels, never saves a take, and revokes audio on close',async({page},info)=>{
 await fixture(page);await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-comparison-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();await sample(page);
 let gradingRequests=0;await page.route('**/api/shadowing/assess',route=>{gradingRequests++;return route.fulfill({status:503,json:{error:{message:'Diagnostic must not upload'}}})});
 const dialog=await openMicCheck(page);await dialog.getByRole('button',{name:'Thu kiểm tra khi mẫu phát',exact:true}).click();
 await expect(dialog.locator('audio')).toHaveCount(3,{timeout:15000});
 const clips=await dialog.locator('audio').evaluateAll(async els=>Promise.all(els.map(async el=>{
  const audio=el as HTMLAudioElement,v=new DataView(await(await fetch(audio.src)).arrayBuffer());let energy=0;for(let i=44;i<v.byteLength;i+=2)energy+=(v.getInt16(i,true)/32768)**2;
  return {label:audio.getAttribute('aria-label'),rate:v.getUint32(24,true),seconds:(v.byteLength-44)/2/v.getUint32(24,true),energy,url:audio.src};
 })));
 expect(clips.map(c=>c.label)).toEqual(['Mic gốc','Sau khử vọng','Tiếng mẫu đã phát']);expect(clips.map(c=>c.rate)).toEqual([48000,16000,48000]);
 expect(clips.every(c=>c.energy>1)).toBe(true);expect(Math.max(...clips.map(c=>c.seconds))-Math.min(...clips.map(c=>c.seconds))).toBeLessThan(.001);
 await dialog.getByLabel('Mic gốc',{exact:true}).evaluate(el=>(el as HTMLAudioElement).play());
 await dialog.getByLabel('Sau khử vọng',{exact:true}).evaluate(el=>(el as HTMLAudioElement).play());
 expect(await dialog.locator('audio').evaluateAll(els=>els.map(el=>(el as HTMLAudioElement).paused))).toEqual([true,false,true]);
 await expect(page.locator('.shadow-take')).toHaveCount(0);expect(gradingRequests).toBe(0);
 const l=await lab(page);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);expect(l.stopped).toBe(1);
 // Shared popup must contain the diagnostic on small screens, themes and zoom.
 for(const width of [320,390,430,768,1280]){
  await page.setViewportSize({width,height:844});for(const palette of ['sunshine','sakura','mint','night']){
   await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
   expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
  }
 }
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='sunshine'});await dialog.screenshot({path:info.outputPath('mic-comparison-mobile.png')});
 await page.setViewportSize({width:1280,height:900});await page.evaluate(()=>{document.documentElement.dataset.theme='dark';document.documentElement.style.zoom='2'});expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);
 const retry=dialog.getByRole('button',{name:'Thu kiểm tra lại',exact:true});await retry.scrollIntoViewIfNeeded();expect(await retry.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true);await dialog.screenshot({path:info.outputPath('mic-comparison-dark-zoom.png')});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 expect(await page.evaluate(async urls=>{const result=await Promise.all(urls.map(url=>fetch(url).then(()=>true,()=>false)));return result.every(ok=>!ok)},clips.map(c=>c.url))).toBe(true);
 await page.reload();await expect(page.locator('.shadow-take')).toHaveCount(0);await openMicCheck(page);await expect(page.locator('dialog audio')).toHaveCount(0);
});
test('closing a running diagnostic drops all channels and stops capture without a late save',async({page})=>{
 await fixture(page);const dialog=await openMicCheck(page);await dialog.getByRole('button',{name:'Thu kiểm tra khi mẫu phát',exact:true}).click();
 await expect.poll(async()=>(await lab(page)).modelSources).toBeGreaterThan(0);await page.keyboard.press('Escape');
 await expect.poll(async()=>(await lab(page)).stopped).toBe(1);await expect(dialog).toHaveCount(0);
 const l=await lab(page);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);await expect(page.locator('.shadow-take')).toHaveCount(0);
 await openMicCheck(page);await expect(page.locator('dialog audio')).toHaveCount(0);
});
test('diagnostic worker failure is recoverable inside the popup and exposes no partial comparison',async({page})=>{
 await fixture(page);await page.evaluate(()=>{const Native=window.Worker;window.Worker=class extends Native{constructor(url:string|URL,options?:WorkerOptions){super(url,options);setTimeout(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'error'}})),3000)}}});
 const dialog=await openMicCheck(page);await dialog.getByRole('button',{name:'Thu kiểm tra khi mẫu phát',exact:true}).click();
 await expect(dialog.getByRole('alert')).toContainText('tiếng mẫu',{timeout:15000});await expect(dialog.locator('audio')).toHaveCount(0);await expect(dialog.getByRole('button',{name:'Thu kiểm tra khi mẫu phát',exact:true})).toBeEnabled();
 const l=await lab(page);expect(l.stopped).toBe(1);expect(l.closed).toBe(l.contexts);expect(l.terminated).toBe(l.workers);await expect(page.locator('.shadow-take')).toHaveCount(0);
});

test('continuous local WASM capture records processed mic throughout model playback then releases resources',async({page},info)=>{
 await fixture(page);await start(page);await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible({timeout:15000});
 const l=await lab(page);expect(l.opened).toBe(1);expect(l.modelSources).toBeGreaterThan(0);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);expect(l.stopped).toBe(1);expect(l.requests[0]).toEqual({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});
 const recording=await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>(r=>{const q=indexedDB.open('vocabulary-app');q.onsuccess=()=>r(q.result)});const rows=await new Promise<{kind:string;value:{answers?:{shadowing?:{takes:{recording?:Blob}[]}}[]}}[]>(r=>{const q=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();q.onsuccess=()=>r(q.result)});db.close();const blob=rows.find(r=>r.kind==='skillCheckpoints')?.value.answers?.[0].shadowing?.takes[0].recording;const v=new DataView(await blob!.arrayBuffer());let energy=0;for(let i=44;i<v.byteLength;i+=2)energy+=(v.getInt16(i,true)/32768)**2;return {mime:blob!.type,size:blob!.size,rate:v.getUint32(24,true),seconds:(v.byteLength-44)/32000,energy}});
 expect(recording.mime).toBe('audio/wav');expect(recording.rate).toBe(16000);expect(recording.seconds).toBeGreaterThan(6);expect(recording.seconds).toBeLessThan(9);expect(recording.energy).toBeGreaterThan(1);await page.screenshot({path:info.outputPath('reference-compare-light.png'),fullPage:true});await page.evaluate(()=>{document.documentElement.dataset.theme='dark'});await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();await page.getByRole('dialog').screenshot({path:info.outputPath('reference-options-dark.png')});await page.keyboard.press('Escape');await page.reload();await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
});
test('cancelling in the middle of simultaneous playback terminates DSP and never saves partial audio',async({page})=>{
 await fixture(page);await start(page);await expect.poll(async()=>(await lab(page)).modelSources).toBeGreaterThan(0);await page.keyboard.press('Escape');
 await expect.poll(async()=>(await lab(page)).stopped).toBe(1);const l=await lab(page);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);await expect(page.locator('.shadow-take')).toHaveCount(0);
});
test('worker failure during playback stops the session with a recoverable error and no contaminated save',async({page})=>{
 await fixture(page);await page.evaluate(()=>{const WorkerClass=window.Worker;window.Worker=class extends WorkerClass{constructor(url:string|URL,options?:WorkerOptions){super(url,options);setTimeout(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'error'}})),3000)}}});
 await start(page);await expect(page.locator('.club-note[role="alert"]')).toContainText('tiếng mẫu',{timeout:15000});await expect(page.locator('.shadow-take')).toHaveCount(0);const l=await lab(page);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);
});
test('missing neural AEC assets fail before opening the mic and never save a fallback mixture',async({page})=>{
 await fixture(page);await page.route('**/audio/shadow-aec/*.tflite',route=>route.fulfill({status:404,body:''}));
 await start(page);await expect(page.locator('.club-note[role="alert"]')).toContainText('tiếng mẫu',{timeout:15000});
 const l=await lab(page);expect(l.opened).toBe(0);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);await expect(page.locator('.shadow-take')).toHaveCount(0);
});

test('imported media uses a fresh reference source on each take and preserves previous audio',async({page})=>{
 await fixture(page);await page.getByRole('button',{name:'Bài mới',exact:true}).click();await page.getByRole('button',{name:'Luyện từ audio hoặc video của bạn'}).click();
 await page.getByLabel('Audio hoặc video',{exact:true}).setInputFiles({name:'synthetic-reference.wav',mimeType:'audio/wav',buffer:wav()});
 await page.getByLabel('Phụ đề',{exact:true}).setInputFiles({name:'synthetic.srt',mimeType:'text/plain',buffer:Buffer.from('1\n00:00:00,000 --> 00:00:01,500\nHello there.')});await page.getByRole('button',{name:'Nhập để luyện',exact:true}).click();
 await start(page);await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible({timeout:15000});
 await page.getByRole('button',{name:'Thu thêm lượt',exact:true}).click();await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();await expect(page.getByRole('button',{name:'Nghe lượt 2',exact:true})).toBeVisible({timeout:15000});const l=await lab(page);expect(l.opened).toBe(2);expect(l.modelSources).toBe(2);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);expect(l.stopped).toBe(2);
});
test('hidden tab during speaker capture stops the full processing graph without late save',async({page})=>{
 await fixture(page);await start(page);await expect.poll(async()=>(await lab(page)).modelSources).toBeGreaterThan(0);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await expect.poll(async()=>(await lab(page)).stopped).toBe(1);await expect(page.locator('.shadow-take')).toHaveCount(0);const l=await lab(page);expect(l.terminated).toBe(l.workers);expect(l.closed).toBe(l.contexts);
});
test('speaker-only audio never earns a score; legacy90 is hidden and a separate solo take can be graded',async({page},info)=>{
 test.setTimeout(60000);await fixture(page,true,false);await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-source-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();await sample(page);
 let calls=0;await page.route('**/api/shadowing/assess',route=>{calls++;const body=route.request().postDataJSON();expect(body.captureMode).toBe('solo');expect(body.mode).toBe('shadow');return route.fulfill({json:{provider:'Gemini',model:route.request().headers()['x-gemini-model'],assessedAt:1,rubricVersion:'shadow-audio-4',quality:'usable',practiceScore:90,reason:'Synthetic solo feedback',contentMatch:'matched',corrections:[],pronunciation:null,fluency:null,prosody:null}})});
 await start(page);await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible({timeout:15000});await expect(page.locator('.shadow-score')).toHaveText('Chưa chấm được');await expect(page.locator('.shadow-feedback')).toContainText('bám sát tiếng mẫu');expect(calls).toBe(0);await expect(page.locator('.shadow-feedback')).not.toContainText('Đạt mục tiêu');
 for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:900});for(const palette of ['sunshine','sakura','mint','night']){await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);for(const zoom of ['1','2']){await page.evaluate(z=>{document.documentElement.style.zoom=z},zoom);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);if(palette==='sunshine'){for(const button of await page.locator('.shadow-practice-panel button').all()){await button.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));expect(await button.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)}}}}}
 await page.evaluate(()=>{document.documentElement.style.zoom='1';document.documentElement.dataset.theme='light'});await page.setViewportSize({width:390,height:844});await page.locator('.shadow-compare').screenshot({path:info.outputPath('speaker-blocked-mobile.png')});
 // Reproduce the reported saved90 in this isolated synthetic DB only. Preserve
 // audio/feedback bytes; unknown provenance must not be upgraded on reload.
 const size=await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)}),tx=db.transaction('cloudEntities','readwrite'),store=tx.objectStore('cloudEntities');const rows=await new Promise<{kind:string;value:{answers:{shadowing?:{takes:{captureMode?:string;sourceCheck?:unknown;recording:Blob;audioFeedback?:unknown}[]}}[]}}[]>(resolve=>{const r=store.getAll();r.onsuccess=()=>resolve(r.result)});let size=0;for(const row of rows.filter(r=>r.kind==='skillCheckpoints'))for(const a of row.value.answers)for(const t of a.shadowing?.takes||[]){size=t.recording.size;delete t.captureMode;delete t.sourceCheck;t.audioFeedback={provider:'Gemini',model:'synthetic-model',assessedAt:1,rubricVersion:'shadow-audio-4',quality:'usable',practiceScore:90,reason:'Synthetic old false positive',contentMatch:'matched',corrections:[],pronunciation:null,fluency:null,prosody:null};store.put(row)}await new Promise<void>((r,j)=>{tx.oncomplete=()=>r();tx.onerror=()=>j(tx.error)});db.close();return size});
 await page.reload();await expect(page.locator('.shadow-score')).toHaveText('Chưa chấm được');await expect(page.locator('.shadow-feedback')).toContainText('Chưa đủ thông tin');expect(calls).toBe(0);
 await page.getByRole('button',{name:'Thu giọng riêng để chấm',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Thu giọng riêng',exact:true});await expect(dialog.locator('.shadow-script')).toBeVisible();await page.evaluate(()=>{(window as unknown as {__referenceLab:{learner:boolean}}).__referenceLab.learner=true});
 for(const width of [320,390,430,768,1280]){await page.setViewportSize({width,height:844});for(const zoom of ['1','2']){await page.evaluate(z=>{document.documentElement.style.zoom=z},zoom);expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1)).toBe(true);const button=dialog.getByRole('button',{name:'Bắt đầu thu giọng riêng',exact:true});await button.scrollIntoViewIfNeeded();expect(await button.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)}}
 await page.evaluate(()=>{document.documentElement.dataset.theme='dark'});await dialog.screenshot({path:info.outputPath('readback-dark-zoom.png')});await page.evaluate(()=>{document.documentElement.style.zoom='1';document.documentElement.dataset.theme='light'});await page.setViewportSize({width:390,height:844});await dialog.screenshot({path:info.outputPath('readback-mobile.png')});
 const modelSources=(await lab(page)).modelSources;await dialog.getByRole('button',{name:'Bắt đầu thu giọng riêng',exact:true}).click();await expect(dialog.getByRole('button',{name:'Xong · chấm bản thu',exact:true})).toBeEnabled();await expect.poll(()=>page.evaluate(()=>(window as unknown as {__referenceLab:{context:AudioContext}}).__referenceLab.context.currentTime)).toBeGreaterThan(1.2);await dialog.getByRole('button',{name:'Xong · chấm bản thu',exact:true}).click();
 await expect(dialog).toHaveCount(0);await expect(page.locator('.shadow-score')).toHaveText(['Chưa chấm được','90/100']);expect(calls).toBe(1);expect((await lab(page)).modelSources).toBe(modelSources);await expect(page.locator('.shadow-take').nth(1)).toContainText('Đọc riêng');
 await expect(page.locator('.shadow-audio-state')).toContainText('Đã lưu');const released=await lab(page);expect(released.closed).toBe(released.contexts);expect(released.stopped).toBe(released.opened);
 const stored=await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>(resolve=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>resolve(r.result)});const rows=await new Promise<{kind:string;value:{answers:{shadowing?:{takes:{captureMode?:string;mode:string;recording:Blob;audioFeedback?:{practiceScore:number}}[]}}[]}}[]>(resolve=>{const r=db.transaction('cloudEntities').objectStore('cloudEntities').getAll();r.onsuccess=()=>resolve(r.result)});db.close();return rows.filter(r=>r.kind==='skillCheckpoints').flatMap(r=>r.value.answers.flatMap(a=>a.shadowing?.takes||[])).map(t=>({mode:t.mode,source:t.captureMode,size:t.recording.size,score:t.audioFeedback?.practiceScore}))});expect(stored[0]).toMatchObject({size,score:90});expect(stored[0].source).toBeUndefined();expect(stored[1]).toMatchObject({mode:'echo',source:'solo',score:90});await page.reload();await expect(page.locator('.shadow-score')).toHaveText(['Chưa chấm được','90/100']);expect(calls).toBe(1);
 const l=await lab(page);expect(l.closed).toBe(l.contexts);expect(l.stopped).toBe(l.opened);
 await page.locator('.shadow-compare').screenshot({path:info.outputPath('source-guard-result.png')});
});
test('speaker recording with independent near speech is automatically graded with its per-take observations',async({page})=>{
 await fixture(page);await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-source-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();await sample(page);let calls=0;
 await page.route('**/api/shadowing/assess',route=>{calls++;const b=route.request().postDataJSON();expect(b.captureMode).toBe('speaker');expect(b.sourceCheck.version).toBe('shadow-source-1');expect(b.sourceCheck.micCoherence).toBeLessThan(.85);expect(b.sourceCheck.residualCoherence).toBeLessThan(.35);expect(b.sourceReview).toBeUndefined();return route.fulfill({json:{provider:'Gemini',model:route.request().headers()['x-gemini-model'],assessedAt:1,rubricVersion:'shadow-audio-4',quality:'usable',practiceScore:86,reason:'Synthetic independent speech',contentMatch:'matched',corrections:[],pronunciation:null,fluency:null,prosody:null}})});
 await start(page);await expect(page.locator('.shadow-score')).toHaveText('86/100',{timeout:15000});expect(calls).toBe(1);await expect(page.locator('.shadow-feedback')).toContainText('Đạt mục tiêu');await page.reload();await expect(page.locator('.shadow-score')).toHaveText('86/100');expect(calls).toBe(1);
});
