import { getWordByText, saveFlashcard, saveWord } from '@/services/storage';
import type { SavedWord } from '@/types';

export async function saveIeltsPhraseToFlashcards(input: {
  word: string;
  meaningVi: string;
  ipa?: string;
  example?: string;
  exampleVi?: string;
  synonym?: string;
}): Promise<{ status: 'added' | 'exists' }> {
  const cleanWord = input.word.trim();
  const existing = await getWordByText(cleanWord);
  if (existing) {
    return { status: 'exists' };
  }

  const now = Date.now();
  const id = `ielts-w-${now}-${Math.random().toString(36).slice(2, 6)}`;

  const wordObj: SavedWord = {
    id,
    word: cleanWord,
    vietnameseMeaning: input.meaningVi,
    ukIpa: input.ipa,
    meanings: [
      {
        partOfSpeech: 'phrase',
        definitions: [
          {
            definition: input.meaningVi,
            synonyms: input.synonym ? [input.synonym] : [],
            antonyms: [],
            example: input.example,
          },
        ],
        synonyms: input.synonym ? [input.synonym] : [],
        antonyms: [],
      },
    ],
    examples: input.example
      ? [
          {
            id: `ex-${now}`,
            text: input.example,
            category: 'general',
            vietnameseTranslation: input.exampleVi || input.meaningVi,
          },
        ]
      : [],
    createdAt: now,
    updatedAt: now,
  };

  await saveWord(wordObj);
  await saveFlashcard({
    wordId: id,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: now,
  });

  return { status: 'added' };
}
