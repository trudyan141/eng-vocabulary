import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FIXED_FORMS,validateFixedBank} from '../src/lib/learning/assessment-fixed-bank';
test('all 144 authored audio files match their exact scripts and immutable byte hashes',()=>{
 assert(validateFixedBank());let count=0;
 for(const form of FIXED_FORMS)for(const passage of form.passages){const path='public'+passage.audio,bytes=readFileSync(path);assert(statSync(path).size>1000);assert.equal(createHash('sha256').update(bytes).digest('hex'),passage.audioHash);assert.equal(createHash('sha256').update(passage.script).digest('hex'),passage.scriptHash);assert(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===0xff);count++}
 assert.equal(count,144);
});
test('four distractors, stable identities, all four subskills and distinct main/followup tasks per form',()=>{
 const allIds=new Set<string>();
 for(const f of FIXED_FORMS){const tags:Record<string,number>={};for(const p of f.passages)for(const q of p.questions){assert(!allIds.has(q.id));allIds.add(q.id);tags[q.tag]=(tags[q.tag]||0)+1;assert.equal(q.options.filter(o=>o.id===q.answerOptionId).length,1)}assert.deepEqual(tags,{gist:6,detail:6,connected:6,context:6});assert.equal(new Set(f.speaking.flatMap(t=>[t.main,t.followup])).size,12)}
 assert.equal(allIds.size,288);
});

test('every listening phrase key occurs in its own script; no shared filler ending or predictable key cycle',()=>{
 const normal=(s:string)=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
 const positions=new Set<number>();
 for(const f of FIXED_FORMS){const keys:number[]=[];for(const p of f.passages){assert(!/some members still (?:prefer|offer) a different plan/i.test(p.script));for(const q of p.questions){const i=q.options.findIndex(o=>o.id===q.answerOptionId);keys.push(i);positions.add(i);if(q.tag==='connected')assert(normal(p.script).includes(normal(q.options[i].text)),q.id)}}assert(keys.some((k,i)=>i>0&&k!==((keys[i-1]+1)%4)))}
 assert.equal(positions.size,4);
});
