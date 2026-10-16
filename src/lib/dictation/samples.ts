import type { DictationSession, DictationSpec } from '@/types/dictation';
import { parseDictationMaterial } from './schema';
export const DICTATION_SAMPLES = [
  { id: 'morning', title: 'A quiet morning', level: 'A1' as const, sentences: [
    'I wake up early today.', 'The sky is blue.', 'I open my window.', 'A small bird is singing.', 'I make some warm tea.',
    'My cat sits beside me.', 'We watch the street together.', 'A bus stops near my house.', 'I put on my shoes.', 'It is time to go outside.',
  ] },
  { id: 'market', title: 'A visit to the market', level: 'A2' as const, sentences: [
    'On Saturday, Anna walks to the local market.', 'She wants to buy some vegetables for dinner.', 'The market is busy, but everyone looks friendly.',
    'An old man sells tomatoes near the entrance.', 'He tells Anna that they come from his garden.', 'She chooses a small bag of red tomatoes.',
    'Then she notices a woman selling fresh bread.', 'The warm bread smells wonderful in the morning air.', 'Anna buys a loaf and puts it in her basket.',
    'On her way home, she meets her neighbor.', 'They decide to cook dinner together that evening.', 'Anna is happy that a simple trip brings people together.',
  ] },
];
export function generatedDictation(material: unknown, spec: DictationSpec, materialSource: 'ai' | 'sample' = 'ai'): DictationSession {
  const parsed = parseDictationMaterial(material, spec);
  return { schemaVersion: 1, revision: 0, source: 'generated', materialSource, id: `dict_${crypto.randomUUID()}`, title: parsed.title, spec, level: spec.level,
    createdAt: new Date().toISOString(), segments: parsed.sentences.map((text, id) => ({ id, text })), completedSegments: [], progress: 0 };
}
export function sampleDictation(id: string): DictationSession {
  const sample = DICTATION_SAMPLES.find(s => s.id === id);
  if (!sample) throw Error('Không tìm thấy bài mẫu.');
  return generatedDictation(sample, { topic: sample.title, level: sample.level, sentenceCount: sample.sentences.length, extraInstructions: '' }, 'sample');
}
