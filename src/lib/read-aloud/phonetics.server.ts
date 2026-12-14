import { dictionary } from 'cmu-pronouncing-dictionary';
import type {
  AnalyzedParagraph,
  LinkingSpot,
  LinkingType,
  ParagraphWordToken,
} from './types';

const ARPABET_TO_IPA: Record<string, string> = {
  AA: 'ɑ',
  AE: 'æ',
  AH: 'ʌ',
  AH0: 'ə',
  AO: 'ɔ',
  AW: 'aʊ',
  AY: 'aɪ',
  B: 'b',
  CH: 'tʃ',
  D: 'd',
  DH: 'ð',
  EH: 'ɛ',
  ER: 'ɜr',
  ER0: 'ər',
  EY: 'eɪ',
  F: 'f',
  G: 'ɡ',
  HH: 'h',
  IH: 'ɪ',
  IY: 'i',
  JH: 'dʒ',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  NG: 'ŋ',
  OW: 'oʊ',
  OY: 'ɔɪ',
  P: 'p',
  R: 'r',
  S: 's',
  SH: 'ʃ',
  T: 't',
  TH: 'θ',
  UH: 'ʊ',
  UW: 'u',
  V: 'v',
  W: 'w',
  Y: 'j',
  Z: 'z',
  ZH: 'ʒ',
};

const VOWELS = new Set([
  'AA',
  'AE',
  'AH',
  'AO',
  'AW',
  'AY',
  'EH',
  'ER',
  'EY',
  'IH',
  'IY',
  'OW',
  'OY',
  'UH',
  'UW',
]);

const ROUNDED_VOWELS = new Set(['UW', 'OW', 'AW']);
const FRONT_VOWELS = new Set(['IY', 'EY', 'AY', 'OY']);
const ENDING_WARNING_PHONEMES = new Set([
  'S',
  'Z',
  'T',
  'D',
  'K',
  'P',
  'F',
  'V',
  'TH',
  'DH',
  'SH',
  'ZH',
  'CH',
  'JH',
]);

function stripStress(phoneme: string): string {
  return phoneme.replace(/[012]$/, '');
}

function isVowel(phoneme: string): boolean {
  return VOWELS.has(stripStress(phoneme));
}

export function lookupArpabet(word: string): string[] | undefined {
  const lower = word.toLowerCase().replace(/[^a-z']/g, '');
  if (!lower) return undefined;
  const direct = dictionary[lower];
  if (direct) return direct.split(' ');
  const stripped = lower.replace(/^'+|'+$/g, '');
  if (stripped && dictionary[stripped]) return dictionary[stripped].split(' ');
  return undefined;
}

export function arpabetToIpa(phones: string[]): string {
  const parts = phones.map((p) => {
    const stress = p.endsWith('1') ? 'ˈ' : p.endsWith('2') ? 'ˌ' : '';
    const base = stripStress(p);
    const mapped = ARPABET_TO_IPA[p] ?? ARPABET_TO_IPA[base] ?? base.toLowerCase();
    return stress + mapped;
  });
  return `/${parts.join('')}/`;
}

function endingWarningFor(phones: string[] | undefined): string | undefined {
  if (!phones?.length) return undefined;
  const last = stripStress(phones[phones.length - 1]);
  if (!ENDING_WARNING_PHONEMES.has(last)) return undefined;
  return ARPABET_TO_IPA[last] ?? last.toLowerCase();
}

function hasPunctuationBreakBetween(
  paragraphText: string,
  firstWord: string,
  secondWord: string,
  searchFrom: number,
): { hasBreak: boolean; nextOffset: number } {
  const idxA = paragraphText.indexOf(firstWord, searchFrom);
  if (idxA < 0) return { hasBreak: false, nextOffset: searchFrom };
  const afterA = idxA + firstWord.length;
  const idxB = paragraphText.indexOf(secondWord, afterA);
  if (idxB < 0) return { hasBreak: false, nextOffset: afterA };
  const between = paragraphText.slice(afterA, idxB);
  const hasBreak =
    /[,.;:!?()[\]"“”'—–\-/]$/.test(firstWord) ||
    /^[,.;:!?()[\]"“”'—–\-/]/.test(secondWord) ||
    /[,.;:!?()[\]"“”'—–\-/]/.test(between);
  return { hasBreak, nextOffset: afterA };
}

function detectPairLinking(
  tokenA: ParagraphWordToken,
  tokenB: ParagraphWordToken,
  paragraphIndex: number,
): LinkingSpot | null {
  const phonesA = tokenA.arpabet;
  const phonesB = tokenB.arpabet;
  if (!phonesA?.length || !phonesB?.length) return null;

  const lastA = stripStress(phonesA[phonesA.length - 1]);
  const prevA = phonesA.length > 1 ? stripStress(phonesA[phonesA.length - 2]) : null;
  const firstB = stripStress(phonesB[0]);
  const phrase = `${tokenA.clean} ${tokenB.clean}`;
  const id = `auto-${paragraphIndex}-${tokenA.index}-${tokenB.index}`;

  // 1. Assimilation / Palatalization (e.g. did you, would you, don't you)
  if (
    (lastA === 'D' || lastA === 'T' || lastA === 'S' || lastA === 'Z') &&
    firstB === 'Y' &&
    ['you', 'your', "you're", "you've", "you'll"].includes(tokenB.clean)
  ) {
    const glide = lastA === 'D' || lastA === 'Z' ? 'dʒ' : 'tʃ';
    return {
      id,
      paragraphIndex,
      wordStartIndex: tokenA.index,
      wordEndIndex: tokenB.index,
      phrase,
      type: 'assimilation',
      ipaHint: `/${glide}u/`,
      pronunciationGuide: `${tokenA.clean}‿${tokenB.clean} (biến âm /${glide}/)`,
      explanationVi: `Âm cuối /${ARPABET_TO_IPA[lastA]}/ gặp /j/ của "${tokenB.clean}" thường biến âm nhẹ thành /${glide}/.`,
      source: 'auto',
    };
  }

  // 2. Catenation: Consonant -> Vowel (excluding /h/ which is silent only in weak pronouns, keep clean)
  if (!isVowel(lastA) && isVowel(firstB) && lastA !== 'NG') {
    const consIpa = ARPABET_TO_IPA[lastA] ?? lastA.toLowerCase();
    return {
      id,
      paragraphIndex,
      wordStartIndex: tokenA.index,
      wordEndIndex: tokenB.index,
      phrase,
      type: 'catenation',
      ipaHint: `/${consIpa}/ + nguyên âm`,
      pronunciationGuide: `${tokenA.clean}‿${tokenB.clean}`,
      explanationVi: `Nối phụ âm cuối /${consIpa}/ của "${tokenA.clean}" sang nguyên âm đầu của "${tokenB.clean}".`,
      source: 'auto',
    };
  }

  // 3. Intrusion: Vowel -> Vowel (/w/ or /j/)
  if (isVowel(lastA) && isVowel(firstB)) {
    if (ROUNDED_VOWELS.has(lastA)) {
      return {
        id,
        paragraphIndex,
        wordStartIndex: tokenA.index,
        wordEndIndex: tokenB.index,
        phrase,
        type: 'intrusion',
        ipaHint: '/w/',
        pronunciationGuide: `${tokenA.clean}‿(w)‿${tokenB.clean}`,
        explanationVi: `Chèn âm lướt nhẹ /w/ giữa "${tokenA.clean}" và "${tokenB.clean}" để đọc mượt hơn.`,
        source: 'auto',
      };
    }
    if (FRONT_VOWELS.has(lastA)) {
      return {
        id,
        paragraphIndex,
        wordStartIndex: tokenA.index,
        wordEndIndex: tokenB.index,
        phrase,
        type: 'intrusion',
        ipaHint: '/j/',
        pronunciationGuide: `${tokenA.clean}‿(j)‿${tokenB.clean}`,
        explanationVi: `Chèn âm lướt nhẹ /j/ giữa "${tokenA.clean}" và "${tokenB.clean}" để không bị khựng.`,
        source: 'auto',
      };
    }
  }

  // 4. Gemination: Same consonant at boundary
  if (!isVowel(lastA) && lastA === firstB && !['CH', 'JH'].includes(lastA)) {
    const consIpa = ARPABET_TO_IPA[lastA] ?? lastA.toLowerCase();
    return {
      id,
      paragraphIndex,
      wordStartIndex: tokenA.index,
      wordEndIndex: tokenB.index,
      phrase,
      type: 'gemination',
      ipaHint: `/${consIpa}/`,
      pronunciationGuide: `${tokenA.clean}‿${tokenB.clean} (giữ 1 nhịp /${consIpa}/)`,
      explanationVi: `Hai âm /${consIpa}/ giống nhau gặp nhau: giữ một nhịp rồi bật sang "${tokenB.clean}", không bật 2 lần cứng.`,
      source: 'auto',
    };
  }

  // 5. Elision: /t/ or /d/ after consonant, followed by consonant
  if ((lastA === 'T' || lastA === 'D') && prevA && !isVowel(prevA) && !isVowel(firstB)) {
    const dropped = lastA.toLowerCase();
    return {
      id,
      paragraphIndex,
      wordStartIndex: tokenA.index,
      wordEndIndex: tokenB.index,
      phrase,
      type: 'elision',
      ipaHint: `nuốt /${dropped}/`,
      pronunciationGuide: `${tokenA.clean.slice(0, -1)}(${tokenA.clean.slice(-1)}) ${tokenB.clean}`,
      explanationVi: `Âm /${dropped}/ đứng giữa cụm phụ âm thường được đọc lướt/nuốt nhẹ khi nói tự nhiên.`,
      source: 'auto',
    };
  }

  return null;
}

export function analyzeReadAloudParagraphs(paragraphs: string[]): {
  analyzed: AnalyzedParagraph[];
  linkingSpots: LinkingSpot[];
} {
  const analyzed: AnalyzedParagraph[] = [];
  const linkingSpots: LinkingSpot[] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const rawText = paragraphs[pIdx] ?? '';
    const rawTokens = rawText.trim().split(/\s+/).filter(Boolean);
    const tokens: ParagraphWordToken[] = rawTokens.map((text, index) => {
      const clean = text.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, '');
      const arpabet = lookupArpabet(clean);
      const ipa = arpabet ? arpabetToIpa(arpabet) : undefined;
      const endingSoundWarning = endingWarningFor(arpabet);
      return { index, text, clean, ipa, arpabet, endingSoundWarning };
    });

    analyzed.push({ index: pIdx, text: rawText, tokens });

    let searchOffset = 0;
    for (let i = 0; i < tokens.length - 1; i++) {
      const tokenA = tokens[i];
      const tokenB = tokens[i + 1];
      const { hasBreak, nextOffset } = hasPunctuationBreakBetween(
        rawText,
        tokenA.text,
        tokenB.text,
        searchOffset,
      );
      searchOffset = nextOffset;
      if (hasBreak || !tokenA.clean || !tokenB.clean) continue;

      const spot = detectPairLinking(tokenA, tokenB, pIdx);
      if (spot) {
        linkingSpots.push(spot);
      }
    }
  }

  return { analyzed, linkingSpots };
}

export function findPhraseSpanInParagraphs(
  paragraphs: string[],
  phrase: string,
  preferredParagraphIndex?: number,
): { paragraphIndex: number; wordStartIndex: number; wordEndIndex: number; sentence: string } | null {
  const cleanTarget = phrase
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, ''))
    .filter(Boolean);

  if (!cleanTarget.length) return null;

  const order =
    typeof preferredParagraphIndex === 'number' &&
    preferredParagraphIndex >= 0 &&
    preferredParagraphIndex < paragraphs.length
      ? [
          preferredParagraphIndex,
          ...paragraphs.map((_, idx) => idx).filter((idx) => idx !== preferredParagraphIndex),
        ]
      : paragraphs.map((_, idx) => idx);

  for (const pIdx of order) {
    const pText = paragraphs[pIdx];
    const words = pText.trim().split(/\s+/).filter(Boolean);
    const cleaned = words.map((w) =>
      w.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, ''),
    );
    for (let i = 0; i <= cleaned.length - cleanTarget.length; i++) {
      let match = true;
      for (let j = 0; j < cleanTarget.length; j++) {
        if (cleaned[i + j] !== cleanTarget[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        return {
          paragraphIndex: pIdx,
          wordStartIndex: i,
          wordEndIndex: i + cleanTarget.length - 1,
          sentence: pText,
        };
      }
    }
  }
  return null;
}

export function validateLinkingType(type: unknown): LinkingType {
  const valid: LinkingType[] = [
    'catenation',
    'intrusion',
    'gemination',
    'elision',
    'assimilation',
    'weak_form',
    'ending_sound',
  ];
  return valid.includes(type as LinkingType) ? (type as LinkingType) : 'catenation';
}
