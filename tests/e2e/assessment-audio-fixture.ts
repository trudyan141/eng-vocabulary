import {createHash} from 'node:crypto';
import type {Page} from '@playwright/test';

export function clip(text:string,speed:number){
 const samples=800,buffer=Buffer.alloc(44+samples*2),seed=createHash('sha256').update(text+speed).digest();
 buffer.write('RIFF');buffer.writeUInt32LE(buffer.length-8,4);buffer.write('WAVEfmt ',8);buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);buffer.writeUInt32LE(8000,24);buffer.writeUInt32LE(16000,28);buffer.writeUInt16LE(2,32);buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(samples*2,40);
 for(let i=0;i<samples;i++)buffer.writeInt16LE((seed[i%seed.length]-128)*8,44+i*2);
 return buffer;
}
export const hash=(buffer:Buffer)=>createHash('sha256').update(buffer).digest('hex');

export async function installProbe(page:Page){
 await page.addInitScript(()=>{
  const probe={hashes:[] as string[]};Object.defineProperty(window,'__assessmentAudio',{value:probe});
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=async function(){
   if(this.src.startsWith('blob:')){
    const bytes=await(await fetch(this.src)).arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);
    probe.hashes.push(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''));
   }
   return play.call(this);
  };
 });
}

