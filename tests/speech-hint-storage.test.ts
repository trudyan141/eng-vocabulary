import 'fake-indexeddb/auto';
import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {deleteDB} from 'idb';
import {closeDB} from '../src/services/storage';
import {getRecord,putRecord,saveCheckpoint,restartCheckpoint,exportSkills} from '../src/lib/learning/repository';
import {assertSkillsBackup,assertStored} from '../src/lib/learning/schema';
import {base,type Exercise,type Profile,type SpeechModel} from '../src/lib/learning/types';
import {speechModelKey} from '../src/lib/learning/speech-hint';
import {curatedContent} from '../src/lib/learning/curated';
import {encodeLearning,decodeLearning,mergeSkills} from '../src/lib/learning/backup';
import {withoutCredentials} from '../src/lib/backup';
beforeEach(async()=>{closeDB();await deleteDB('vocabulary-app')});
const sample='Last month, I made a plan to practice English every day. A helpful friend joined me after school. We told short stories and learned from our mistakes. After a few weeks, I felt more confident about speaking to new people.';
async function fixture(){
 const e:Exercise={...base('hint-exercise'),roadmapId:null,revisionId:null,dayId:null,profileRevisionId:'p',type:'vocab_activator',difficulty:'B1',minutes:15,title:'Practice',topic:'learning',target:'context',wordIds:[],words:['plan','practice','helpful','confident'],specVersion:1};
 const p:Profile={...base('p'),assessmentId:null,listening:null,speaking:'B1',subscores:{},source:'practice',confidence:'unverified',acoustic:{pronunciation:null,fluency:null},targetListening:'B1',targetSpeaking:'B1'};
 const content=curatedContent(e),item=content.items[0];assert(item.kind==='speech');
 await putRecord('skillProfiles',p);await putRecord('skillExercises',e);await putRecord('skillContents',content);
 const cp=await saveCheckpoint({...base(`session:${e.id}`),exerciseId:e.id,contentKey:content.id,attemptId:'hint-attempt',cursor:0,draft:'Preserved submitted draft.',choice:null,answers:[],activeMs:1000,epoch:0,completed:false,hints:[]});
 const model:SpeechModel={version:'speech-model-2',sample,taskKey:await speechModelKey(e,item),level:e.difficulty,source:'ai',model:'gemini-hint-fixture',createdAt:Date.now()};
 return {e,item,content,cp,model};
}
test('dedicated model persists over DB reopen and restart without changing original script or learner answer',async()=>{
 const {cp,model,item,content}=await fixture();let saved=await saveCheckpoint({...cp,hints:[item.id],speechModels:{[item.id]:model}});
 closeDB();const reloaded=await getRecord('skillCheckpoints',cp.id);assert.deepEqual(reloaded?.speechModels?.[item.id],model);assert.equal(reloaded?.draft,cp.draft);assert.deepEqual((await getRecord('skillContents',content.id))?.items,content.items);
 saved=await saveCheckpoint({...saved,completed:true});const restarted=await restartCheckpoint(saved);assert.deepEqual(restarted.speechModels?.[item.id],model);assert.equal(restarted.draft,'');
});
test('model fingerprint changes with prompt, target words and level; malformed/Vietnamese model cache is rejected',async()=>{
 const {cp,model,item,e}=await fixture();for(const key of [await speechModelKey({...e,difficulty:'B2'},item),await speechModelKey(e,{...item,prompt:'Another topic.'}),await speechModelKey(e,{...item,targetWords:['another']})])assert.notEqual(key,model.taskKey);
 for(const bad of [{...model,version:'old-model'},{...model,taskKey:'wrong'},{...model,sample:'Hãy chia sẻ câu chuyện vui bằng tiếng Anh. Nhớ dùng các từ: plan, practice, helpful, confident.'}])assert.throws(()=>assertStored('skillCheckpoints',{...cp,speechModels:{[item.id]:bad}}));
});
test('backup roundtrip and repeated import retain saved model metadata without credentials or schema upgrade',async()=>{
 const {cp,model,item}=await fixture();await saveCheckpoint({...cp,speechModels:{[item.id]:model}});
 const payload=withoutCredentials(decodeLearning(await encodeLearning(await exportSkills())));assertSkillsBackup(payload);assert.deepEqual(payload.skillCheckpoints[0].speechModels?.[item.id],model);
 closeDB();await deleteDB('vocabulary-app');await mergeSkills(payload);await mergeSkills(payload);assert.deepEqual((await getRecord('skillCheckpoints',cp.id))?.speechModels?.[item.id],model);
});
test('stale checkpoint cannot overwrite saved model and old checkpoints without model metadata remain valid',async()=>{
 const {cp,model,item}=await fixture();assertStored('skillCheckpoints',cp);await saveCheckpoint({...cp,speechModels:{[item.id]:model}});await assert.rejects(saveCheckpoint({...cp,speechModels:{}}),/tab/);assert.deepEqual((await getRecord('skillCheckpoints',cp.id))?.speechModels?.[item.id],model);
});
