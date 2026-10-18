import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync,existsSync,mkdirSync} from 'node:fs';
import {FIXED_FORMS} from '../src/lib/learning/assessment-fixed-bank';
import {synthesizeEdge} from '../src/lib/edge-tts.server';
const manifestPath='src/lib/learning/assessment-audio-manifest.json';
const manifest=JSON.parse(readFileSync(manifestPath,'utf8'));
const passages=FIXED_FORMS.flatMap(f=>f.passages);
const hash=(v:string|Buffer)=>createHash('sha256').update(v).digest('hex');
let cursor=0,finished=0;
mkdirSync('public/audio/assessment/fixed-1',{recursive:true});
await Promise.all(Array.from({length:3},async()=>{
 while(cursor<passages.length){const p=passages[cursor++],path='public'+p.audio,scriptHash=hash(p.script),voice='en-US-EmmaNeural',rate=p.level==='A1'?.85:p.level==='A2'?.92:1;
  if(existsSync(path)&&manifest[p.id]?.scriptHash===scriptHash&&manifest[p.id]?.voice===voice&&manifest[p.id]?.rate===rate&&manifest[p.id]?.audioHash===hash(readFileSync(path))){finished++;continue}
  let ok=false;
  for(let attempt=0;attempt<3&&!ok;attempt++)try{const r=await synthesizeEdge(p.script,{voiceId:voice,speed:rate},{timeoutMs:25000});writeFileSync(path,r.audio);manifest[p.id]={scriptHash,audioHash:hash(r.audio),voice,rate};writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');ok=true;finished++;console.log(`${finished}/${passages.length} ${p.id}`)}catch(e){console.log(`retry ${p.id} ${attempt+1} ${e instanceof Error?e.name:'error'}`)}
  if(!ok)throw Error('Audio generation failed '+p.id);
 }
}));
console.log('Complete '+finished);
