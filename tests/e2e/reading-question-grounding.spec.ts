import {test,expect} from '@playwright/test';
import {POST} from '../../src/app/api/reading/questions/route';
import {openCuratedReading,curatedReadings,curatedQuestionSet} from '../../src/lib/reading/curated';

test('generated question API repairs provider offset errors and quiz persists through reload',async({page})=>{
 const source=await openCuratedReading(curatedReadings()[1].id),set=await curatedQuestionSet(source);const story={...source,id:'synthetic-question-grounding',materialSource:'ai',curatedId:undefined};
 await page.addInitScript(record=>{localStorage.setItem('reading_stories',JSON.stringify([record]));localStorage.setItem(`story_${record.id}`,JSON.stringify(record))},story);
 await page.goto('/reading/practice-reading');const history=page.getByRole('button',{name:'Lịch sử Reading',exact:true});if(await history.isVisible())await history.click();await page.getByRole('button',{name:`Mở bài ${story.title}`,exact:true}).click();await expect(page.getByRole('button',{name:'Đã đọc xong',exact:true})).toBeEnabled();
 let calls=0;await page.route('**/api/reading/questions',async route=>{
  const original=globalThis.fetch;globalThis.fetch=async()=>{calls++;return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({questions:set.questions.map(q=>({...q,evidence:q.evidence.map(e=>({...e,start:e.start+2,end:e.end+2}))}))})}]}}]})};
  try{const response=await POST(new Request('http://fixture/api/reading/questions',{method:'POST',headers:{'Content-Type':'application/json','x-gemini-key':'synthetic-key','x-gemini-model':'gemini-test-model'},body:route.request().postData()}));expect(response.status).toBe(200);await route.fulfill({status:response.status,json:await response.json()})}finally{globalThis.fetch=original}
 });
 await page.getByRole('button',{name:'Hiểu bài',exact:true}).click();await page.getByRole('button',{name:'Tạo câu hỏi cho bài này',exact:true}).click();await expect(page.getByText('Câu 1/4',{exact:false})).toBeVisible();await page.getByRole('radio').first().check();await page.getByRole('button',{name:'Trả lời',exact:true}).click();await expect(page.getByText('Đáp án:',{exact:false})).toBeVisible();await page.reload();await expect(page.getByText('Câu 2/4',{exact:false})).toBeVisible();expect(calls).toBe(1);
});
