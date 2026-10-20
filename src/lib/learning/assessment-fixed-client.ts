import {skillsRequest} from './client';
import {object,text} from './schema';
import {currentScope,assertScopeWritable} from '@/lib/cloud/scope';
import {fixedForm} from './assessment-fixed-bank';
import {validFixedSummary,validFixedTaskResult,type FixedAssessment} from './assessment-fixed-schema';
import {saveFixedSummary,saveFixedTaskResult} from './assessment-fixed';
import type {FixedTaskResult,FixedSummary} from './assessment-fixed-types';
export interface FixedAISettings {geminiApiKey?:string;geminiSkillsModel?:string}
async function base64(blob:Blob){const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary)}
export async function requestFixedTask(a:FixedAssessment,taskIndex:number,settings:FixedAISettings,signal:AbortSignal){
 const scope=currentScope(),task=fixedForm(a.bankVersion)!.speaking[taskIndex],turns=a.fixedForm.speaking.turns.slice(taskIndex*2,taskIndex*2+2);if(!task||turns.length!==2)throw Error('Cần nộp đủ hai lượt của nhiệm vụ.');
 let total=0;const payload=[];
 for(const t of turns){if(t.status==='skipped'){payload.push({turnId:t.turnId,attemptId:t.attemptId,status:t.status});continue}if(!t.recording?.size)throw Error('Bản thu không có trên thiết bị này. Thu lại để chấm.');total+=t.recording.size;payload.push({turnId:t.turnId,attemptId:t.attemptId,status:t.status,durationMs:t.durationMs,mimeType:t.recording.type.split(';')[0],audio:await base64(t.recording)})}
 if(total>5*1024*1024)throw Error('Bản thu quá lớn. Thu ngắn hơn rồi thử lại.');assertScopeWritable(scope);if(signal.aborted)throw Error('Đã hủy chấm.');
 const out=await skillsRequest('/api/skills/assessment',{assessmentVersion:'speaking-assessment-1',assessmentId:a.id,submissionId:crypto.randomUUID(),action:'speaking-task',formVersion:a.bankVersion,taskId:task.id,turns:payload},settings.geminiApiKey,signal,100000,settings.geminiSkillsModel);
 if(object(out)&&out.kind==='retry'&&text(out.message,3000))throw Error(out.message);
 if(!object(out)||out.kind!=='task'||!validFixedTaskResult(out.result)||out.result.taskId!==task.id||out.result.model!==settings.geminiSkillsModel||JSON.stringify(out.result.attemptIds)!==JSON.stringify(turns.map(t=>t.attemptId)))throw Error('Bấm Đánh giá lại với bản thu đang giữ.');
 return {result:out.result as FixedTaskResult,scope};
}
export async function requestFixedSummary(a:FixedAssessment,part:'listening'|'speaking',settings:FixedAISettings,signal:AbortSignal){
 const scope=currentScope(),out=await skillsRequest('/api/skills/assessment',{assessmentVersion:'speaking-assessment-1',action:part==='listening'?'listening-summary':'speaking-summary',formVersion:a.bankVersion,...(part==='listening'?{responses:a.responses}:{results:a.fixedForm.speaking.results})},settings.geminiApiKey,signal,55000,settings.geminiSkillsModel);
 if(!object(out)||out.kind!=='summary'||!validFixedSummary(out.summary)||out.summary.model!==settings.geminiSkillsModel)throw Error('Chưa tổng kết được, thử lại.');assertScopeWritable(scope);if(signal.aborted)throw Error('Đã hủy chấm.');return {summary:out.summary as FixedSummary,scope};
}
export {saveFixedSummary,saveFixedTaskResult};
