/** Observe OS catalogue changes and returning from device voice settings. */
export function watchDeviceVoices(synthesis:SpeechSynthesis|undefined,doc:Document,onChange:()=>void){
 const foreground=()=>{if(!doc.hidden)onChange()};
 synthesis?.addEventListener?.('voiceschanged',onChange);
 doc.addEventListener('visibilitychange',foreground);
 return()=>{synthesis?.removeEventListener?.('voiceschanged',onChange);doc.removeEventListener('visibilitychange',foreground)};
}
