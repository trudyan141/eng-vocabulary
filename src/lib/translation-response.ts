/** Reject empty/malformed output and source echoes before displaying or caching it. */
export function validateTranslation(value: unknown, source: string, from = 'en', to = 'vi'): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Invalid translation');
  const normalize = (text: string) => text.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  if (from !== to && normalize(value) === normalize(source)) throw new Error('Untranslated source');
  return value.trim();
}
