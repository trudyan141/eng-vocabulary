import type { RoleplayObjective } from '@/types/roleplay';

/** Replayed completions and unknown IDs never become extra objectives. */
export function completedObjectives(objectives: RoleplayObjective[], ids: string[]): string[] {
  const valid = new Set(objectives.map(item => item.id));
  return [...new Set(ids)].filter(id => valid.has(id));
}

/** Compatibility for already saved closing replies without an explicit completion signal. */
export function isClosingReply(text: string): boolean {
  return !text.includes('?') && /^(goodbye\b|bye\b|have a (?:great|good|wonderful|nice) (?:day|evening|trip|flight)\b|thank you for (?:flying|dining|visiting|joining)\b)/i.test(text.trim());
}
export function speakingTextScore(attempts: import('./speaking-learning').SpeakingAttempt[]) {
  const graded = attempts.filter(a => a.feedbackStatus === 'done' && a.feedback?.criteria.length === 4 && a.feedback.criteria.every(c => typeof c.score === 'number'));
  const total = graded.reduce((sum,a) => sum + a.feedback!.criteria.reduce((s,c) => s + c.score!,0),0);
  return { score: graded.length ? Math.round(total / (graded.length * 16) * 100) : null, graded: graded.length, total: attempts.length };
}
export function isEndConversationCommand(text: string): boolean {
  return /^(?:end(?:\s+(?:the|this))?\s+(?:conversation|session)|finish(?:\s+(?:the|this))?\s+(?:conversation|session)|kết thúc(?:\s+(?:hội thoại|buổi học|cuộc trò chuyện))?)[.!\s]*$/i.test(text.trim());
}
export function isEndConversationRequest(text: string): boolean {
  return isEndConversationCommand(text) || /\b(?:goodbye|bye bye)\b[.!\s]*$/i.test(text.trim());
}
export function objectivesFinished(session: Pick<import('@/types/roleplay').RoleplaySession,'scenario'|'completedObjectiveIds'>): boolean {
  const objectives = session.scenario?.objectives || [];
  return objectives.length > 0 && completedObjectives(objectives,session.completedObjectiveIds).length === new Set(objectives.map(o=>o.id)).size;
}
