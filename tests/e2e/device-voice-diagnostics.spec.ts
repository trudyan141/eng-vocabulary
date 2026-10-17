import {test,expect} from '@playwright/test';

test('raw catalogue, late Ava arrival and long voice names remain usable in shared popup',async({page},info)=>{
 await page.addInitScript(()=>{
  const events=new EventTarget();
  const voices=[{name:'Samantha',lang:'en-US',voiceURI:'device:samantha',localService:true,default:true},{name:'Linh (Enhanced)',lang:'vi-VN',voiceURI:'device:linh',localService:true,default:false}];
  const synth={getVoices:()=>voices,addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),cancel(){},speak(){},pause(){},resume(){}};
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  Object.assign(window,{addSyntheticAva:()=>{voices.push({name:'Ava (Premium)',lang:'en-US',voiceURI:'device:ava',localService:true,default:false});events.dispatchEvent(new Event('voiceschanged'))},addLongVoices:()=>{for(let n=0;n<60;n++)voices.push({name:`Synthetic ${n} ${'LongVoiceName'.repeat(12)}`,lang:'en-US',voiceURI:`device:${n}:${'long'.repeat(40)}`,localService:true,default:false});events.dispatchEvent(new Event('voiceschanged'))}});
 });
 await page.goto('/settings');
 const chooser=page.getByRole('combobox',{name:'Giọng đọc',exact:true});await expect(chooser).toBeEnabled();
 const trigger=page.getByRole('button',{name:'Kiểm tra giọng thiết bị',exact:true});await trigger.click();
 const dialog=page.getByRole('dialog',{name:'Giọng trình duyệt cung cấp'});
 await expect(dialog.getByRole('status')).toContainText('2 giọng · Chưa thấy Ava');await expect(dialog.getByText('Linh (Enhanced)',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as unknown as {addSyntheticAva:()=>void}).addSyntheticAva());
 await expect(dialog.getByRole('status')).toContainText('3 giọng · Có Ava');
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
 await expect(chooser.locator('option').filter({hasText:'Ava (Premium)'})).toHaveCount(1);
 await chooser.selectOption('device:ava');await expect(chooser).toHaveValue('device:ava');
 await page.evaluate(()=>(window as unknown as {addLongVoices:()=>void}).addLongVoices());await trigger.click();
 for(const theme of ['sunshine','sakura','mint','dark']){
  await page.evaluate(theme=>{document.documentElement.setAttribute('data-theme',theme==='dark'?'dark':'light');document.documentElement.setAttribute('data-palette',theme==='dark'?'sunshine':theme)},theme);
  for(const width of [320,390,430,768,1280]){
   await page.setViewportSize({width,height:844});
   const geometry=await dialog.evaluate(node=>{const body=node.querySelector('.app-popup-body')!;return{width:node.getBoundingClientRect().width,viewport:innerWidth,overflow:body.scrollWidth>body.clientWidth+1,scrollable:node.scrollHeight>node.clientHeight}});
   expect(geometry.width).toBeLessThanOrEqual(geometry.viewport);expect(geometry.overflow).toBe(false);expect(geometry.scrollable).toBe(true);
  }
 }
 await page.setViewportSize({width:640,height:450});await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 expect(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
 await page.screenshot({path:`.local/ios-device-voices/popup-${info.project.name}.png`});
});

test('empty catalogue, failed read and retry keep honest status',async({page})=>{
 await page.addInitScript(()=>{
  let fail=false;const events=new EventTarget();
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>{if(fail)throw Error('Synthetic catalogue failure');return[]},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),cancel(){},pause(){},resume(){}}});
  Object.assign(window,{setVoiceFailure:(value:boolean)=>{fail=value}});
 });
 await page.goto('/settings');await page.getByRole('button',{name:'Kiểm tra giọng thiết bị',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Giọng trình duyệt cung cấp'});
 await expect(dialog.getByRole('status')).toContainText('Đang kiểm tra');
 await expect(dialog.getByRole('status')).toContainText('0 giọng');
 await page.evaluate(()=>(window as unknown as {setVoiceFailure:(value:boolean)=>void}).setVoiceFailure(true));
 await dialog.getByRole('button',{name:'Kiểm tra lại',exact:true}).click();await expect(dialog.getByRole('status')).toContainText('Chưa lấy được');
 await page.evaluate(()=>(window as unknown as {setVoiceFailure:(value:boolean)=>void}).setVoiceFailure(false));
 await dialog.getByRole('button',{name:'Kiểm tra lại',exact:true}).click();await expect(dialog.getByRole('status')).toContainText('0 giọng');
});
