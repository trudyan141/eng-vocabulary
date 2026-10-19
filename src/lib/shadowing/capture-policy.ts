import type {ShadowTake} from './types';
export type ShadowCaptureMode='speaker'|'headphones'|'solo';
export interface ShadowSourceCheck {version:'shadow-source-1';durationMs:number;renderFrames:number;micCoherence:number;residualCoherence:number;residualRmsDbfs:number}
export const validShadowCaptureMode=(value:unknown):value is ShadowCaptureMode=>typeof value==='string'&&['speaker','headphones','solo'].includes(value);
export function validShadowSourceCheck(v:unknown):v is ShadowSourceCheck{
 if(!v||typeof v!=='object')return false;const s=v as ShadowSourceCheck;
 return s.version==='shadow-source-1'&&Number.isFinite(s.durationMs)&&s.durationMs>=0&&s.durationMs<=120000&&Number.isInteger(s.renderFrames)&&s.renderFrames>=0&&s.renderFrames<=500&&[s.micCoherence,s.residualCoherence].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&Number.isFinite(s.residualRmsDbfs)&&s.residualRmsDbfs>=-100&&s.residualRmsDbfs<=10;
}
/** Conservative signal eligibility, not speech or identity detection. Gemini
 * still checks silence/multiple voices/content. Manual review acknowledges
 * learner presence and never overrides a likely echo observation.
 */
export function shadowSourceDecision(take:Pick<ShadowTake,'mode'|'captureMode'|'sourceCheck'>):'eligible'|'echo'|'uncertain'{
 if(take.mode==='retell'||take.captureMode==='solo'||take.captureMode==='headphones')return 'eligible';
 const s=take.sourceCheck;if(!validShadowSourceCheck(s)||s.durationMs<700||s.renderFrames<12)return 'uncertain';
 if(s.micCoherence>=.9||s.residualCoherence>=.65)return 'echo';
 return s.micCoherence<.85&&s.residualCoherence<.35&&s.residualRmsDbfs>=-45?'eligible':'uncertain';
}
export function shadowGradingBlock(take:Pick<ShadowTake,'mode'|'captureMode'|'sourceCheck'>):string|null{
 const decision=shadowSourceDecision(take);if(decision==='eligible')return null;
 return decision==='echo'?'Tiếng trong mic còn bám sát tiếng mẫu nên chưa chấm được giọng bạn. Thử lại hoặc dùng tai nghe.'
 :'Chưa đủ thông tin để tự chấm lượt này. Nếu có giọng bạn trong bản thu, bạn có thể yêu cầu chấm tham khảo.';
}
export function shadowFeedbackBlock(take:ShadowTake):string|null{
 return take.audioFeedback?.sourceReview==='learner-confirmed'&&shadowSourceDecision(take)!=='echo'?null:shadowGradingBlock(take);
}
