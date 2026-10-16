import { test, expect, type Page } from '@playwright/test';
async function seed(page:Page) {
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('ui-parity-fixture'))return;
    sessionStorage.setItem('ui-parity-fixture','1');
    const reading=[],dictation=[];
    for(let n=0;n<12;n++){
      const story={id:`ui-reading-${n}`,title:`Chuyến đi ${n}`,cefrLevel:n%2?'B1':'A2',duration:3,createdAt:`2026-10-${String(16-n).padStart(2,'0')}T00:00:00Z`,mode:n%2?'conversation':'story',content:'A synthetic journey.\n\nWe travel by train.',vocabularyWords:[],conversationLines:n%2?[{speaker:'Alex',text:'We travel by train.',gender:'male'}]:undefined};
      reading.push({...story,progress:n%3===0?100:30,isRead:n%3===0});localStorage.setItem(`story_${story.id}`,JSON.stringify(story));
      const item={id:`ui-dictation-${n}`,videoId:'synthetic001',title:`Listening ${n}`,url:'https://www.youtube.com/watch?v=synthetic001',level:n%2?'Intermediate':'Beginner',duration:3,totalSegments:2,completedSegments:n%3===0?2:0,progress:n%3===0?100:0,createdAt:story.createdAt};
      dictation.push(item);localStorage.setItem(`dictation_sessions_${item.id}`,JSON.stringify({...item,totalDuration:3,segments:[{id:1,text:'Hello world.',start:0,duration:2},{id:2,text:'A quiet morning.',start:2,duration:2}],completedSegments:n%3===0?[1,2]:[]}));
    }
    localStorage.setItem('reading_stories',JSON.stringify(reading));localStorage.setItem('dictation_history',JSON.stringify(dictation));
  });
  await page.route('**/www.youtube.com/**',r=>r.abort());
  await page.route('**/www.youtube.com/iframe_api',r=>r.abort());
}
async function rail(page:Page,name:string) {
  const sidebar=page.getByRole('region',{name:`${name} history`,exact:true});
  if(!await sidebar.isVisible())await page.getByRole('button',{name:`Lịch sử ${name}`,exact:true}).click();
  return sidebar;
}
for(const [name,route] of [['Reading','/reading/practice-reading'],['Dictation','/listening/daily-dictation']]){
  test(`${name} history filters, paginates, opens and deletes saved lessons`,async({page},info)=>{
    await seed(page);await page.goto(route);let history=await rail(page,name);
    await expect(history.locator('.practice-history-results>li')).toHaveCount(8);
    await history.getByRole('button',{name:'Trang sau'}).click();await expect(history.locator('.practice-history-results>li')).toHaveCount(4);
    await history.locator('summary').click();await history.getByRole('searchbox').fill(name==='Reading'?'chuyen di 11':'Listening 11');await expect(history.locator('.practice-history-results>li')).toHaveCount(1);
    await history.getByLabel('Cấp độ',{exact:true}).selectOption(name==='Reading'?'A2':'Beginner');await expect(history.getByRole('heading',{name:'Không tìm thấy bài phù hợp'})).toBeVisible();
    await history.getByRole('button',{name:'Xóa bộ lọc'}).click();await history.getByLabel('Tiến trình',{exact:true}).selectOption('complete');await expect(history.locator('.practice-history-results>li')).toHaveCount(4);
    if(name==='Reading'){await history.getByLabel('Dạng bài',{exact:true}).selectOption('conversation');await expect(history.locator('.practice-history-results>li')).toHaveCount(2);await history.getByLabel('Dạng bài',{exact:true}).selectOption('all')}
    await history.getByLabel('Tiến trình',{exact:true}).selectOption('all');await history.getByRole('searchbox').fill(name==='Reading'?'chuyen di 11':'Listening 11');
    await history.getByRole('button',{name:/Mở bài/}).click();await expect(page.locator('.practice-workspace')).toHaveAttribute('data-active','true');
    if(name==='Dictation'){
      await page.getByLabel('Your dictation answer').fill('Hello world.');await page.getByRole('button',{name:'Full Transcript',exact:true}).click();await expect(page.getByRole('button',{name:'Nghe đoạn 1'})).toBeVisible();await page.getByRole('button',{name:'Dictation',exact:true}).click();await expect(page.getByLabel('Your dictation answer')).toHaveValue('Hello world.');
    }else await expect(page.getByRole('heading',{name:'Chuyến đi 11',exact:true})).toBeVisible();
    for(const width of [320,390,430,768,1280])for(const palette of ['sunshine','sakura','mint','night']){await page.setViewportSize({width,height:844});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);expect(await page.locator('.practice-workspace-main').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);}
    await page.screenshot({path:test.info().outputPath(`${name}-active-night.png`)});
    await page.getByRole('button',{name:`Lịch sử ${name}`,exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:`Lịch sử ${name}`,exact:true})).toBeFocused();
    await page.getByRole('button',{name:'Chọn bài luyện',exact:true}).click();history=await rail(page,name);
    page.once('dialog',d=>d.accept());await history.getByRole('button',{name:/Xóa bài/}).first().click();await expect(history.getByRole('heading',{name:'Không tìm thấy bài phù hợp'})).toBeVisible();
    expect(await page.evaluate(name=>localStorage.getItem(name==='Reading'?'story_ui-reading-11':'dictation_sessions_ui-dictation-11'),name)).toBeNull();
    await page.screenshot({path:test.info().outputPath(`${name}-${info.project.name}.png`)});
  });
  test(`${name} responsive themes, drawer focus, loading and error`,async({page})=>{
    await seed(page);await page.goto(route);
    for(const width of [320,390,430,768,1280])for(const palette of ['sunshine','sakura','mint','night']){
      await page.setViewportSize({width,height:844});await page.evaluate(p=>{document.documentElement.dataset.palette=p==='night'?'sunshine':p;document.documentElement.dataset.theme=p==='night'?'dark':'light'},palette);
      await expect(page.locator('h1')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      expect(await page.locator('.practice-workspace-main').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
    }
    await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:`Lịch sử ${name}`,exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.practice-workspace-main')).toHaveAttribute('inert','');await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:`Lịch sử ${name}`,exact:true})).toBeFocused();
    await page.goto('/settings');await page.getByRole('button',{name:'Dark',exact:true}).click();await expect(page.getByRole('button',{name:'Dark',exact:true})).toHaveAttribute('aria-pressed','true');await page.goto(route);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.practice-workspace')).toHaveCSS('color','rgb(255, 247, 255)');
    await page.emulateMedia({reducedMotion:'reduce'});await page.screenshot({path:test.info().outputPath(`${name}-night-mobile.png`)});
    if(name==='Dictation'){
      await page.route('**/api/youtube/transcript?**',async r=>{await new Promise(resolve=>setTimeout(resolve,250));await r.fulfill({status:502,json:{error:'Synthetic unavailable'}})});
      await page.getByLabel('YouTube video URL').fill('https://www.youtube.com/watch?v=synthetic001');await page.getByRole('button',{name:'Load',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Đang tải phụ đề'})).toBeVisible();await expect(page.locator('.practice-notice[role=alert]')).toContainText('Synthetic unavailable');await expect(page.getByLabel('YouTube video URL')).toHaveValue('https://www.youtube.com/watch?v=synthetic001');
    }
  });
}

test('pending Dictation transcript cannot replace a selected saved lesson',async({page})=>{
  await seed(page);await page.goto('/listening/daily-dictation');
  let release:()=>void=()=>{};const gate=new Promise<void>(resolve=>{release=resolve});
  await page.route('**/api/youtube/transcript?**',async route=>{await gate;await route.fulfill({json:{videoId:'delayed0001',title:'Late fixture',segments:[{id:1,text:'Late response.',start:0,duration:2}]}}).catch(()=>{})});
  await page.getByLabel('YouTube video URL').fill('https://www.youtube.com/watch?v=delayed0001');await page.getByRole('button',{name:'Load',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Đang tải phụ đề'})).toBeVisible();
  const history=await rail(page,'Dictation');await history.getByRole('button',{name:'Mở bài Listening 0',exact:true}).click();release();
  await expect(page.getByRole('heading',{name:'Listening 0',exact:true})).toBeVisible();await page.waitForTimeout(300);await expect(page.getByRole('heading',{name:'Late fixture',exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dictation_history')!).length)).toBe(12);
});

for(const format of ['story','conversation'] as const)test(`long ${format} reading scrolls to its final paragraph`,async({page})=>{
  await page.addInitScript(format=>{const lines=Array.from({length:50},(_,i)=>({speaker:i%2?'Alex':'Sam',gender:i%2?'male':'female',text:i===49?'Final paragraph of the synthetic reading.':`Paragraph ${i+1}. We took a long journey through the countryside and learned something useful along the way.`}));const story={id:'long-scroll',title:'Long synthetic reading',cefrLevel:'B1',duration:5,mode:format,createdAt:'2026-10-16T00:00:00Z',content:lines.map(l=>l.text).join('\n\n'),conversationLines:format==='conversation'?lines:undefined,vocabularyWords:[],imageUrl:'/brand/news-placeholder.svg'};localStorage.setItem('reading_stories',JSON.stringify([story]));localStorage.setItem('story_long-scroll',JSON.stringify(story))},format);
  await page.goto('/reading/practice-reading');const history=await rail(page,'Reading');await history.getByRole('button',{name:'Mở bài Long synthetic reading',exact:true}).click();await expect(page.locator('.reader-content')).toBeVisible();
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:600});const main=page.locator('.practice-workspace-main');
    const geometry=await main.evaluate(e=>({h:e.clientHeight,sh:e.scrollHeight,shell:e.parentElement!.clientHeight}));expect(geometry.h).toBeLessThanOrEqual(geometry.shell);expect(geometry.sh).toBeGreaterThan(geometry.h);
    await main.evaluate(e=>{e.scrollTop=0});const box=(await main.boundingBox())!;await page.mouse.move(box.x+box.width/2,Math.min(box.y+box.height-40,500));await page.mouse.wheel(0,900);await expect.poll(()=>main.evaluate(e=>e.scrollTop)).toBeGreaterThan(100);
    await main.evaluate(e=>{e.scrollTop=e.scrollHeight});await expect(page.getByText('Final paragraph of the synthetic reading.',{exact:false}).last()).toBeInViewport();
  }
});

test('Dictation video uses the full workspace and long transcript scrolls independently',async({page})=>{
  await page.addInitScript(()=>{const segments=Array.from({length:70},(_,i)=>({id:i,text:`Transcript segment ${i+1}. A synthetic journey through the countryside.`,start:i*3,duration:3}));const item={id:'long-dictation',videoId:'synthetic001',title:'Long synthetic dictation',level:'Intermediate',duration:4,totalSegments:70,completedSegments:0,progress:0,createdAt:'2026-10-16T00:00:00Z',url:'https://www.youtube.com/watch?v=synthetic001'};localStorage.setItem('dictation_history',JSON.stringify([item]));localStorage.setItem('dictation_sessions_long-dictation',JSON.stringify({...item,segments,completedSegments:[]}))});await page.route('**/www.youtube.com/**',r=>r.abort());
  await page.goto('/listening/daily-dictation');const history=await rail(page,'Dictation');await history.getByRole('button',{name:'Mở bài Long synthetic dictation',exact:true}).click();
  for(const width of [390,768,1280]){await page.setViewportSize({width,height:600});const main=page.locator('.practice-workspace-main');expect(await main.evaluate(e=>e.clientHeight<=e.parentElement!.clientHeight)).toBe(true);if(width===1280){const size=(await page.locator('.dictation-video-frame').boundingBox())!;expect(size.width).toBeGreaterThan(550);expect(size.height).toBeGreaterThan(300)}else{await main.evaluate(e=>e.scrollTo(0,e.scrollHeight));await expect(page.getByRole('button',{name:'Check',exact:true})).toBeInViewport()}await main.evaluate(e=>{e.scrollTop=0})}
  await page.getByRole('button',{name:'Full Transcript',exact:true}).click();const transcript=page.locator('.dictation-transcript');await transcript.hover();await page.mouse.wheel(0,600);await expect.poll(()=>transcript.evaluate(e=>e.scrollTop)).toBeGreaterThan(100);await transcript.evaluate(e=>{e.scrollTop=e.scrollHeight});await expect(page.getByRole('button',{name:'Nghe đoạn 70',exact:true})).toBeInViewport();
});
