import {normalizeAnswer} from './grade';

/** Stable within an attempt (including reload); a new attempt supplies a new seed. */
export function shuffleSentenceChunks(chunks: readonly string[], answer: string, seed: string): string[] {
  const shuffled = [...chunks];
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const target = normalizeAnswer(answer);
  const revealsAnswer = () => normalizeAnswer(shuffled.join(' ')) === target
    || normalizeAnswer([...shuffled].reverse().join(' ')) === target;
  if (!revealsAnswer()) return shuffled;
  // Avoid accidentally dealing the answer forwards or backwards. For very short
  // or identical chunks, there may be no other meaningful arrangement.
  for (let i = 0; i < shuffled.length; i++) {
    for (let j = i + 1; j < shuffled.length; j++) {
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      if (!revealsAnswer()) return shuffled;
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  }
  return shuffled;
}
