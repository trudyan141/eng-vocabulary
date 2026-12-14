export interface CloudEntity { id: string; scope: string; kind: string; key: string; value: unknown; revision: number; deleted: boolean; localVersion: number; updatedAt: number }
export interface CloudMutation { id: string; scope: string; entityId: string; kind: string; key: string; value: unknown; deleted: boolean; baseRevision: number; localVersion: number }
export interface CloudConflict { id: string; scope: string; entityId: string; kind: string; key: string; local: unknown; remote: unknown; remoteRevision: number; remoteDeleted: boolean; createdAt: number }
export interface CloudMeta { id: string; value: unknown }
export const entityId = (scope: string, kind: string, key: string) => JSON.stringify([scope,kind,key]);
export const LEGACY_KEYS = /^(reading_stories|reading_history|story_.+|reading_story_.+|roleplay_session(?:_.+)?|roleplay_history|speaking_deleted_.+|dictation_history|dictation_sessions_.+|dictation_deleted_.+|dictation_active_session|dictation_preferences|ipa-pronunciation-scores|word-pronunciation-scores|coach_skill_profile|coach_learning_roadmap|custom_news_sources|reading_article|reading_article_detail)$/;
export const localOnly = (kind:string,key:string) => ['audioCache','readingGeneration','skillGeneration','speakingAudio','readAloudAudio'].includes(kind) || kind==='local' && (['reading_article','reading_article_detail','dictation_active_session','toeic_history','ielts_history','ielts_target_band','ielts_roadmap_progress','ielts_mistakes','ielts_story_vault','ielts_ai_drills_v1','ielts_ai_drill_progress_v1'].includes(key) || key.startsWith('toeic_draft_') || key.startsWith('ielts_draft_')) || kind==='settings'&&key!=='app-settings';
/** Allowlisted entity envelope; strip credentials/blobs recursively before any network serialization. */
export function cloudValue(value:unknown):unknown {
 if(typeof Blob!=='undefined'&&value instanceof Blob)return {localRecording:true,availableOnThisDeviceOnly:true};
 if(Array.isArray(value))return value.map(cloudValue);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>!(/api.?key|token|secret|password|credential/i.test(key))).filter(([,v])=>!(typeof Blob!=='undefined'&&v instanceof Blob)).map(([k,v])=>[k,cloudValue(v)]));
 return value;
}
export function assertCloudValue(value:unknown):void {
 const serialized=JSON.stringify(value);if(serialized===undefined||serialized.length>2_000_000)throw Error('Bản ghi quá lớn để đồng bộ (tối đa 2 MB).');
 if(value&&typeof value==='object')for(const [key,v] of Object.entries(value)){if(/api.?key|token|secret|password|credential/i.test(key))throw Error('Dữ liệu đồng bộ chứa trường bí mật.');assertCloudChild(v)}
}
function assertCloudChild(v:unknown):void {if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(/api.?key|token|secret|password|credential/i.test(k))throw Error('Trường bí mật không được đồng bộ.');assertCloudChild(x)}}
