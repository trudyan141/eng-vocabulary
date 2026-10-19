/* Streaming DTLN-AEC128, MIT (Westhausen/Meyer); see THIRD-PARTY.md.
 * Two reference-aware recurrent stages, 512-sample window / 128-sample hop.
 * Runs only in the capture Worker. No TFJS, main-thread inference or mic monitor.
 */
'use strict';
class ShadowDecimator {
 constructor(){
  // Identical linear-phase anti-aliasing for mic and render. 48k -> 16k,
  // 193-tap Blackman-windowed sinc, 7.3kHz cutoff, 2ms group delay.
  this.taps=Float64Array.from({length:193},(_,i)=>{const x=i-96,f=7300/48000;return (x?Math.sin(2*Math.PI*f*x)/(Math.PI*x):2*f)*(.42-.5*Math.cos(2*Math.PI*i/192)+.08*Math.cos(4*Math.PI*i/192))});
  const sum=this.taps.reduce((a,b)=>a+b,0);for(let i=0;i<this.taps.length;i++)this.taps[i]/=sum;
  this.near=new Float32Array(193);this.far=new Float32Array(193);this.reset();
 }
 reset(){this.near.fill(0);this.far.fill(0);this.at=0;this.phase=0}
 process(near,far){
  const n=new Float32Array(160),f=new Float32Array(160);let count=0;
  for(let i=0;i<480;i++){
   if(!Number.isFinite(near[i])||!Number.isFinite(far[i]))throw Error('Invalid PCM');
   this.near[this.at]=near[i];this.far[this.at]=far[i];
   if(this.phase===0){let a=0,b=0,p=this.at;for(let t=0;t<193;t++){a+=this.near[p]*this.taps[t];b+=this.far[p]*this.taps[t];if(--p<0)p=192}n[count]=a;f[count++]=b}
   this.at=(this.at+1)%193;this.phase=(this.phase+1)%3;
  }
  return [n,f];
 }
}
class ShadowDtln {
 static async create(){
  const module=await tflite_web_api_ModuleFactory({locateFile:name=>new URL(name,self.location.href).href,print(){},printErr(){}});
  const instance=new ShadowDtln(module);
  try{
   for(const part of [1,2]){
    const response=await fetch(new URL(`dtln_aec_128_quant_f16_${part}.tflite`,self.location.href));if(!response.ok)throw Error('Missing AEC model');
    instance.load(new Uint8Array(await response.arrayBuffer()));
   }
   instance.reset();return instance;
  }catch(error){instance.free();throw error}
 }
 constructor(module){
  this.module=module;this.models=[];this.decimator=new ShadowDecimator();this.fft=new FFT(512);
  this.near=new Float32Array(512);this.far=new Float32Array(512);this.overlap=new Float32Array(512);
  this.hopNear=new Float32Array(128);this.hopFar=new Float32Array(128);
  this.complex=this.fft.createComplexArray();this.reference=this.fft.createComplexArray();this.inverse=this.fft.createComplexArray();
 }
 load(bytes){
  const ptr=this.module._malloc(bytes.length);if(!ptr)throw Error('AEC memory');
  this.module.HEAPU8.set(bytes,ptr);
  const result=this.module.TFLiteWebModelRunner.CreateFromBufferAndOptions(ptr,bytes.length,{numThreads:1,enableProfiling:false,maxProfilingBufferEntries:1024});
  if(!result.ok()){this.module._free(ptr);throw Error('Invalid AEC model')}
  const model=result.value();this.models.push({ptr,model,inputs:model.GetInputs(),outputs:model.GetOutputs()});
 }
 reset(){
  this.decimator.reset();this.near.fill(0);this.far.fill(0);this.overlap.fill(0);this.hopNear.fill(0);this.hopFar.fill(0);this.pending=0;this.wanted=0;this.emitted=0;
  for(const m of this.models)for(let i=0;i<m.inputs.size();i++)m.inputs.get(i).data().fill(0);
 }
 infer(){
  this.near.copyWithin(0,128);this.near.set(this.hopNear,384);this.far.copyWithin(0,128);this.far.set(this.hopFar,384);
  this.fft.realTransform(this.complex,this.near);this.fft.realTransform(this.reference,this.far);
  const [a,b]=this.models,mi=a.inputs.get(1).data(),fi=a.inputs.get(0).data();
  for(let i=0;i<257;i++){mi[i]=Math.hypot(this.complex[2*i],this.complex[2*i+1]);fi[i]=Math.hypot(this.reference[2*i],this.reference[2*i+1])}
  if(!a.model.Infer())throw Error('AEC inference');
  // Copy recurrent state before writes; never keep a heap view across Infer().
  const state=a.outputs.get(0).data().slice(),mask=a.outputs.get(1).data();a.inputs.get(2).data().set(state);
  for(let i=0;i<257;i++){this.complex[2*i]*=mask[i];this.complex[2*i+1]*=mask[i]}
  this.fft.completeSpectrum(this.complex);this.fft.inverseTransform(this.inverse,this.complex);
  const estimate=b.inputs.get(0).data();for(let i=0;i<512;i++)estimate[i]=this.inverse[2*i];b.inputs.get(2).data().set(this.far);
  if(!b.model.Infer())throw Error('AEC inference');
  const next=b.outputs.get(0).data().slice(),block=b.outputs.get(1).data();b.inputs.get(1).data().set(next);
  this.overlap.copyWithin(0,128);this.overlap.fill(0,384);for(let i=0;i<512;i++)this.overlap[i]+=block[i];
  return this.overlap.slice(0,128);
 }
 process(near,far){
  if(near.length!==480||far.length!==480)throw Error('Invalid frame');
  const [n,f]=this.decimator.process(near,far),chunks=[];this.wanted+=160;
  this.observe?.(n,f);
  for(let i=0;i<160;i++){this.hopNear[this.pending]=n[i];this.hopFar[this.pending++]=f[i];if(this.pending===128){chunks.push(this.infer());this.emitted+=128;this.pending=0}}
  return chunks;
 }
 finish(){
  if(!this.pending)return [];
  this.hopNear.fill(0,this.pending);this.hopFar.fill(0,this.pending);this.pending=0;
  const last=this.infer().slice(0,this.wanted-this.emitted);this.emitted+=last.length;return [last];
 }
 free(){for(const m of this.models){m.inputs.delete();m.outputs.delete();m.model.delete();this.module._free(m.ptr)}this.models=[]}
}
