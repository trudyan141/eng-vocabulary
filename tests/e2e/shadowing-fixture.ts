import {expect,type Page} from '@playwright/test';
export async function audioFixture(page:Page,denied=false,quietHeadset=false){await page.addInitScript(({denied,quietHeadset})=>{
 const NativeAudioContext=window.AudioContext;
 if(NativeAudioContext)Object.defineProperty(window,'AudioContext',{configurable:true,value:class extends NativeAudioContext{
  createMediaStreamSource(){return this.createGain() as unknown as MediaStreamAudioSourceNode;}
  createAnalyser(){const a=super.createAnalyser();a.getFloatTimeDomainData=(values:Float32Array)=>{const audio=lab.constraints.at(-1)?.audio;values.fill(quietHeadset&&!(typeof audio==='object'&&audio.autoGainControl===true)?0.001:0.1)};return a;}
 }});
 const lab={starts:0,stops:0,voices:0,volumes:[] as number[],constraints:[] as MediaStreamConstraints[]};Object.defineProperty(window,'__shadowLab',{value:lab});
 const timers:number[]=[];
 Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {text:string;rate=1;pitch=1;volume=1;voice:unknown=null;lang='en-US';onstart:((e:Event)=>void)|null=null;onend:((e:Event)=>void)|null=null;onerror:((e:Event)=>void)|null=null;constructor(text:string){this.text=text}}});
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{paused:false,getVoices:()=>[{name:'Fixture Voice',lang:'en-US',voiceURI:'fixture',default:true,localService:true}],resume:()=>{},cancel:()=>{timers.forEach(clearTimeout)},speak:(u:SpeechSynthesisUtterance)=>{lab.voices++;lab.volumes.push(u.volume);timers.push(window.setTimeout(()=>u.onstart?.(new Event('start') as SpeechSynthesisEvent),20));timers.push(window.setTimeout(()=>u.onend?.(new Event('end') as SpeechSynthesisEvent),220))}}});
 const wav=()=>{const samples=8000,b=new ArrayBuffer(44+samples*2),v=new DataView(b),str=(at:number,s:string)=>[...s].forEach((c,i)=>v.setUint8(at+i,c.charCodeAt(0)));str(0,'RIFF');v.setUint32(4,36+samples*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples*2,true);for(let i=0;i<samples;i++)v.setInt16(44+i*2,Math.sin(i*2*Math.PI*220/16000)*8000,true);return new Blob([b],{type:'audio/wav'})};
 Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async(options:MediaStreamConstraints)=>{lab.constraints.push(options);if(denied)throw new DOMException('denied','NotAllowedError');lab.starts++;return {getTracks:()=>[{stop:()=>{lab.stops++}}]}}}});
 Object.defineProperty(window,'MediaRecorder',{configurable:true,value:class {static isTypeSupported(){return true}state='inactive';mimeType='audio/wav';ondataavailable:((e:{data:Blob})=>void)|null=null;onstop:(()=>void)|null=null;onstart:(()=>void)|null=null;onerror:(()=>void)|null=null;start(){this.state='recording';queueMicrotask(()=>this.onstart?.())}stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable?.({data:wav()});this.onstop?.()},0)}}});
 },{denied,quietHeadset})}
export async function sample(page:Page){await page.goto('/speaking/shadowing?level=A2');await page.getByRole('button',{name:/Một ngày học cùng bạn/}).click();await expect(page.locator('.shadow-lesson')).toBeVisible();}
export async function shadow(page:Page){
 await expect(page.locator('.shadow-steps [aria-current=step]')).toContainText('Nghe hiểu');
 await expect(page.getByRole('button',{name:'Nghe mẫu',exact:true})).toBeVisible();
 const echo=page.getByRole('button',{name:'Luyện nhại từng câu',exact:true});
 if(await echo.isVisible()){await echo.click();await expect(page.getByRole('button',{name:'Nghe rồi nhại',exact:true})).toBeVisible();}
 await page.getByRole('button',{name:'Sẵn sàng nói bám',exact:true}).click();
 await page.getByRole('button',{name:'Tùy chọn Shadowing',exact:true}).click();
 if(await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).getAttribute('aria-checked')==='false')await page.getByRole('switch',{name:'Dùng tai nghe khi nói bám',exact:true}).click();await page.keyboard.press('Escape');
 await expect(page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Bắt đầu nói theo và thu',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Bản thu & kết quả'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Nghe lượt 1',exact:true})).toBeVisible();
}
