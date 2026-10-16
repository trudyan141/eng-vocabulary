import { test, expect } from '@playwright/test';

test('VI warms only next paragraph, reuses it, and cancels stale work on toggle/navigation', async ({ page }, info) => {
  await page.addInitScript(() => {
    const story={id:'translation-speed',title:'Synthetic translation speed',cefrLevel:'B1',duration:3,createdAt:'2026-10-16T00:00:00Z',content:'First synthetic paragraph.\n\nSecond synthetic paragraph.\n\nThird synthetic paragraph.\n\nFourth synthetic paragraph.',vocabularyWords:[]};
    localStorage.setItem('reading_stories',JSON.stringify([story]));
    localStorage.setItem(`story_${story.id}`,JSON.stringify(story));
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class { text:string; constructor(text:string){this.text=text;} }});
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Fixture',voiceURI:'fixture',lang:'en-US',localService:true,default:true}],speak:(utterance:SpeechSynthesisUtterance)=>{if(utterance.text)(window as unknown as {fixtureUtterance:SpeechSynthesisUtterance}).fixtureUtterance=utterance},cancel:()=>{},pause:()=>{},resume:()=>{},addEventListener:()=>{},removeEventListener:()=>{}}});
  });
  const requests:string[]=[];
  let release!:()=>void;
  const held=new Promise<void>(r=>{release=r});
  let thirdCalls=0;
  await page.route('**/api/translate',async route=>{
    const text=route.request().postDataJSON().text as string;
    requests.push(text);
    if(text.startsWith('Third')&&++thirdCalls===1)await held;
    else await new Promise(r=>setTimeout(r,600));
    await route.fulfill({json:{translated:`Bản dịch ${text}`}}).catch(()=>{});
  });
  await page.goto('/reading/practice-reading');
  const history=page.getByRole('button',{name:'Lịch sử Reading',exact:true});
  if(await history.isVisible())await history.click();
  await page.getByRole('button',{name:/Mở bài Synthetic translation speed/}).click();
  await page.getByTitle('Read article aloud',{exact:true}).click();
  await expect(page.getByTitle('Pause',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Nghe đoạn 2',exact:true}).click();
  await expect(page.getByRole('button',{name:'Tạm dừng đoạn 2',exact:true})).toBeVisible();
  expect(requests).toEqual([]);
  const toggle=page.getByRole('switch',{name:'Translate paragraphs automatically'});
  const coldStart=Date.now();
  await toggle.click();
  await expect(page.getByText('🇻🇳 Bản dịch First synthetic paragraph.',{exact:true})).toBeVisible();
  const coldMs=Date.now()-coldStart;
  await info.attach('cold-translation-latency',{body:JSON.stringify({coldMs,fixtureDelayMs:600}),contentType:'application/json'});
  await expect.poll(()=>requests.includes('Second synthetic paragraph.')).toBe(true);
  // Let the 600ms provider fixture finish warming before advancing.
  await page.waitForTimeout(750);
  expect(requests).toEqual(['First synthetic paragraph.','Second synthetic paragraph.']);
  const start=Date.now();
  await page.getByRole('button',{name:'Nghe đoạn 3',exact:true}).click();
  await expect(page.getByText('🇻🇳 Bản dịch Second synthetic paragraph.',{exact:true})).toBeVisible({timeout:500});
  const warmedMs=Date.now()-start;
  await expect.poll(()=>requests.includes('Third synthetic paragraph.')).toBe(true);
  expect(requests.filter(t=>t.startsWith('Second'))).toHaveLength(1);
  await toggle.click();
  await expect(page.getByText('🇻🇳 Bản dịch Second synthetic paragraph.',{exact:true})).toHaveCount(0);
  await toggle.click();
  await expect.poll(()=>thirdCalls).toBe(2);
  release();
  await expect(page.getByText('🇻🇳 Bản dịch Second synthetic paragraph.',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Nghe đoạn 5',exact:true}).click();
  await expect(page.getByText('🇻🇳 Bản dịch Fourth synthetic paragraph.',{exact:true})).toBeVisible();
  await expect(page.getByText('🇻🇳 Bản dịch Third synthetic paragraph.',{exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Bài mới',exact:true}).click();
  await expect(toggle).toHaveCount(0);
  await info.attach('warm-translation-latency',{body:JSON.stringify({coldMs,warmedMs,fixtureDelayMs:600,requests:requests.length}),contentType:'application/json'});
});

// An interrupted/failed utterance must never count as a completed paragraph.
test('VI does not advance until speech ends; interrupted speech does not skip paragraphs', async ({ page }) => {
  await page.addInitScript(() => {
    const story={id:'translation-audio',title:'Synthetic audio completion',cefrLevel:'B1',duration:3,createdAt:'2026-10-16T00:00:00Z',content:'First synthetic paragraph.\n\nSecond synthetic paragraph.',vocabularyWords:[]};
    localStorage.setItem('reading_stories',JSON.stringify([story]));
    localStorage.setItem(`story_${story.id}`,JSON.stringify(story));
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class { text:string; constructor(text:string){this.text=text;} }});
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Fixture',voiceURI:'fixture',lang:'en-US',localService:true,default:true}],speak:(utterance:SpeechSynthesisUtterance)=>{if(utterance.text)(window as unknown as {fixtureUtterance:SpeechSynthesisUtterance}).fixtureUtterance=utterance},cancel:()=>{},pause:()=>{},resume:()=>{},addEventListener:()=>{},removeEventListener:()=>{}}});
  });
  await page.route('**/api/translate',route=>route.fulfill({json:{translated:`Bản dịch ${route.request().postDataJSON().text}`}}));
  await page.goto('/reading/practice-reading');
  const history=page.getByRole('button',{name:'Lịch sử Reading',exact:true});
  if(await history.isVisible())await history.click();
  await page.getByRole('button',{name:/Mở bài Synthetic audio completion/}).click();
  await page.getByTitle('Read article aloud',{exact:true}).click();
  await expect(page.getByTitle('Pause',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Nghe đoạn 2',exact:true}).click();
  await expect(page.getByRole('button',{name:'Tạm dừng đoạn 2',exact:true})).toBeVisible();
  await page.getByRole('switch',{name:'Translate paragraphs automatically'}).click();
  await expect(page.getByText('🇻🇳 Bản dịch First synthetic paragraph.',{exact:true})).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.getByRole('button',{name:'Tạm dừng đoạn 2',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Nghe đoạn 3',exact:true})).toBeVisible();
  // Browser/provider interruption is not successful completion.
  await page.evaluate(()=>{
    const utterance=(window as unknown as {fixtureUtterance:SpeechSynthesisUtterance}).fixtureUtterance;
    utterance.onerror?.({error:'interrupted'} as SpeechSynthesisErrorEvent);
  });
  await expect(page.getByTitle('Read article aloud',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Nghe đoạn 3',exact:true})).toBeVisible();
  // Retrying the same paragraph and a genuine end may advance exactly once.
  await page.getByRole('button',{name:'Nghe đoạn 2',exact:true}).click();
  await expect(page.getByRole('button',{name:'Tạm dừng đoạn 2',exact:true})).toBeVisible();
  await page.evaluate(()=>{
    const utterance=(window as unknown as {fixtureUtterance:SpeechSynthesisUtterance}).fixtureUtterance;
    utterance.onend?.({} as SpeechSynthesisEvent);
  });
  await expect(page.getByRole('button',{name:'Tạm dừng đoạn 3',exact:true})).toBeVisible();
});
