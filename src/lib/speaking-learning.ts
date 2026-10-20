import type {SpeakingAssessment,AssessmentRecap} from '@/lib/speaking-assessment/types';
import {assertAssessment,assertRecap} from '@/lib/speaking-assessment/validation';
import {validSpeakingAudioRef} from '@/lib/speaking-assessment/validation';
import type {SpeakingAudioRef} from '@/lib/speaking-assessment/types';
import type { RoleplaySession, SpeakingType } from '@/types/roleplay';
export type QuestionStatus = 'new' | 'answered' | 'skipped' | 'review';
export interface SpeakingQuestion {
    id: string;
    text: string;
    originalText: string;
    status: QuestionStatus;
    draft: string;
    hintLevel?: number;
    hints?: string[];
    hintsContextId?: string;
    hintsKind?: 'alternatives';
    draftOriginal?: string;
    draftSource?: 'typed' | 'speech';
    parentId?: string;
}
export interface TextFeedback {
    source: 'text';
    rubric: 'speaking-text-v1' | 'speaking-text-v2' | 'speaking-text-v3';
    model: string;
    assessedAt: number;
    quality: 'sufficient' | 'insufficient';
    strength: string;
    improvement: string;
    rewrite: string;
    criteria: {
        name: string;
        evidence: string;
        advice: string;
        score: number | null;
    }[];
    upgrade?: {fromLevel:string;toLevel:string;text:string;why:string};
    acoustic: {
        score: null;
        reason: string;
    };
}
export interface SpeakingAttempt {
    assessment?:SpeakingAssessment;assessmentStatus?:'pending'|'done'|'unavailable';assessmentError?:string;audioRef?:SpeakingAudioRef;
    id: string;
    sessionId: string;
    questionId: string;
    text: string;
    originalText: string;
    source: 'typed' | 'speech';
    hintLevel: number;
    createdAt: number;
    replyStatus: 'pending' | 'done' | 'unavailable';
    reply?: string;
    feedbackStatus: 'ungraded' | 'pending' | 'done' | 'unavailable';
    feedback?: TextFeedback;
}
export interface SpeakingLearning {
    recap?:AssessmentRecap;
    questions: SpeakingQuestion[];
    currentQuestionId: string;
    attempts: SpeakingAttempt[];
    support: 'guided' | 'independent';
    hintLevel: number;
    legacy: boolean;
    reviewOf?: string;
}
export type SpeakingSession = RoleplaySession & {
    schemaVersion: 2;
    revision: number;
    learning: SpeakingLearning;
};
export const speakingId = () => crypto.randomUUID();
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown) => Array.isArray(v) && v.every(x => typeof x === 'string');
/** No question punctuation heuristics: every nonempty line is kept for learner review. */
export function previewQuestions(text: string): string[] {
    return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}
export function makeQuestions(lines: string[]): SpeakingQuestion[] {
    return lines.map(text => ({ id: speakingId(), text, originalText: text, status: 'new', draft: '' }));
}
export function currentQuestion(session: SpeakingSession) {
    return session.learning.questions.find(q => q.id === session.learning.currentQuestionId)!;
}
export function sessionSummary(session: SpeakingSession) {
    const attempts = session.learning.attempts;
    return { total: session.learning.questions.length,
        answered: new Set(attempts.map(a => a.questionId)).size,
        skipped: session.learning.questions.filter(q => q.status === 'skipped' && !attempts.some(a => a.questionId === q.id)).length,
        attempts: attempts.length, graded: attempts.filter(a => a.feedbackStatus === 'done').length,
        pending: attempts.filter(a => a.feedbackStatus === 'pending').length,
        ungraded: attempts.filter(a => a.feedbackStatus !== 'done' && a.feedbackStatus !== 'pending').length };
}
export function addAttempt(session: SpeakingSession, text: string, source: 'typed' | 'speech', originalText = text, attemptId = speakingId()): SpeakingSession {
    const question = currentQuestion(session);
    const attempt: SpeakingAttempt = { id: attemptId, sessionId: session.id, questionId: question.id,
        text, originalText, source, hintLevel: session.learning.hintLevel, createdAt: Date.now(), replyStatus: 'pending', feedbackStatus: 'ungraded' };
    const learning={...session.learning};delete learning.recap;
    return { ...session, learning: { ...learning, questions: session.learning.questions.map(q => q.id === question.id ? { ...q, draft: '', draftOriginal: '', draftSource: 'typed', status: 'answered' } : q),
            attempts: [...session.learning.attempts, attempt] }, messages: [...session.messages, { id: attempt.id, role: 'user', content: text, timestamp: attempt.createdAt }] };
}
/** Attach by identity, never by whichever question happens to be visible. */
export function patchAttempt(session: SpeakingSession, id: string, patch: Partial<Pick<SpeakingAttempt, 'reply' | 'replyStatus' | 'feedback' | 'feedbackStatus' | 'assessment' | 'assessmentStatus' | 'assessmentError' | 'audioRef'>>): SpeakingSession {
    if (!session.learning.attempts.some(a => a.id === id && a.sessionId === session.id))
        return session;
    const learning={...session.learning};if(patch.assessment)delete learning.recap;
    return { ...session, learning: { ...learning,attempts: session.learning.attempts.map(a => a.id === id ? { ...a, ...patch } : a) } };
}
export function initLearning(session: RoleplaySession, lines: string[], support: SpeakingLearning['support'] = 'guided'): SpeakingSession {
    const questions = makeQuestions(lines.length ? lines : [session.topic || 'Conversation']);
    return { ...session, schemaVersion: 2, revision: 0, learning: { questions, currentQuestionId: questions[0].id, attempts: [], support, hintLevel: 0, legacy: false } };
}
function assertBase(value: Record<string, unknown>) {
    if (typeof value.id !== 'string' || !value.id || !Number.isFinite(value.createdAt) || !Number.isFinite(value.updatedAt) ||
        typeof value.topic !== 'string' || !['CEFR', 'IELTS'].includes(String(value.mode)) ||
        !['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'AUTO', 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].includes(value.targetLevel as string | number) || (value.mode === 'CEFR' ? typeof value.targetLevel !== 'string' : (typeof value.targetLevel !== 'number' && value.targetLevel !== 'AUTO')) ||
        !Array.isArray(value.messages) || !value.messages.every(m => obj(m) && typeof m.id === 'string' && ['ai', 'user'].includes(String(m.role)) && typeof m.content === 'string' && Number.isFinite(m.timestamp)) ||
        !Array.isArray(value.assessments) || !value.assessments.every(a => obj(a) && typeof a.id === 'string'))
        throw new Error('Invalid speaking base');
    if (value.scenario != null) {
        const s = value.scenario;
        if (!obj(s) || !['title', 'context', 'userRole', 'aiRole'].every(k => typeof s[k] === 'string') || !Array.isArray(s.objectives) ||
            !s.objectives.every(o => obj(o) && typeof o.id === 'string' && typeof o.description === 'string') || !obj(s.rules))
            throw new Error('Invalid saved scenario');
    }
    if (value.opinionQuestion !== undefined && (!obj(value.opinionQuestion) || typeof value.opinionQuestion.question !== 'string' || typeof value.opinionQuestion.topic !== 'string'))
        throw new Error('Invalid saved opinion');
    if (value.customQuestions !== undefined && !strings(value.customQuestions))
        throw new Error('Invalid saved questions');
}
/** Strict new fields, lenient historical fields: old sessions are never rewritten on read. */
export function assertSpeakingSession(value: unknown): asserts value is SpeakingSession {
    if (!obj(value) || value.schemaVersion !== 2 || typeof value.id !== 'string' || !value.id ||
        !Number.isInteger(value.revision) || Number(value.revision) < 0 || !Number.isFinite(value.updatedAt) ||
        !['roleplay', 'opinions', 'custom_qa'].includes(String(value.speakingType)) || !Array.isArray(value.messages) || !Array.isArray(value.assessments) ||
        !strings(value.suggestions) || !strings(value.completedObjectiveIds) || !obj(value.learning))
        throw new Error('Invalid speaking session');
    assertBase(value);if(value.completedAt!==undefined&&!Number.isFinite(value.completedAt))throw Error('Invalid completion time');
    const l = value.learning;
    if (!Array.isArray(l.questions) || !l.questions.length || !Array.isArray(l.attempts) || !['guided', 'independent'].includes(String(l.support)) ||
        typeof l.legacy !== 'boolean' || !Number.isInteger(l.hintLevel) || Number(l.hintLevel) < 0 || Number(l.hintLevel) > 3)
        throw new Error('Invalid speaking learning state');
    const ids = new Set<string>();
    for (const q of l.questions) {
        if (!obj(q) || typeof q.id !== 'string' || !q.id || ids.has(q.id) || typeof q.text !== 'string' || !q.text.trim() || typeof q.originalText !== 'string' ||
            typeof q.draft !== 'string' || (q.hintsKind!==undefined&&q.hintsKind!=='alternatives') || (q.hintsContextId !== undefined && typeof q.hintsContextId !== 'string') || (q.hintLevel !== undefined && (!Number.isInteger(q.hintLevel) || Number(q.hintLevel) < 0 || Number(q.hintLevel) > 3)) || (q.hints !== undefined && (!strings(q.hints) || q.hints.length > 3)) || (q.draftOriginal !== undefined && typeof q.draftOriginal !== 'string') || (q.draftSource !== undefined && !['typed', 'speech'].includes(String(q.draftSource))) || !['new', 'answered', 'skipped', 'review'].includes(String(q.status)))
            throw new Error('Invalid speaking question');
        ids.add(q.id);
    }
    if (!ids.has(String(l.currentQuestionId)))
        throw new Error('Invalid active speaking question');
    if(l.recap!==undefined)assertRecap(l.recap);
    const attempts = new Set<string>();
    for (const a of l.attempts) {
        if (!obj(a) || typeof a.id !== 'string' || !a.id || attempts.has(a.id) || a.sessionId !== value.id || !ids.has(String(a.questionId)) || typeof a.text !== 'string' ||
            typeof a.originalText !== 'string' || !['typed', 'speech'].includes(String(a.source)) || !Number.isFinite(a.createdAt) ||
            !Number.isInteger(a.hintLevel) || Number(a.hintLevel) < 0 || Number(a.hintLevel) > 3 ||
            !['pending', 'done', 'unavailable'].includes(String(a.replyStatus)) || !['ungraded', 'pending', 'done', 'unavailable'].includes(String(a.feedbackStatus)) ||
            (a.reply !== undefined && typeof a.reply !== 'string'))
            throw new Error('Invalid speaking attempt');
        if(a.assessment!==undefined){assertAssessment(a.assessment);if(a.assessment.subject.attemptId!==a.id||a.assessment.subject.sessionId!==value.id||a.assessment.subject.questionId!==a.questionId)throw Error('Mismatched speaking assessment');}
        if(a.assessmentStatus!==undefined&&!['pending','done','unavailable'].includes(String(a.assessmentStatus)))throw Error('Invalid assessment state');
        if(a.assessmentError!==undefined&&(typeof a.assessmentError!=='string'||a.assessmentError.length>3000))throw Error('Invalid assessment recovery');
        if(a.audioRef!==undefined&&!validSpeakingAudioRef(a.audioRef))throw Error('Invalid audio reference');
        if (a.feedback !== undefined) {
            assertTextFeedback(a.feedback);
            if (a.feedback.criteria.some(c => c.evidence && !String(a.text).includes(c.evidence)))
                throw new Error('Feedback evidence mismatch');
        }
        if (a.feedbackStatus === 'done' && a.feedback === undefined)
            throw new Error('Missing speaking feedback');
        attempts.add(a.id);
    }
}
export function assertTextFeedback(value: unknown): asserts value is TextFeedback {
    const names = ['Relevance', 'Organisation', 'Vocabulary', 'Grammar'];
    if (obj(value) && value.upgrade !== undefined) {
        const u=value.upgrade, levels=['A1','A2','B1','B2','C1','C2'];
        if(!obj(u)||typeof u.fromLevel!=='string'||typeof u.toLevel!=='string'||!levels.includes(u.fromLevel)||u.toLevel!==levels[Math.min(levels.indexOf(u.fromLevel)+1,5)]||typeof u.text!=='string'||!u.text.trim()||u.text.length>2000||typeof u.why!=='string'||!u.why.trim()||u.why.length>1000)throw new Error('Invalid practice upgrade');
    }
    if (!obj(value) || value.source !== 'text' || !['speaking-text-v1', 'speaking-text-v2', 'speaking-text-v3'].includes(String(value.rubric)) || typeof value.model !== 'string' || !Number.isFinite(value.assessedAt) ||
        !['sufficient', 'insufficient'].includes(String(value.quality)) || !['strength', 'improvement', 'rewrite'].every(k => typeof value[k] === 'string') ||
        !obj(value.acoustic) || value.acoustic.score !== null || typeof value.acoustic.reason !== 'string' || !Array.isArray(value.criteria) || value.criteria.length !== 4 || new Set(value.criteria.map(c => obj(c) ? c.name : null)).size !== 4 ||
        !value.criteria.every(c => obj(c) && typeof c.name === 'string' && names.includes(c.name) && (value.rubric !== 'speaking-text-v1' || value.quality !== 'insufficient' || c.score === null) && typeof c.evidence === 'string' && typeof c.advice === 'string' &&
            ((c.score === null && (value.rubric !== 'speaking-text-v3' || value.quality === 'insufficient')) || (typeof c.score === 'number' && Number.isFinite(c.score) && c.score >= 0 && c.score <= 4))))
        throw new Error('Invalid text feedback');
}
export function restoreSpeaking(value: unknown): SpeakingSession {
    if (!obj(value))
        throw new Error('Invalid speaking session');
    if (value.schemaVersion !== undefined) {
        assertSpeakingSession(value);
        return value;
    }
    assertBase(value);
    if (typeof value.id !== 'string' || !Array.isArray(value.messages) || !Array.isArray(value.assessments) || !Number.isFinite(value.updatedAt))
        throw new Error('Invalid legacy speaking session');
    const type = (['roleplay', 'opinions', 'custom_qa'].includes(String(value.speakingType)) ? value.speakingType : 'roleplay') as SpeakingType;
    const base = { ...value, speakingType: type, suggestions: strings(value.suggestions) ? value.suggestions : [], completedObjectiveIds: strings(value.completedObjectiveIds) ? value.completedObjectiveIds : [] } as unknown as RoleplaySession;
    const lines = type === 'custom_qa' && strings(base.customQuestions) && base.customQuestions?.length ? base.customQuestions :
        [base.opinionQuestion?.question || base.scenario?.title || base.topic || 'Conversation'];
    const questions = lines.map((text, index) => ({ id: `${base.id}:legacy:${index}`, text, originalText: text, status: 'new' as const, draft: '' }));
    return { ...base, schemaVersion: 2, revision: 0, learning: { questions,
            currentQuestionId: questions[Math.max(0, Math.min(questions.length - 1, base.currentQuestionIndex || 0))].id,
            attempts: [], support: 'guided', hintLevel: 0, legacy: true } };
}
export function speakingHintContext(session: SpeakingSession): string {
    return session.speakingType === 'roleplay' ? ([...session.messages].reverse().find(m => m.role === 'ai')?.id || session.learning.currentQuestionId) : session.learning.currentQuestionId;
}
export function speakingHints(session: SpeakingSession): string[] {
    const q = currentQuestion(session);
    return q.hintsKind==='alternatives' && q.hintsContextId === speakingHintContext(session) ? q.hints || [] : [];
}
