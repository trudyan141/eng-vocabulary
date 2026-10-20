import {assertAssessment} from '@/lib/speaking-assessment/validation';
import type {SpeakingAssessment} from '@/lib/speaking-assessment/types';
import { getDB, getRawDB } from '@/services/storage';
import { currentScope, assertScopeWritable } from './cloud/scope';
import { entityId, type CloudEntity } from './cloud/types';
import { reloadProjection, flushLearningStorage } from './cloud/storage';
import { notifyLocalCommit } from './cloud/notifications';
import type { IpaAudioFeedback } from './ipa-audio-feedback';
export const IPA_SCORES_KEY = 'ipa-pronunciation-scores';
export interface IPAScore {
    soundId: string; score: number; lastPracticed: number;
    evaluationSource?: 'gemini-audio'; rubricVersion?: 'ipa-audio-2'|'ipa-audio-3';assessment?:SpeakingAssessment; model?: string; feedback?: string;
    assessedAt?: number; parentSoundId?: string; attemptId?: string;
    previousTextMatch?: { score: number; lastPracticed: number };
}
export interface IpaSaveContext { attemptId: string; scope: string }
export const ipaScoreTone = (score: number) => score > 80 ? 'green' : score >= 50 ? 'orange' : 'red';
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function readableIpaScores(value: unknown): Record<string, IPAScore> {
    if (!object(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([,row])=>{if(!object(row)||typeof row.score!=='number'||!Number.isFinite(row.score)||row.score<0||row.score>100||!Number.isFinite(row.lastPracticed))return false;if(row.assessment!==undefined){try{assertAssessment(row.assessment);if(row.assessment.preset!=='ipa'||row.assessment.overallScore!==row.score)return false}catch{return false}}return true})) as Record<string,IPAScore>;
}
export async function loadIpaScores(): Promise<Record<string, IPAScore>> {
    const scope = currentScope(); await getDB(); assertScopeWritable(scope);
    const raw = await getRawDB(); const row = await raw.get('cloudEntities', entityId(scope, 'local', IPA_SCORES_KEY));
    assertScopeWritable(scope); return readableIpaScores(row?.deleted ? null : row?.value);
}
/** Score map, sound summary, event and both sync mutations commit together, scoped to the take owner. */
export async function saveIpaAttempt(soundId: string, word: string, result: IpaAudioFeedback, context: IpaSaveContext) {
    if (!soundId || soundId.length > 200 || !word || word.length > 200 || !context.attemptId || context.attemptId.length > 200 || result.quality !== 'usable' || typeof result.practiceScore !== 'number' || !Number.isInteger(result.practiceScore) || result.practiceScore < 0 || result.practiceScore > 100 || !['ipa-audio-2','ipa-audio-3'].includes(result.rubricVersion) || !Number.isFinite(result.assessedAt) || !result.model || typeof result.reason !== 'string' || result.reason.length > 3000) throw new Error('Chưa có điểm luyện tập hợp lệ để lưu.');
    if(result.assessment){assertAssessment(result.assessment);if(result.assessment.preset!=='ipa'||result.assessment.overallScore!==result.practiceScore||result.assessment.subject.word!==word||result.assessment.subject.attemptId!==context.attemptId)throw Error('Đánh giá cần khớp bản thu hiện tại trước khi lưu.');}
    assertScopeWritable(context.scope); await getDB(); await flushLearningStorage(); assertScopeWritable(context.scope);
    const db = await getRawDB(), tx = db.transaction(['cloudEntities', 'cloudOutbox'], 'readwrite');
    const eventKey = `ipa:${context.attemptId}`, eventId = entityId(context.scope, 'events', eventKey);
    try {
        if (await tx.objectStore('cloudEntities').get(eventId)) { await tx.done; return; }
        const mapId = entityId(context.scope, 'local', IPA_SCORES_KEY), old = await tx.objectStore('cloudEntities').get(mapId);
        if (old && !old.deleted && !object(old.value)) throw new Error('Tiến độ IPA cũ chưa đọc được; dữ liệu gốc vẫn được giữ.');
        const map = old && !old.deleted ? old.value as Record<string, unknown> : {}, key = `${soundId}-${word}`;
        const previous = readableIpaScores(map)[key];
        const row: IPAScore = { soundId: key, score: result.practiceScore, lastPracticed: result.assessedAt, evaluationSource: 'gemini-audio', rubricVersion: result.rubricVersion, ...(result.assessment?{assessment:result.assessment}:{}),model: result.model, feedback: result.reason, assessedAt: result.assessedAt, parentSoundId: soundId, attemptId: context.attemptId,
            ...(previous && !previous.evaluationSource ? { previousTextMatch: { score: previous.score, lastPracticed: previous.lastPracticed } } : previous?.previousTextMatch ? { previousTextMatch: previous.previousTextMatch } : {}) };
        const nextMap = { ...map };
        if (!previous?.assessedAt || previous.assessedAt <= result.assessedAt) nextMap[key] = row;
        const words = Object.values(readableIpaScores(nextMap)).filter(r => r.parentSoundId === soundId && r.evaluationSource === 'gemini-audio');
        const oldSound = readableIpaScores(map)[soundId];
        nextMap[soundId] = { ...row, assessment:undefined,soundId, parentSoundId: undefined, previousTextMatch: oldSound && !oldSound.evaluationSource ? { score: oldSound.score, lastPracticed: oldSound.lastPracticed } : oldSound?.previousTextMatch, lastPracticed: Math.max(...words.map(w => w.lastPracticed)), assessedAt: Math.max(...words.map(w => w.assessedAt || 0)), score: Math.round(words.reduce((sum, r) => sum + r.score, 0) / words.length) };
        const now = Date.now();
        const put = async (kind: string, recordKey: string, value: unknown, previousRow?: CloudEntity) => {
            const id = entityId(context.scope, kind, recordKey);
            const entity: CloudEntity = { id, scope: context.scope, kind, key: recordKey, value, deleted: false, revision: previousRow?.revision || 0, localVersion: (previousRow?.localVersion || 0) + 1, updatedAt: now };
            await tx.objectStore('cloudEntities').put(entity);
            await tx.objectStore('cloudOutbox').put({ id: crypto.randomUUID(), scope: context.scope, entityId: id, kind, key: recordKey, value, deleted: false, baseRevision: entity.revision, localVersion: entity.localVersion });
        };
        assertScopeWritable(context.scope);
        await put('local', IPA_SCORES_KEY, nextMap, old);
        await put('events', eventKey, { id: eventKey, feature: 'pronunciation', resourceId: key, type: 'pronunciation', at: result.assessedAt, score: result.practiceScore, href: '/speaking/ipa-pronounciation' });
        assertScopeWritable(context.scope); await tx.done;
    } catch (error) { try { tx.abort(); } catch {} await tx.done.catch(() => {}); throw error; }
    await reloadProjection(db); notifyLocalCommit();
}
