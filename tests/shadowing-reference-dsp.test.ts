import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {createRequire} from 'node:module';
import {shadowSourceDecision,type ShadowSourceCheck} from '../src/lib/shadowing/capture-policy';
const require=createRequire(import.meta.url),root='public/audio/shadow-aec/';
const createRuntime=require('../public/audio/shadow-aec/tflite_web_api_cc_simd.js');
const workerSource=readFileSync('public/audio/shadow-aec/capture-worker.js','utf8');
async function worker(compare=false){
 const messages:{type:string;wav?:ArrayBuffer;sourceCheck?:{micCoherence:number;residualCoherence:number;residualRmsDbfs:number;renderFrames:number};comparison?:{microphone:ArrayBuffer;reference:ArrayBuffer}}[]=[],port={onmessage:null as unknown as (event:{data:unknown})=>void,start(){},postMessage(){}};
 const self={onmessage:null as unknown as (event:{data:unknown})=>Promise<void>,postMessage:(data:typeof messages[number])=>messages.push(data)};
 const vm=createContext({self:{...self,location:{href:'http://localhost/audio/shadow-aec/capture-worker.js'}},URL,fetch:async(url:URL)=>new Response(readFileSync(root+url.pathname.split('/').at(-1))),tflite_web_api_ModuleFactory:()=>createRuntime({wasmBinary:readFileSync(root+'tflite_web_api_cc_simd.wasm'),print(){},printErr(){}}),importScripts(){},Float32Array,Float64Array,Uint8Array,ArrayBuffer,DataView,Math,Number});
 runInContext(readFileSync(root+'fft-4.0.4.js','utf8'),vm);runInContext(readFileSync(root+'dtln-processor.js','utf8'),vm);runInContext(readFileSync(root+'source-check.js','utf8'),vm);runInContext(workerSource,vm);
 const host=runInContext('self',vm);
 await host.onmessage({data:{type:'init',port,compare}});assert.equal(messages[0].type,'ready');return {messages,send:(data:unknown)=>port.onmessage({data})};
}
function speech(name:string){const b=readFileSync(`tests/fixtures/shadowing-synthetic/${name}.wav`);return Float32Array.from({length:(b.length-44)/2*3},(_,i)=>b.readInt16LE(44+Math.floor(i/3)*2)/32768)}
function preservation(out:Float32Array,target:Float32Array,start:number,end:number){
 let best={correlation:-1,gain:0,lag:0};
 for(let lag=0;lag<800;lag++){let dot=0,a=0,b=0;for(let i=start*16000;i<end*16000;i+=4){const v=target[(i-lag)*3]||0;dot+=out[i]*v;a+=out[i]**2;b+=v*v}const correlation=dot/Math.sqrt(a*b);if(correlation>best.correlation)best={correlation,gain:dot/b,lag}}
 return best;
}
function filteredTarget(input:Float32Array){
 const vm=createContext({Float32Array,Float64Array,Math});runInContext(readFileSync(root+'dtln-processor.js','utf8'),vm);
 const decimator=runInContext('new ShadowDecimator()',vm),result=new Float32Array(input.length);
 for(let at=0;at<input.length;at+=480){const [out]=decimator.process(input.subarray(at,at+480),new Float32Array(480));for(let i=0;i<out.length;i++)result.fill(out[i],at+i*3,at+i*3+3)}return result;
}
test('same-sentence simultaneous synthetic voices preserve the learner from the first phrase through the end',async()=>{
 const w=await worker(),source=speech('reference'),voice=speech('learner'),n=48000*6,far=new Float32Array(n),near=new Float32Array(n),mic=new Float32Array(n);
 for(let i=0;i<n;i++){far[i]=(source[i]||0)*.35;near[i]=(voice[i-4800]||0)*.7;mic[i]=near[i]+.65*(far[i-3840]||0)+.2*(far[i-4608]||0)}
 w.send({type:'begin'});for(let i=0;i<n;i+=480)w.send({type:'frame',seq:i/480,far:far.subarray(i,i+480),near:mic.subarray(i,i+480)});w.send({type:'finish'});
 const result=w.messages.at(-1)!;assert.equal(result.type,'finished');const view=new DataView(result.wav!),out=Float32Array.from({length:n/3},(_,i)=>view.getInt16(44+i*2,true)/32768);
 assert.ok(result.sourceCheck!.micCoherence<.85);assert.ok(result.sourceCheck!.residualCoherence<.35);assert.ok(result.sourceCheck!.renderFrames>=12);
 for(const [start,end] of [[1,3],[3,5]]){const m=preservation(out,near,start,end);assert.ok(m.correlation>.93,`learner correlation ${start}–${end}s: ${m.correlation}`);assert.ok(m.gain>.85&&m.gain<1.1,`learner gain: ${m.gain}`);
  let rawError=0,error=0;for(let i=start*16000;i<end*16000;i++){rawError+=(mic[i*3]-near[i*3])**2;error+=(out[i]-(near[(i-m.lag)*3]||0))**2}assert.ok(10*Math.log10(rawError/error)>4,'reduce echo without erasing the learner');
 }
});
test('isolated synthetic speech remains clear and model-only speech is attenuated',async()=>{
 for(const solo of [true,false]){
  const w=await worker(),source=speech(solo?'learner':'reference'),n=source.length,mic=new Float32Array(n),far=new Float32Array(n);
  for(let i=0;i<n;i++){far[i]=solo?0:source[i]*.35;mic[i]=solo?source[i]*.7:.65*(far[i-3840]||0)+.2*(far[i-4608]||0)}
  w.send({type:'begin'});for(let i=0;i<n;i+=480)w.send({type:'frame',seq:i,near:mic.subarray(i,i+480),far:far.subarray(i,i+480)});w.send({type:'finish'});
  const view=new DataView(w.messages.at(-1)!.wav!),out=Float32Array.from({length:n/3},(_,i)=>view.getInt16(44+i*2,true)/32768);
  // Compare like sample bandwidths: intentional anti-aliasing of held16k
  // fixture edges is not recurrent-model distortion. FIR itself is tested below.
  if(solo){const m=preservation(out,filteredTarget(mic),1,5);assert.ok(m.correlation>.99,JSON.stringify(m));assert.ok(m.gain>.95&&m.gain<1.05,JSON.stringify(m))}
  else{let input=0,output=0;for(let i=16000;i<80000;i++){input+=mic[i*3]**2;output+=out[i]**2}assert.ok(10*Math.log10(input/output)>18);assert.ok(w.messages.at(-1)!.sourceCheck!.micCoherence>=.9)}
 }
});
test('48k resampling rejects out-of-band speaker energy instead of aliasing it into speech',()=>{
 const vm=createContext({Float32Array,Float64Array,Math});runInContext(readFileSync(root+'dtln-processor.js','utf8'),vm);
 const amplitudes=[];for(const hz of [2000,10000]){
  const decimator=runInContext('new ShadowDecimator()',vm);let sum=0,count=0;
  for(let frame=0;frame<100;frame++){const input=Float32Array.from({length:480},(_,i)=>.2*Math.sin(2*Math.PI*hz*(frame*480+i)/48000)),[out]=decimator.process(input,input);if(frame>10)for(const value of out){sum+=value*value;count++}}
  amplitudes.push(Math.sqrt(sum/count));
 }
 assert.ok(amplitudes[0]>.13);assert.ok(20*Math.log10(amplitudes[0]/amplitudes[1])>50);
});
for(const kind of ['echo-noise','echo-loud-noise','echo-distortion','echo-changing-delay','quiet-learner'])test(`actual DSP source observation distinguishes ${kind} before grading`,async()=>{
 const w=await worker(),source=speech('reference'),voice=speech('learner'),n=source.length,far=new Float32Array(n),mic=new Float32Array(n);let seed=73;
 for(let i=0;i<n;i++){far[i]=source[i]*.35;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const delay=kind==='echo-changing-delay'&&i>n/2?6000:3840,echo=.65*(far[i-delay]||0)+.2*(far[i-delay-768]||0);mic[i]=(kind==='echo-distortion'?Math.tanh(echo*5)/5:echo)+(kind==='echo-noise'?.005*(seed/2147483648-1):kind==='echo-loud-noise'?.05*(seed/2147483648-1):0)+(kind==='quiet-learner'?(voice[i-4800]||0)*.15:0)}
 w.send({type:'begin'});for(let i=0;i<n;i+=480)w.send({type:'frame',seq:i,far:far.subarray(i,i+480),near:mic.subarray(i,i+480)});w.send({type:'finish'});
 const result=w.messages.at(-1)!;assert.equal(result.type,'finished');const sourceCheck=result.sourceCheck as ShadowSourceCheck;
 const decision=shadowSourceDecision({mode:'shadow',captureMode:'speaker',sourceCheck});if(kind==='quiet-learner')assert.equal(decision,'eligible',JSON.stringify(sourceCheck));else assert.notEqual(decision,'eligible',JSON.stringify(sourceCheck));
});
test('opt-in comparison retains aligned mic and exact reference only during the diagnostic take',async()=>{
 for(const compare of [false,true]){
  const w=await worker(compare),near=new Float32Array(480).fill(.2),far=new Float32Array(480).fill(.1);
  // Warm-up must not be exposed as part of the comparison.
  w.send({type:'frame',seq:1,near:new Float32Array(480).fill(.8),far:new Float32Array(480).fill(.7)});
  w.send({type:'begin'});w.send({type:'frame',seq:2,near,far});w.send({type:'frame',seq:3,near,far});w.send({type:'finish'});
  const result=w.messages.at(-1)!;assert.equal(result.type,'finished');assert.equal(result.wav!.byteLength,44+320*2);
  if(!compare){assert.equal(result.comparison,undefined);continue}
  assert.ok(result.comparison);for(const [key,value] of [['microphone',.2],['reference',.1]] as const){
   const v:DataView=new DataView(result.comparison[key]);assert.equal(v.getUint32(24,true),48000);assert.equal(v.byteLength,44+960*2);
   for(let at=44;at<v.byteLength;at+=2)assert.ok(Math.abs(v.getInt16(at,true)/32768-value)<.0001);
  }
 }
});
test('diagnostic PCM is bounded to 30 seconds and discarded on limit failure',async()=>{
 const w=await worker(true),frame=new Float32Array(480);w.send({type:'begin'});
 for(let i=0;i<=3000;i++)w.send({type:'frame',seq:i,near:frame,far:frame});
 assert.equal(w.messages.at(-1)!.type,'error');w.send({type:'finish'});assert.ok(!w.messages.some(m=>m.type==='finished'));
});
function fixture(delay=3840){
 const sr=48000,n=sr*12,far=new Float32Array(n),near=new Float32Array(n),mic=new Float32Array(n);let seed=173,r=0;
 for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const t=i/sr;r=.9*r+.1*(seed/2147483648-1);far[i]=r*.7*(.35+.65*Math.sin(t*9)**2);near[i]=t>4&&t<8||t>9?.07*(Math.sin(2*Math.PI*173*t)+.45*Math.sin(2*Math.PI*346*t)+.2*Math.sin(2*Math.PI*519*t))*(.3+.7*Math.sin(t*13)**2):0;mic[i]=near[i]+.6*(far[i-delay]||0)+.12*(far[i-delay-288]||0);}
 return {far,near,mic};
}
for(const delay of [1920,3840])test(`actual worker suppresses sustained echo and preserves middle/end double talk (${delay/48}ms room delay)`,async()=>{
 const w=await worker(),f=fixture(delay);w.send({type:'begin'});
 for(let i=0;i<f.far.length;i+=480)w.send({type:'frame',seq:i/480+1,far:f.far.subarray(i,i+480),near:f.mic.subarray(i,i+480)});
 w.send({type:'finish'});const result=w.messages.at(-1)!;assert.equal(result.type,'finished');const view=new DataView(result.wav!),length=(view.byteLength-44)/2;
 assert.equal(view.getUint32(24,true),16000);assert.equal(length,16000*12);const out=Float32Array.from({length},(_,i)=>view.getInt16(44+i*2,true)/32768);
 let inputEcho=0,outputEcho=0;for(let i=16000*2;i<16000*4;i++){inputEcho+=f.mic[i*3]**2;outputEcho+=out[i]**2}assert.ok(10*Math.log10(inputEcho/outputEcho)>12,'model-only echo attenuates throughout far-end speech');
 for(const [start,end] of [[5,7],[10,11]]){
  let best=0;for(let lag=0;lag<400;lag++){let dot=0,a=0,b=0;for(let i=start*16000;i<end*16000;i+=4){const near=f.near[i*3-lag*3]||0;dot+=out[i]*near;a+=out[i]**2;b+=near**2}best=Math.max(best,dot/Math.sqrt(a*b))}assert.ok(best>.8,`learner preserved at seconds${start}–${end}, corr=${best}`);
 }
});
test('worker without render reference keeps microphone speech rather than treating all audio as echo',async()=>{
 const w=await worker(),f=fixture();w.send({type:'begin'});for(let i=0;i<f.near.length;i+=480)w.send({type:'frame',seq:i,far:new Float32Array(480),near:f.near.subarray(i,i+480)});w.send({type:'finish'});const v=new DataView(w.messages.at(-1)!.wav!);let energy=0;for(let i=44;i<v.byteLength;i+=2)energy+=v.getInt16(i,true)**2;assert.ok(energy>1e8);
});

test('served model/runtime distribution matches the pinned asset manifest and includes licenses',async()=>{
 const {createHash}=await import('node:crypto');const hash=(path:string)=>createHash('sha256').update(readFileSync(path)).digest('hex');
 const manifest=JSON.parse(readFileSync(root+'assets.json','utf8'));for(const [file,sha] of Object.entries(manifest.files))assert.equal(hash(root+file),sha);
 for(const name of ['DTLN','TFLite','DTLN-web','FFT'])assert.ok(readFileSync(root+`LICENSE-${name}.txt`,'utf8').includes('Copyright'));
});
test('partial DTLN hops flush to the exact input duration and reject non-finite microphone frames',async()=>{
 for(const count of [1,2,3,4,5,7]){
  const w=await worker(true),frame=new Float32Array(480);w.send({type:'begin'});for(let i=0;i<count;i++)w.send({type:'frame',seq:i,near:frame,far:frame});w.send({type:'finish'});
  const result=w.messages.at(-1)!;assert.equal(result.type,'finished');assert.equal(result.wav!.byteLength,44+count*160*2);assert.equal(result.comparison!.microphone.byteLength,44+count*480*2);
 }
 const w=await worker(true),bad=new Float32Array(480);bad[3]=NaN;w.send({type:'begin'});w.send({type:'frame',seq:1,near:bad,far:new Float32Array(480)});assert.equal(w.messages.at(-1)!.type,'error');w.send({type:'finish'});assert.ok(!w.messages.some(m=>m.type==='finished'));
});
