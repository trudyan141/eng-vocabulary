import {test} from 'node:test';
import assert from 'node:assert/strict';
import {countLearningResources} from '../src/lib/cloud/resource-count';
import type {CloudEntity} from '../src/lib/cloud/types';
const row=(kind:string,key:string,value:unknown={id:key}):CloudEntity=>({id:JSON.stringify(['guest',kind,key]),scope:'guest',kind,key,value,revision:0,deleted:false,localVersion:1,updatedAt:1});
test('300 activity events plus one news article count as one learning resource',()=>{
 const rows=Array.from({length:300},(_,n)=>row('events',`e-${n}`));rows.push(row('news','article',{id:'article',url:'https://example.com/news'}));assert.equal(countLearningResources(rows),1);
});
test('counts unique materials and sessions, excluding lists, settings, sidecars and deleted lessons',()=>{
 const rows=[row('local','story_s',{id:'s'}),row('local','reading_story_s',{id:'s'}),row('readingLearning','s'),row('local','roleplay_session_p',{id:'p'}),row('local','roleplay_session',{id:'p'}),row('local','dictation_sessions_d',{id:'d'}),row('practice','writing:w'),row('practice','cloze:news'),row('skillExercises','exercise'),row('skillAttempts','attempt'),row('local','custom_news_sources',[]),row('local','reading_stories',[]),row('settings','app-settings'),row('news','old',{id:'old',url:'https://example.com/news'}),row('news','new',{id:'new',url:'https://example.com/news'})];
 assert.equal(countLearningResources(rows),6);
 rows[2]=row('readingLearning','s',{id:'s',deletedAt:1});rows.push(row('local','speaking_deleted_p'),row('local','dictation_deleted_d'));assert.equal(countLearningResources(rows),3);
});
