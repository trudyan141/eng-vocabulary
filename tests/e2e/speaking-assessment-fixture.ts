import {expect,type Page,type Route} from '@playwright/test';
import {RUBRICS} from '../../src/lib/speaking-assessment/rubrics';
import {assessmentSummary} from '../../src/lib/speaking-assessment/scoring';
import {recapHash} from '../../src/lib/speaking-assessment/hashing';
import type {AssessmentPreset,SpeakingAssessment} from '../../src/lib/speaking-assessment/types';
export function rating(b:{subject:SpeakingAssessment['subject'];inputHash?:string},model:string,preset:AssessmentPreset):SpeakingAssessment { // Synthetic isolated browser fixture.
 return {version:'speaking-assessment-1',resultId:crypto.randomUUID(),subject:b.subject,inputHash:b.inputHash||'a'.repeat(64),preset,rubricVersion:RUBRICS[preset].version,source:preset==='content'?'text':'audio',model,assessedAt:Date.now(),quality:'usable',criteria:Object.keys(RUBRICS[preset].weights).map(id=>({id,score:70,positive:'Diễn đạt ý rõ.',advice:'Chú ý chủ ngữ và động từ. '.repeat(8),practice:'Nói lại hai câu ngắn.',corrections:id==='grammar'?[{original:'My brother grow flowers every weekend and it make our garden colorful',corrected:'My brother grows flowers every weekend, making our garden more colorful.',explanation:'Dùng danh động từ làm chủ ngữ và chia động từ số ít.'}]:[]})),overallScore:70,estimatedLevel:['dialogue','ipa','scripted'].includes(preset)?null:'B1',strength:'Bạn truyền đạt được ý chính.',priorities:[{criterionId:Object.keys(RUBRICS[preset].weights)[0],action:'Luyện lại câu ngắn rồi nghe bản thu.'}],rewrite:preset==='ipa'?null:'My brother grows flowers every weekend, making our garden more colorful.'};
}
export async function setupKey(page:Page){
 await page.route('**/api/cloud/session',r=>r.fulfill({json:{configured:false,user:null}}));
 await page.goto('/settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-speaking-key');await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();
}
export async function fulfillRating(r:Route,preset?:AssessmentPreset){const b=r.request().postDataJSON(),model=r.request().headers()['x-gemini-model'];const a=rating(b,model,preset||(b.source==='audio'?'productive':'content'));return r.fulfill({json:{assessment:a,data:{assessment:a,score:a.overallScore,feedback:a.strength,contextWords:[]}}});}
export async function fulfillRecap(r:Route){const b=r.request().postDataJSON();return r.fulfill({json:{recap:{version:'speaking-assessment-1',inputHash:await recapHash(b.results),model:r.request().headers()['x-gemini-model'],assessedAt:Date.now(),groups:assessmentSummary(b.results),estimatedLevel:'B1',strength:'Tổng hợp toàn bộ lượt luyện.',priorities:[{criterionId:'grammar',action:'Luyện chia động từ trong câu ngắn.'}]}}});}
export async function inspectSizes(page:Page){
 const originalViewport=page.viewportSize();
 await expect(page.locator('.floating-pami')).toBeHidden();
 for(const width of [320,390,430,768,1280])for(const theme of ['sunshine','sakura','mint','night'])for(const zoom of ['1','2']){
  await page.setViewportSize({width,height:900});await page.evaluate(({theme,zoom})=>{document.documentElement.dataset.palette=theme==='night'?'sunshine':theme;document.documentElement.dataset.theme=theme==='night'?'dark':'light';document.documentElement.style.zoom=zoom},{theme,zoom});
  const dialog=page.getByRole('dialog');
  if(await dialog.count())await expect.poll(()=>dialog.evaluate(el=>{const r=el.getBoundingClientRect();return el.scrollWidth<=el.clientWidth+1&&r.left>=0&&r.right<=(visualViewport?.width??innerWidth)+1&&r.bottom<=(visualViewport?.height??innerHeight)+1}),{message:`popup ${width}/${theme}/${zoom}`}).toBe(true);
  else {
   const overflow=await page.evaluate(()=>({fits:document.documentElement.scrollWidth<=innerWidth+1,nodes:[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).slice(-12).map(el=>({tag:el.tagName,class:el.getAttribute('class'),width:el.getBoundingClientRect().width,right:el.getBoundingClientRect().right}))}));
   expect(overflow.fits,`${width}/${theme}/${zoom} ${JSON.stringify(overflow.nodes)}`).toBe(true);
  }
  for(const box of await page.locator('.sa-result,.sa-group').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().width).map(n=>({overflow:n.scrollWidth>n.clientWidth+1}))))expect(box.overflow).toBe(false);
 }
 await page.evaluate(()=>{document.documentElement.style.zoom='1'});
 if(originalViewport)await page.setViewportSize(originalViewport);
}
