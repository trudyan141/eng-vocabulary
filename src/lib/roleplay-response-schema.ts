import type { RoleplayAPIRequest } from '@/types/roleplay';

const text = { type: 'string' };
const textList = { type: 'array', items: text };
const objective = {
  type: 'object', required: ['id', 'description'],
  properties: { id: text, description: text, hint: text },
};
const assessment = {
  type: ['object', 'null'],
  required: ['strengths', 'issues', 'quickFixes', 'improvedAnswerOneLevelUp', 'whyThisIsHigher'],
  properties: {
    estimatedCEFR: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
    estimatedIELTS: { type: 'number' }, levelJustification: text,
    strengths: textList, issues: textList, quickFixes: textList,
    improvedAnswerOneLevelUp: text, whyThisIsHigher: textList,
    improvedAnswerTwoLevelsUp: text, improvedAnswerNative: text,
    pronunciationLevel: { type: ['string', 'number'] },
    vocabularyLevel: { type: ['string', 'number'] }, phrasesLevel: { type: ['string', 'number'] },
    pronunciationNotes: text, vocabularyNotes: text, phrasesNotes: text,
  },
};

/** Match each action's actual response instead of permitting any JSON object. */
export function roleplayResponseSchema(action: RoleplayAPIRequest['action']): Record<string, unknown> {
  const common = { aiMessage: text, suggestions: textList };
  switch (action) {
    case 'generateScenario':
      return {
        type: 'object', required: ['scenario', 'aiMessage', 'suggestions'],
        properties: { ...common, scenario: {
          type: 'object', required: ['title', 'userRole', 'aiRole', 'context', 'objectives', 'rules'],
          properties: { title: text, userRole: text, aiRole: text, context: text,
            objectives: { type: 'array', items: objective },
            rules: { type: 'object', required: ['tone', 'maxUserSentences', 'aiResponseLength'],
              properties: { tone: { type: 'string', enum: ['friendly', 'formal', 'casual', 'professional', 'neutral'] },
                maxUserSentences: { type: 'number' }, aiResponseLength: { type: 'string', enum: ['short', 'medium', 'long'] } },
            },
          },
        } },
      };
    case 'generateOpinionQuestion':
      return { type: 'object', required: ['question', 'topic', 'aiMessage', 'suggestions'], properties: { ...common, question: text, topic: text } };
    case 'regenerateSuggestions':
      return { type: 'object', required: ['suggestions'], properties: { suggestions: textList } };
    case 'continueCustomQA':
      return { type: 'object', required: ['aiMessage', 'suggestions', 'navigation'], properties: { ...common, assessment, navigation: { type: 'string', enum: ['next', 'retry', 'none'] } } };
    case 'continueOpinion':
      return { type: 'object', required: ['aiMessage', 'suggestions'], properties: { ...common, assessment } };
    case 'continueRoleplayAndAssess':
      return { type: 'object', required: ['aiMessage', 'suggestions'], properties: {
        ...common, assessment, objectiveCompleted: { ...objective, type: ['object', 'null'] },
        allObjectivesCompleted: { type: 'boolean' }, newObjectives: { type: ['array', 'null'], items: objective },
      } };
  }
}
