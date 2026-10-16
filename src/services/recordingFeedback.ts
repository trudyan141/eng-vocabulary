import { kawaiiSound } from '@/components/manga/KawaiiSound';
/** Start cue finishes before capture begins. Muted sessions have no delay or sound. */
export async function recordingStartCue() {
 if(!kawaiiSound.isEnabled())return;
 await kawaiiSound.play('record-start');
 await new Promise<void>(resolve=>setTimeout(resolve,110));
}
export const recordingStopCue=()=>{void kawaiiSound.play('record-stop')};
