import type {Page} from '@playwright/test';
export async function seedPracticeHistory(page:Page) {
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
