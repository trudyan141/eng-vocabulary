import 'fake-indexeddb/auto';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {exerciseSkill,practiceProfile,standalone} from '../src/lib/learning/curriculum';
import {EXERCISE_TYPES,LEVELS,base,type Exercise} from '../src/lib/learning/types';
import {curatedContent} from '../src/lib/learning/curated';import {assertContent} from '../src/lib/learning/schema';
test('quick practice uses independent speaking/listening bands; explicit level creates a distinct saved identity',async()=>{
 await practiceProfile('B2','A1');
 assert.equal((await standalone('dictation_pro')).difficulty,'B2');
 assert.equal((await standalone('shadow_master')).difficulty,'A1');
 const selected=await standalone('shadow_master','C1');assert.equal(selected.difficulty,'C1');
 assert.notEqual(selected.id,(await standalone('shadow_master')).id);
 assert.equal(exerciseSkill('sentence_builder'),'speaking');
});
test('all nine curated tasks have actual differentiated language across six bands and valid content',()=>{
 for(const type of EXERCISE_TYPES){const scripts=new Set<string>();for(const difficulty of LEVELS){
  const e:Exercise={...base(`fixture-${type}-${difficulty}`),type,difficulty,profileRevisionId:'p',roadmapId:null,revisionId:null,dayId:null,title:'fixture',topic:'learning',target:'context',words:[],wordIds:[],minutes:10,specVersion:2};
  const content=curatedContent(e);assertContent(content,e);scripts.add(content.items[0].script);
 }assert.equal(scripts.size,6,`${type} must not reuse one script for A2-C2`)}
});
