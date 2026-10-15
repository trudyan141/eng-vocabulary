import {test,expect} from '@playwright/test';
test('two saved Gemini choices reach both Reading modes, Speaking and Skills without switching',async({page})=>{
 test.setTimeout(90000);let selected='';const seen:string[]=[];
 await page.route('**/api/reading/generate',r=>{expect(r.request().headers()['x-gemini-model']).toBe(selected);seen.push('reading:'+r.request().postDataJSON().mode);return r.fulfill({status:503,json:{success:false,error:'Synthetic selected-model error.'}})});
 await page.route('**/api/roleplay',r=>{expect(r.request().headers()['x-gemini-model']).toBe(selected);seen.push('speaking');return r.fulfill({status:503,json:{error:'Synthetic selected-model error.'}})});
 await page.route('**/api/skills/generate',r=>{expect(r.request().headers()['x-gemini-model']).toBe(selected);seen.push('skills');return r.fulfill({status:503,json:{error:{code:'provider',message:'Synthetic selected-model error.'}}})});
 for(const model of ['gemini-fixture-alpha','gemini-fixture-beta']){
  selected=model;await page.goto('/settings#gemini-settings');await page.getByLabel('Gemini API key',{exact:true}).fill('synthetic-global-model-key');await page.getByLabel('Model Gemini',{exact:true}).fill(model);await page.getByRole('button',{name:'Save Gemini Key',exact:true}).click();await expect(page.getByText('Gemini API key saved',{exact:true})).toBeVisible();
  await page.goto('/reading/practice-reading');for(const mode of ['Story','Conversation']){await page.getByRole('button',{name:mode,exact:true}).click();await page.getByPlaceholder('e.g., Give me a 5-minute self-help story at B2 level...').fill('Synthetic request for a short story.');await page.getByRole('button',{name:'Generate reading',exact:true}).click();await expect(page.getByText('Synthetic selected-model error.',{exact:true})).toBeVisible();}
  await page.goto('/speaking/roleplay');await page.getByRole('button',{name:'Roleplay',exact:true}).click();await page.getByLabel('Speaking scenario or questions').fill('Synthetic cafe practice at B1');await page.getByRole('button',{name:'Start speaking practice',exact:true}).click();await expect(page.getByText('Synthetic selected-model error.',{exact:false}).first()).toBeVisible();
  await page.goto('/skills/training?type=connected_speech&level=B1');await expect(page.locator('.club-error')).toContainText('Synthetic selected-model error.');
 }
 expect(seen).toEqual(['reading:story','reading:conversation','speaking','skills','reading:story','reading:conversation','speaking','skills']);
});
