import { CORE_VOCAB_A, type IeltsCoreVocabItem } from './core-vocab-a';
import { CORE_VOCAB_B } from './core-vocab-b';

export type { IeltsCoreVocabItem };

export const CORE_VOCAB_300: IeltsCoreVocabItem[] = [...CORE_VOCAB_A, ...CORE_VOCAB_B];

export const CORE_VOCAB_TOPICS: string[] = Array.from(
  new Set(CORE_VOCAB_300.map((item) => item.topic))
);
