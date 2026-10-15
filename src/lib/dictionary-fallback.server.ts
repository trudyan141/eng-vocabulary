import { load } from 'cheerio';
import type { DictionaryEntry } from '@/types';

const plain = (value: unknown) => {
  if (typeof value !== 'string') return '';
  const $ = load(value);
  $('script, style').remove();
  return $.text().replace(/\s+/g, ' ').trim();
};

/** Wikimedia's definition endpoint contains markup. Keep only English plain text. */
export function parseWiktionary(value: unknown, word: string): DictionaryEntry[] | null {
  if (!value || typeof value !== 'object' || !('en' in value) || !Array.isArray(value.en)) return null;
  const meanings = value.en.flatMap(section => {
    if (!section || typeof section.partOfSpeech !== 'string' || !Array.isArray(section.definitions)) return [];
    const definitions = section.definitions.flatMap((item: { definition?: unknown; examples?: unknown }) => {
      const definition = plain(item?.definition);
      if (!definition) return [];
      const example = Array.isArray(item.examples) ? plain(item.examples[0]) : '';
      return [{ definition, ...(example ? { example } : {}), synonyms: [], antonyms: [] }];
    });
    return definitions.length ? [{ partOfSpeech: section.partOfSpeech.toLowerCase(), definitions, synonyms: [], antonyms: [] }] : [];
  });
  return meanings.length ? [{ word, phonetics: [], meanings,
    license: { name: 'Wiktionary · CC BY-SA', url: 'https://en.wiktionary.org/wiki/Wiktionary:Copyrights' },
    sourceUrls: [`https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`] }] : null;
}
