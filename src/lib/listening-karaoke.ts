export interface KaraokeToken {
  text: string;
  wordIndex: number | null;
  start: number;
  end: number;
}
export interface KaraokeWordTiming { start: number; end: number }
export interface KaraokeBoundary { text: string; start: number; end: number }

/** Match provider word events to the script's word order; unmatched words keep a playback-time fallback. */
export function mapKaraokeBoundaries(script: string, boundaries: KaraokeBoundary[]): Array<KaraokeWordTiming | null> {
  const words = buildKaraokeTokens(script).filter(token => token.wordIndex !== null);
  const timings: Array<KaraokeWordTiming | null> = words.map(() => null);
  let cursor = 0;
  for (const boundary of boundaries) {
    const spoken = boundary.text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    if (!spoken || !Number.isFinite(boundary.start) || !Number.isFinite(boundary.end) || boundary.start < 0 || boundary.end <= boundary.start) continue;
    for (let index = cursor; index < words.length; index++) {
      const expected = words[index].text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
      if (expected === spoken) {
        timings[index] = { start: boundary.start, end: boundary.end };
        cursor = index + 1;
        break;
      }
    }
  }
  return timings;
}

/** Preserve whitespace and estimate word beats by word length and punctuation. */
export function buildKaraokeTokens(script: string): KaraokeToken[] {
  const parts = script.match(/\s+|[^\s]+/gu) || [];
  const words = parts.filter(part => !/^\s+$/u.test(part));
  const weights = words.map(word => {
    const letters = word.replace(/[^\p{L}\p{N}]/gu, '').length;
    const pause = /[.!?…]["')\]}»]*$/u.test(word) ? 1.6 : /[,;:]["')\]}»]*$/u.test(word) ? 0.8 : 0;
    return Math.max(2, letters) + pause;
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let wordIndex = 0;
  let elapsed = 0;
  return parts.map(text => {
    if (/^\s+$/u.test(text)) return { text, wordIndex: null, start: 0, end: 0 };
    const weight = weights[wordIndex];
    const token = { text, wordIndex, start: total ? elapsed / total : 0, end: total ? (elapsed + weight) / total : 1 };
    elapsed += weight;
    wordIndex += 1;
    return token;
  });
}

export function activeKaraokeWord(tokens: KaraokeToken[], currentTime: number, duration: number, timings?: Array<KaraokeWordTiming | null>) {
  if (!tokens.length || !Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) return -1;
  const progress = Math.max(0, Math.min(1, currentTime / duration));
  const words = tokens.filter(token => token.wordIndex !== null);
  if (!words.length) return -1;
  const exact = words.filter(token => !!timings?.[token.wordIndex!]);
  const speaking = exact.find(token => {
    const timing = timings![token.wordIndex!]!;
    return currentTime >= timing.start && currentTime < timing.end;
  });
  if (speaking) return speaking.wordIndex!;
  const lastSpoken = [...exact].reverse().find(token => timings![token.wordIndex!]!.end <= currentTime);
  if (lastSpoken && exact.some(token => timings![token.wordIndex!]!.start > currentTime)) return lastSpoken.wordIndex!;
  if (exact.length && currentTime >= timings![exact[exact.length - 1].wordIndex!]!.end) return exact[exact.length - 1].wordIndex!;
  const active = words.find(token => {
    const index = token.wordIndex!;
    const timing = timings?.[index];
    return timing ? currentTime < timing.end : progress < token.end;
  });
  return active?.wordIndex ?? words[words.length - 1].wordIndex ?? -1;
}
