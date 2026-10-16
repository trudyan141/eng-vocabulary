import type { SpeakingSession } from './speaking-learning';
import { sessionSummary } from './speaking-learning';
import { completedObjectives } from './speaking-progress';
import type { HistoryItem } from '@/components/roleplay/utils';
export interface SpeakingHistoryRow extends HistoryItem {
    updatedAt: number;
    answered: number | null;
    total: number | null;
    percent: number | null;
    attempts: number;
    review: number;
    readable: boolean;
}
export function speakingHistoryRow(s: SpeakingSession): SpeakingHistoryRow {
    const summary = sessionSummary(s);
    const objectives = s.scenario?.objectives || [];
    const total = s.speakingType === 'roleplay' && objectives.length ? new Set(objectives.map(o => o.id)).size : summary.total;
    const answered = s.speakingType === 'roleplay' && objectives.length ? completedObjectives(objectives, s.completedObjectiveIds).length : summary.answered;
    return { id: s.id, title: s.scenario?.title || s.opinionQuestion?.topic || s.topic || 'Speaking practice', topic: s.topic, speakingType: s.speakingType,
        mode: s.mode, level: s.targetLevel, createdAt: s.createdAt, updatedAt: s.updatedAt, messageCount: s.messages.length, isCompleted: !!s.isCompleted,
        // Legacy records lack attempt evidence; never claim 0% learning progress from missing data.
        answered: s.learning.legacy ? null : answered, total: s.learning.legacy ? null : total, percent: s.learning.legacy ? null : Math.round(100 * answered / Math.max(1, total)),
        attempts: summary.attempts, review: s.learning.questions.filter(q => q.status === 'review').length, readable: true };
}
export type HistoryProgress = 'all' | 'not_started' | 'in_progress' | 'complete' | 'review';
export function filterSpeakingHistory(rows: SpeakingHistoryRow[], query: string, mode: string, status: string, progress: HistoryProgress) {
    const needle = query.trim().toLocaleLowerCase('vi');
    return rows.filter(r => (!needle || `${r.title} ${r.topic} ${r.mode} ${r.level}`.toLocaleLowerCase('vi').includes(needle)) && (mode === 'all' || r.speakingType === mode) &&
        (status === 'all' || (status === 'ended' ? r.isCompleted : !r.isCompleted)) &&
        (progress === 'all' || (progress === 'review' ? r.review > 0 : progress === 'not_started' ? r.percent === 0 : progress === 'complete' ? r.percent === 100 : r.percent !== null && r.percent > 0 && r.percent < 100)))
        .sort((a,b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}
