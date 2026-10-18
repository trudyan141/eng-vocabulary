import {expect,type Page} from '@playwright/test';
import {BANK,nextDiagnostic} from '../../src/lib/learning/diagnostic';
import {TEST_FORMS} from '../../src/lib/learning/diagnostic-forms';
import {base,type Assessment} from '../../src/lib/learning/types';
/** Explicit historical fixture: new-entry tests must use the fixed-form UI instead. */
export async function seedLegacyAssessment(page:Page,itemId?:string,options:{step?:'listening'|'speaking';replacementExerciseId?:string}={}){
 await page.goto('/skills/assessment');await expect(page.getByRole('checkbox')).toBeVisible();
 const a:Assessment={...base(),state:'draft',step:options.step||'listening',bankVersion:itemId?.split(':')[0]||TEST_FORMS[0].version,algorithmVersion:'coverage-band-2',startLevel:'B1',responses:[],currentItemId:null,speakingDraft:'',speakingFeedback:null,speakingLevel:null,profileId:null,...(options.replacementExerciseId?{replacementExerciseId:options.replacementExerciseId}:{})};
 a.currentItemId=a.step==='speaking'?null:itemId||nextDiagnostic(a)!.id;
 if(a.currentItemId&&!BANK.some(i=>i.id===a.currentItemId))throw Error('Unknown legacy fixture item');
 await page.evaluate(async a=>{const db=await new Promise<IDBDatabase>(yes=>{const r=indexedDB.open('vocabulary-app');r.onsuccess=()=>yes(r.result)});await new Promise<void>(yes=>{const tx=db.transaction('cloudEntities','readwrite');tx.objectStore('cloudEntities').put({id:JSON.stringify(['guest','skillAssessments',a.id]),scope:'guest',kind:'skillAssessments',key:a.id,value:a,revision:0,localVersion:1,deleted:false,updatedAt:Date.now()});tx.oncomplete=()=>yes()});db.close()},a);
 await page.goto(`/skills/assessment/${a.step}?assessmentId=${encodeURIComponent(a.id)}`);return a.id;
}
