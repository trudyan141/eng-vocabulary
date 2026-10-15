import type { GeneratedStory, ReadingMode, ConversationLine, VocabularyWord, VoicePair } from '@/types/reading';
import { LearningError } from './learning/errors';

const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const invalid = () => new LearningError('invalid_content', 'Bài đọc thiếu nội dung hoặc sai định dạng. Hãy thử tạo lại bài.', 422);

/** The provider must return real reading text, not merely valid JSON. */
export function readingResponseSchema(mode: ReadingMode): Record<string, unknown> {
  return {
    type: 'object',
    required: ['title', mode === 'conversation' ? 'conversationLines' : 'content'],
    properties: {
      title: { type: 'string' }, content: { type: 'string' },
      conversationLines: { type: 'array', items: {
        type: 'object', required: ['speaker', 'text', 'gender'],
        properties: { speaker: { type: 'string' }, text: { type: 'string' }, gender: { type: 'string', enum: ['male', 'female'] } },
      } },
      voicePair: { type: 'string', enum: ['male-male', 'male-female', 'female-female'] },
      vocabularyWords: { type: 'array', items: {
        type: 'object', required: ['word', 'meaning'],
        properties: { word: { type: 'string' }, meaning: { type: 'string' }, partOfSpeech: { type: 'string' } },
      } },
      cefrLevel: { type: 'string' }, ieltsLevel: { type: 'string' }, duration: { type: 'number' }, topic: { type: 'string' },
    },
  };
}

export function parseReadingMaterial(value: unknown, mode: ReadingMode) {
  if (!object(value) || !text(value.title)) throw invalid();
  const vocabularyWords: VocabularyWord[] = [];
  if (value.vocabularyWords != null) {
    if (!Array.isArray(value.vocabularyWords)) throw invalid();
    for (const word of value.vocabularyWords) {
      if (!object(word) || !text(word.word) || !text(word.meaning) ||
          (word.partOfSpeech != null && typeof word.partOfSpeech !== 'string')) throw invalid();
      vocabularyWords.push({ word: word.word, meaning: word.meaning, partOfSpeech: (word.partOfSpeech ?? undefined) as string | undefined });
    }
  }
  let conversationLines: ConversationLine[] | undefined;
  let voicePair: VoicePair | undefined;
  let content: string;
  if (mode === 'conversation') {
    if (!Array.isArray(value.conversationLines) || value.conversationLines.length === 0) throw invalid();
    conversationLines = value.conversationLines.map(line => {
      if (!object(line) || !text(line.speaker) || !text(line.text) || !['male', 'female'].includes(String(line.gender))) throw invalid();
      return { speaker: line.speaker, text: line.text, gender: line.gender as ConversationLine['gender'] };
    });
    if (value.voicePair != null && !['male-male', 'male-female', 'female-female'].includes(String(value.voicePair))) throw invalid();
    voicePair = (value.voicePair ?? undefined) as VoicePair | undefined;
    content = conversationLines.map(line => `${line.speaker}: ${line.text}`).join('\n\n');
  } else {
    if (!text(value.content)) throw invalid();
    content = value.content;
  }
  return { title: value.title, content, vocabularyWords, conversationLines, voicePair };
}

/** Used before displaying/saving network data and before opening existing history. Never writes storage. */
export function parseGeneratedReadingStory(value: unknown, expectedMode?: ReadingMode): GeneratedStory {
  if (!object(value) || !text(value.id) || !text(value.createdAt) ||
      !text(value.cefrLevel) || !['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(value.cefrLevel) ||
      typeof value.duration !== 'number' || !Number.isFinite(value.duration) || value.duration <= 0 ||
      (value.mode != null && value.mode !== 'story' && value.mode !== 'conversation')) throw invalid();
  const mode = value.mode === 'conversation' ? 'conversation' : 'story';
  if (expectedMode && mode !== expectedMode) throw invalid();
  for (const key of ['imageUrl', 'topic', 'ieltsLevel']) {
    if (value[key] != null && typeof value[key] !== 'string') throw invalid();
  }
  return { ...value, ...parseReadingMaterial(value, mode), mode } as GeneratedStory;
}
