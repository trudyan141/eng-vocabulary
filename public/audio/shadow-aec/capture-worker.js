/* Local-only DTLN-AEC. Receives exact render reference and microphone frames. */
importScripts('./tflite_web_api_cc_simd.js','./fft-4.0.4.js','./dtln-processor.js','./source-check.js');
let aec,port,collect=false,frames=[],microphone=[],reference=[],compare=false,samples=0,squares=0,peak=0,clipped=0,stopped=false;
let sourceMic=[],sourceRender=[];
function fail(){stopped=true;frames=[];microphone=[];reference=[];sourceMic=[];sourceRender=[];try{aec?.free()}catch{};port?.postMessage({type:'error'});self.postMessage({type:'error'})}
function join(chunks,count){const out=new Float32Array(count);let at=0;for(const chunk of chunks){out.set(chunk,at);at+=chunk.length}return out}
function append(chunks){for(const chunk of chunks){frames.push(chunk);samples+=chunk.length;for(const value of chunk){if(!Number.isFinite(value))throw Error('Invalid output');squares+=value*value;peak=Math.max(peak,Math.abs(value));if(Math.abs(value)>=.99)clipped++}}}
let captured=0;
function encode(chunks,rate,count){
 const wav=new ArrayBuffer(44+count*2),view=new DataView(wav),str=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i))};
 str(0,'RIFF');view.setUint32(4,36+count*2,true);str(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,count*2,true);
 let at=44;for(const chunk of chunks)for(const value of chunk){view.setInt16(at,Math.max(-32768,Math.min(32767,Math.round(value*32767))),true);at+=2}return wav;
}
self.onmessage=async({data})=>{
 if(data.type!=='init')return;
 try{
  aec=await ShadowDtln.create();port=data.port;compare=data.compare===true;
  aec.observe=(near,far)=>{sourceMic.push(near);sourceRender.push(far)};
  port.onmessage=({data})=>{
   if(stopped)return;
   try{
    if(data.type==='begin'){aec.reset();collect=true;port.postMessage({type:'began'});return}
    if(data.type==='frame'){
     if(collect){
      if(captured+160>16000*(compare?30:120))return fail();
      captured+=160;
      // Diagnostic opt-in only. Never retain raw mic/reference during normal practice.
      if(compare){microphone.push(data.near.slice());reference.push(data.far.slice())}
      append(aec.process(data.near,data.far));
     }
     port.postMessage({type:'ack',seq:data.seq});return;
    }
    if(data.type==='finish'){
     append(aec.finish());if(samples!==captured)throw Error('Incomplete recording');stopped=true;aec.free();
     const sourceCheck=shadowSourceCheck(join(sourceMic,samples),join(sourceRender,samples),join(frames,samples));sourceMic=[];sourceRender=[];
     const wav=encode(frames,16000,samples),comparison=compare?{microphone:encode(microphone,48000,samples*3),reference:encode(reference,48000,samples*3)}:undefined;frames=[];microphone=[];reference=[];
     const rms=samples?Math.sqrt(squares/samples):0,ratio=samples?clipped/samples:0;
     self.postMessage({type:'finished',wav,sourceCheck,...(comparison?{comparison}:{}),durationMs:samples/16,signal:{samples,rmsDbfs:samples?Math.max(-100,20*Math.log10(Math.max(rms,.00001))):null,peak,clippedRatio:ratio,level:!samples?'unknown':ratio>.01?'clipping':rms<.003?'quiet':rms<.012?'low':'present'}},comparison?[wav,comparison.microphone,comparison.reference]:[wav]);
    }
   }catch{fail()}
  };port.start();self.postMessage({type:'ready'});
 }catch{fail()}
};
