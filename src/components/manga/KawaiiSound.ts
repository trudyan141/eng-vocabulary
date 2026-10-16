/** Short opt-in synthesized cues. No assets, autoplay, queue or idle loop. */
export class SoundSynthesizer {
 private ctx:AudioContext|null=null;private enabled=false;private epoch=0;private last=-Infinity;private nodes=new Set<{osc:OscillatorNode;gain:GainNode}>();
 setEnabled(value:boolean){this.stop();this.enabled=value}isEnabled(){return this.enabled}
 stop(){this.epoch++;for(const {osc,gain}of this.nodes){try{osc.stop()}catch{}osc.disconnect();gain.disconnect()}this.nodes.clear()}
 async play(kind:'correct'|'retry'|'complete'|'save'|'hello'|'select'|'meow'|'purr'|'chirp'|'record-start'|'record-stop'){
  if(!this.enabled||typeof window==='undefined'||document.hidden||document.documentElement.dataset.audioBusy==='true'||window.speechSynthesis?.speaking)return;
  const now=performance.now();if(now-this.last<140&&kind!=='complete'&&!kind.startsWith('record-'))return;this.last=now;this.stop();const epoch=this.epoch;
  try{const Audio=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Audio)return;this.ctx??=new Audio();if(this.ctx.state==='suspended')await this.ctx.resume();if(epoch!==this.epoch||!this.enabled||document.hidden)return;
   const patterns:Record<typeof kind,number[]>={correct:[660,880,1100],retry:[392,440],complete:[523,659,784,1047],save:[740,988],hello:[523,784],select:[620],meow:[740],purr:[220,246,220],chirp:[784,1047,1175],'record-start':[784],'record-stop':[440]};
   patterns[kind].forEach((freq,i)=>{const ctx=this.ctx!,osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+i*.12;osc.type='sine';osc.frequency.value=freq;if(kind==='meow'){osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(1050,at+.07);osc.frequency.exponentialRampToValueAtTime(480,at+.3)}gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.05,at+.012);gain.gain.exponentialRampToValueAtTime(.001,at+(kind==='meow'?.34:kind.startsWith('record-')?.075:.18));osc.connect(gain);gain.connect(ctx.destination);const node={osc,gain};this.nodes.add(node);osc.onended=()=>{osc.disconnect();gain.disconnect();this.nodes.delete(node)};osc.start(at);osc.stop(at+(kind==='meow'?.36:kind.startsWith('record-')?.09:.2))});
  }catch{this.stop()}
 }
 playPop(){void this.play('hello')}playSparkle(){void this.play('correct')}playVictory(){void this.play('complete')}playRetry(){void this.play('retry')}playSave(){void this.play('save')}
}
export const kawaiiSound=new SoundSynthesizer();
