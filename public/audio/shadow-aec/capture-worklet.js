/* App-owned routing: output contains model only; microphone is never monitored. */
class ShadowReferenceCapture extends AudioWorkletProcessor {
 constructor(){
  super();this.near=new Float32Array(480);this.far=new Float32Array(480);this.pos=0;this.sent=0;this.acked=0;this.active=true;
  this.port.onmessage=({data})=>{
   if(data.type==='connect'){
    this.worker=data.port;this.worker.onmessage=({data})=>{if(data.type==='ack')this.acked=data.seq;else this.port.postMessage(data)};this.worker.start();this.port.postMessage({type:'ready'});
   }else if(data.type==='begin'){this.pos=0;this.worker?.postMessage({type:'begin'})}
   else if(data.type==='finish'){
    if(this.pos){this.near.fill(0,this.pos);this.far.fill(0,this.pos);this.send()}
    this.worker?.postMessage({type:'finish'});this.active=false;
   }else if(data.type==='cancel'){this.active=false;this.worker?.close()}
  };
 }
 send(){
  this.worker?.postMessage({type:'frame',seq:++this.sent,near:this.near,far:this.far});this.pos=0;
  if(this.sent-this.acked>100){this.active=false;this.port.postMessage({type:'error'})}
 }
 process(inputs,outputs){
  const model=inputs[1],mic=inputs[0],output=outputs[0][0];
  // The same mono PCM goes to the speakers and AEC reference, with identical gain.
  for(let i=0;i<output.length;i++){
   let far=0,near=0;for(const channel of model||[])far+=channel[i]||0;for(const channel of mic||[])near+=channel[i]||0;
   far/=model?.length||1;near/=mic?.length||1;
   output[i]=this.active?far:0;
   if(this.active&&this.worker){this.near[this.pos]=near;this.far[this.pos]=far;if(++this.pos===480)this.send()}
  }
  return this.active;
 }
}
registerProcessor('shadow-reference-capture',ShadowReferenceCapture);
