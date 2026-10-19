import type {Capture} from './audio-controller';
import type {RecordingReport,SignalSummary} from '../capture-quality';
import {warmMicrophoneInput} from '../microphone-startup';
import {validShadowSourceCheck,type ShadowSourceCheck} from './capture-policy';
export interface ModelAudioRoute { connect(element:HTMLMediaElement,volume:number):()=>void }
export interface CaptureComparison {microphone:Blob;reference:Blob;processed:Blob;inputLabel:string}
export interface ReferenceCapture extends Capture { modelRoute:ModelAudioRoute;takeComparison():CaptureComparison|null }
const aborted=()=>new DOMException('Đã dừng lượt luyện.','AbortError');
const unavailable=()=>new Error('Chưa xử lý được tiếng mẫu từ loa ngoài. Thử thu lại hoặc dùng tai nghe.');
/** Dedicated, lazy local DSP. Raw mic is never connected to the loudspeaker output. */
export async function openReferenceCapture(signal:AbortSignal,options:{compare?:boolean}={}):Promise<ReferenceCapture>{
 if(signal.aborted)throw aborted();
 if(!navigator.mediaDevices?.getUserMedia||typeof AudioContext==='undefined'||typeof AudioWorkletNode==='undefined'||typeof Worker==='undefined')throw unavailable();
 const request=new AbortController(),cancelRequest=()=>request.abort();signal.addEventListener('abort',cancelRequest,{once:true});
 let stream:MediaStream|undefined,context:AudioContext|undefined,node:AudioWorkletNode|undefined,worker:Worker|undefined,mic:MediaStreamAudioSourceNode|undefined;
 let closed=false,failure:Error|undefined,report:RecordingReport|null=null,comparison:CaptureComparison|null=null,finishResolve:((audio:Blob)=>void)|undefined,finishReject:((error:Error)=>void)|undefined;
 let sourceCheck:ShadowSourceCheck|null=null;
 let finishTimer:ReturnType<typeof setTimeout>|undefined,limitTimer:ReturnType<typeof setTimeout>|undefined;
 let rejectFailure!:(error:Error)=>void;const failed=new Promise<never>((_,reject)=>{rejectFailure=reject});void failed.catch(()=>{});
 const routes=new Set<()=>void>();const elements=new WeakMap<HTMLMediaElement,MediaElementAudioSourceNode>();
 const clean=()=>{
  if(closed)return;closed=true;request.abort();clearTimeout(finishTimer);clearTimeout(limitTimer);signal.removeEventListener('abort',cancelRequest);signal.removeEventListener('abort',cancel);
  for(const release of routes)release();routes.clear();try{node?.port.postMessage({type:'cancel'});node?.disconnect();node?.port.close();mic?.disconnect()}catch{}
  worker?.terminate();stream?.getTracks().forEach(track=>track.stop());void context?.close().catch(()=>{});
 };
 const fail=(error:Error)=>{comparison=null;failure??=error;rejectFailure(failure);finishReject?.(failure);clean()};
 const cancel=()=>fail(aborted());signal.addEventListener('abort',cancel,{once:true});
 try{
  // Open audio engine on the user gesture. No browser AEC/AGC/NS ahead of local AEC.
  context=new AudioContext({sampleRate:48000,latencyHint:'interactive'});void context.resume().catch(()=>{});
  if(context.sampleRate!==48000)throw unavailable();
  worker=new Worker('/audio/shadow-aec/capture-worker.js');
  const channel=new MessageChannel();
  const wait=(target:Worker|MessagePort,type:string,send:()=>void,timeout=8000)=>new Promise<MessageEvent>( (resolve,reject)=>{
   const stop=()=>finish(aborted());const timer=setTimeout(()=>finish(unavailable()),timeout);
   const finish=(error?:Error,event?:MessageEvent)=>{clearTimeout(timer);target.removeEventListener('message',message);target.removeEventListener('error',errorEvent);request.signal.removeEventListener('abort',stop);if(error)reject(error);else resolve(event!)};
   const message=(event:Event)=>{const e=event as MessageEvent;if(e.data.type==='error')finish(unavailable());else if(e.data.type===type)finish(undefined,e)};
   const errorEvent=()=>finish(unavailable());target.addEventListener('message',message);target.addEventListener('error',errorEvent);request.signal.addEventListener('abort',stop,{once:true});
   if(request.signal.aborted)return stop();send();
  });
  worker.onerror=()=>fail(unavailable());
  worker.onmessage=({data})=>{
   if(closed)return;if(data.type==='error')return fail(unavailable());
   if(data.type==='finished'){
    if(!validShadowSourceCheck(data.sourceCheck))return fail(unavailable());sourceCheck=data.sourceCheck;
    const audio=new Blob([data.wav],{type:'audio/wav'});
    if(!audio.size||audio.size>5*1024*1024)return fail(unavailable());
    if(options.compare){
     const expected=44+(audio.size-44)*3;
     if(expected>44+48000*30*2||!(data.comparison?.microphone instanceof ArrayBuffer)||!(data.comparison?.reference instanceof ArrayBuffer)||data.comparison.microphone.byteLength!==expected||data.comparison.reference.byteLength!==expected)return fail(unavailable());
     comparison={microphone:new Blob([data.comparison.microphone],{type:'audio/wav'}),reference:new Blob([data.comparison.reference],{type:'audio/wav'}),processed:audio,inputLabel:stream?.getAudioTracks()[0]?.label||'Micro mặc định'};
    }
    report={version:1,durationMs:data.durationMs,bytes:audio.size,mimeType:audio.type,processing:'shadow-reference',signal:data.signal as SignalSummary,limitReached:false};
    finishResolve?.(audio);clean();
   }
  };
  await wait(worker,'ready',()=>worker!.postMessage({type:'init',port:channel.port1,compare:options.compare===true},[channel.port1]),20000);
  if(request.signal.aborted)throw aborted();
  await context.audioWorklet.addModule('/audio/shadow-aec/capture-worklet.js');if(request.signal.aborted)throw aborted();
  node=new AudioWorkletNode(context,'shadow-reference-capture',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});
  node.onprocessorerror=()=>fail(unavailable());node.port.addEventListener('message',({data})=>{if(data.type==='error')fail(unavailable())});node.port.start();
  await wait(node.port,'ready',()=>node!.port.postMessage({type:'connect',port:channel.port2},[channel.port2]));
  if(request.signal.aborted)throw aborted();
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});
  if(request.signal.aborted){stream.getTracks().forEach(t=>t.stop());throw aborted()}
  mic=context.createMediaStreamSource(stream);mic.connect(node,0,0);node.connect(context.destination);
  for(const track of stream.getAudioTracks()) {track.addEventListener('ended',()=>fail(new Error('Micro bị ngắt. Hãy kiểm tra thiết bị rồi thu lại.')),{once:true});}
  await warmMicrophoneInput(stream,request.signal,context);
  await wait(node.port,'began',()=>node!.port.postMessage({type:'begin'}));
  if(request.signal.aborted)throw aborted();
  limitTimer=setTimeout(()=>fail(new Error(options.compare?'Câu kiểm tra cần ngắn hơn 30 giây.':'Lượt thu vượt 2 phút. Hãy thu câu ngắn hơn.')),options.compare?30000:120000);
  let stopping:Promise<Blob>|undefined;
  return {failed,modelRoute:{connect(element,volume){
   if(closed||failure)throw failure||aborted();
   const previousVolume=element.volume,previousCrossOrigin=element.crossOrigin;element.crossOrigin='anonymous';element.volume=1;
   let source=elements.get(element);if(!source){source=context!.createMediaElementSource(element);elements.set(element,source)}
   const gain=context!.createGain();gain.gain.value=Math.min(1,Math.max(0,volume));source.connect(gain);gain.connect(node!,0,1);
   let disconnected=false;
   const release=()=>{if(disconnected)return;disconnected=true;element.pause();source.disconnect(gain);gain.disconnect();element.volume=previousVolume;element.crossOrigin=previousCrossOrigin;routes.delete(release)};routes.add(release);return release;
  }},stop:()=>{
   if(failure)return Promise.reject(failure);if(closed)return Promise.reject(aborted());
   stopping??=new Promise<Blob>((resolve,reject)=>{finishResolve=resolve;finishReject=reject;finishTimer=setTimeout(()=>fail(unavailable()),8000);node!.port.postMessage({type:'finish'})});return stopping;
  },cancel,report:()=>report,sourceCheck:()=>sourceCheck,takeComparison:()=>{const value=comparison;comparison=null;return value}};
 }catch(error){clean();if(failure)throw failure;if(error instanceof Error&&['AbortError','NotAllowedError','SecurityError'].includes(error.name))throw error;throw unavailable()}
}
