import { LearningError } from './learning/errors';

/** Provider lists are optional for short replies and may be absent in older sessions. */
export function roleplayTextList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

const invalid = (field?: string) => new LearningError('invalid_content',
  `Phản hồi AI chưa đúng định dạng.${field ? ` Trường lỗi: ${field}.` : ''} Bạn có thể gửi lại câu trả lời.`, 422);
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Check JSON before React state changes; TypeScript types cannot validate network data. */
export function validateRoleplayResponse(value: unknown, action: string): void {
  if (!object(value)) throw invalid();
  const requiredText = (item: unknown, field?: string) => {
    if (typeof item !== 'string' || !item.trim()) throw invalid(field);
  };
  const optionalList = (item: unknown) => {
    if (item != null && (!Array.isArray(item) || item.some(entry => typeof entry !== 'string'))) throw invalid();
  };
  if (action !== 'regenerateSuggestions') requiredText(value.aiMessage, 'aiMessage');
  optionalList(value.suggestions);
  if (value.assessment != null) {
    if (!object(value.assessment)) throw invalid();
    for (const key of ['strengths', 'issues', 'quickFixes', 'whyThisIsHigher']) optionalList(value.assessment[key]);
    for (const key of ['estimatedCEFR', 'levelJustification', 'improvedAnswerOneLevelUp', 'improvedAnswerTwoLevelsUp', 'improvedAnswerNative', 'pronunciationNotes', 'vocabularyNotes', 'phrasesNotes']) {
      if (value.assessment[key] != null && typeof value.assessment[key] !== 'string') throw invalid();
    }
    for (const key of ['estimatedIELTS', 'pronunciationLevel', 'vocabularyLevel', 'phrasesLevel']) {
      const item = value.assessment[key];
      if (item != null && typeof item !== 'string' && typeof item !== 'number') throw invalid();
    }
  }
  const objectives = (items: unknown) => {
    if (!Array.isArray(items)) throw invalid();
    for (const item of items) {
      if (!object(item)) throw invalid();
      requiredText(item.id);
      requiredText(item.description);
      if (item.hint != null && typeof item.hint !== 'string') throw invalid();
    }
  };
  if (action === 'generateScenario') {
    if (!object(value.scenario)) throw invalid('scenario');
    if (!object(value.scenario.rules)) throw invalid('scenario.rules');
    for (const key of ['title', 'context', 'userRole', 'aiRole']) requiredText(value.scenario[key], `scenario.${key}`);
    objectives(value.scenario.objectives);
  }
  if (action === 'generateOpinionQuestion') {
    requiredText(value.question);
    requiredText(value.topic);
  }
  if (value.newObjectives != null) objectives(value.newObjectives);
  if (value.objectiveCompleted != null) objectives([value.objectiveCompleted]);
}
