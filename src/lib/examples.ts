// Example sentence handling - ONLY use dictionary API examples
// No auto-generation with templates (they produce nonsense)

export type ExampleCategory = 'dictionary' | 'general';

export interface ExampleWithTranslation {
  text: string;
  category: ExampleCategory;
  vietnameseTranslation?: string;
}

// Simply return examples from dictionary API - no template generation
export function processExamples(
  dictionaryExamples: string[]
): ExampleWithTranslation[] {
  return dictionaryExamples.map((text, index) => ({
    text,
    category: 'dictionary' as ExampleCategory,
  }));
}

// Return message when no examples available
export function getNoExamplesMessage(): string {
  return "No example sentences available from dictionary.";
}
