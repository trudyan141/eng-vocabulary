import type {
  CriterionFeedback,
  LinkingEvaluation,
  ReadAloudAttempt,
  ReadAloudCriteriaKey,
  ReadAloudCriteriaScores,
  WordIssue,
} from './types';

export const CRITERIA_LABELS: Record<
  ReadAloudCriteriaKey,
  { title: string; subtitle: string; weightOff: number; weightOn: number }
> = {
  wordAccuracy: {
    title: 'Đọc đúng & đủ từ',
    subtitle: 'Word Accuracy',
    weightOff: 0.2,
    weightOn: 0.15,
  },
  pronunciationEnding: {
    title: 'Phát âm rõ & Âm cuối',
    subtitle: 'Pronunciation & Ending Sounds',
    weightOff: 0.3,
    weightOn: 0.25,
  },
  wordStress: {
    title: 'Trọng âm từ',
    subtitle: 'Word Stress',
    weightOff: 0.2,
    weightOn: 0.15,
  },
  pacingFluency: {
    title: 'Nhịp ngắt nghỉ & Trôi chảy',
    subtitle: 'Pacing & Fluency',
    weightOff: 0.15,
    weightOn: 0.15,
  },
  intonationStress: {
    title: 'Ngữ điệu & Trọng âm câu',
    subtitle: 'Intonation & Sentence Stress',
    weightOff: 0.15,
    weightOn: 0.15,
  },
  connectedSpeech: {
    title: 'Nối âm & Biến âm tự nhiên',
    subtitle: 'Connected Speech',
    weightOff: 0,
    weightOn: 0.15,
  },
};

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeOverallScore(
  scores: ReadAloudCriteriaScores,
  linkingEnabled: boolean,
): number {
  if (!linkingEnabled) {
    const total =
      scores.wordAccuracy * 0.2 +
      scores.pronunciationEnding * 0.3 +
      scores.wordStress * 0.2 +
      scores.pacingFluency * 0.15 +
      scores.intonationStress * 0.15;
    return clampScore(total);
  }
  const connected = scores.connectedSpeech ?? scores.pronunciationEnding;
  const total =
    scores.wordAccuracy * 0.15 +
    scores.pronunciationEnding * 0.25 +
    scores.wordStress * 0.15 +
    scores.pacingFluency * 0.15 +
    scores.intonationStress * 0.15 +
    connected * 0.15;
  return clampScore(total);
}

export function scoreBandFeedback(score: number): {
  label: string;
  guidance: string;
  tone: 'warning' | 'accent' | 'success';
} {
  if (score < 50) {
    return {
      label: 'Mới khởi động',
      guidance: 'Nghe mẫu tốc độ 0.75x và tập đọc chậm từng cụm 3–4 từ.',
      tone: 'warning',
    };
  }
  if (score < 70) {
    return {
      label: 'Đã nghe ra ý chính',
      guidance: 'Đọc đủ bài; ưu tiên sửa tối đa 3 lỗi âm cuối hoặc trọng âm bên dưới.',
      tone: 'warning',
    };
  }
  if (score < 85) {
    return {
      label: 'Rõ ràng, tự nhiên dần',
      guidance: 'Phát âm tốt và nhịp ổn; có thể luyện thêm ngữ điệu và bật chế độ nối âm.',
      tone: 'accent',
    };
  }
  return {
    label: 'Tự tin & Mượt mà',
    guidance: 'Giọng đọc rõ ràng, có nhấn nhá và dòng chảy tự nhiên.',
    tone: 'success',
  };
}

export type ScoreTone = 'success' | 'warning' | 'danger';

export function scoreTier(score: number): { tone: ScoreTone; labelVi: string } {
  if (score >= 80) {
    return { tone: 'success', labelVi: 'Đạt tốt' };
  }
  if (score >= 65) {
    return { tone: 'warning', labelVi: 'Cần cải thiện' };
  }
  return { tone: 'danger', labelVi: 'Chưa đạt' };
}

export interface WordContextSnippet {
  before: string;
  target: string;
  after: string;
}

export function buildWordContextSnippet(
  paragraphs: string[] | undefined,
  paragraphIndex: number,
  wordIndex: number,
  windowSize = 2,
): WordContextSnippet | null {
  const para = paragraphs?.[paragraphIndex];
  if (!para) return null;
  const words = para.trim().split(/\s+/).filter(Boolean);
  if (wordIndex < 0 || wordIndex >= words.length) return null;
  const start = Math.max(0, wordIndex - windowSize);
  const end = Math.min(words.length, wordIndex + windowSize + 1);
  return {
    before: words.slice(start, wordIndex).join(' '),
    target: words[wordIndex],
    after: words.slice(wordIndex + 1, end).join(' '),
  };
}

export interface PracticeSpot {
  paragraphIndex: number;
  wordIndex: number;
  word: string;
  note: string;
}

export interface ResolvedCriterionDetails {
  feedback: CriterionFeedback;
  relatedIssues: WordIssue[];
  relatedLinking: LinkingEvaluation[];
  practiceSpots: PracticeSpot[];
}

const CRITERION_ISSUE_CATEGORIES: Record<ReadAloudCriteriaKey, WordIssue['category'][]> = {
  wordAccuracy: ['omission', 'insertion', 'misread'],
  pronunciationEnding: ['ending_sound', 'vowel_consonant'],
  wordStress: ['word_stress'],
  pacingFluency: [],
  intonationStress: [],
  connectedSpeech: [],
};

const CONTENT_STOPWORDS = new Set([
  'this', 'that', 'these', 'those', 'with', 'from', 'have', 'will', 'they',
  'were', 'been', 'what', 'when', 'your', 'their', 'there', 'here', 'about',
  'into', 'over', 'some', 'such', 'than', 'then', 'them', 'only', 'also',
]);

function estimateSyllables(raw: string): number {
  const clean = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  const groups = clean.match(/[aeiouy]+/g);
  if (!groups) return 1;
  let count = groups.length;
  if (clean.length > 3 && clean.endsWith('e') && !clean.endsWith('le') && count > 1) {
    count -= 1;
  }
  return Math.max(1, count);
}

function getScopedParagraphIndices(
  paragraphs: string[] | undefined,
  scopeMode?: 'paragraph' | 'full',
  paragraphIndex?: number | null,
): number[] {
  if (!paragraphs?.length) return [];
  if (scopeMode === 'paragraph' && typeof paragraphIndex === 'number' && paragraphs[paragraphIndex]) {
    return [paragraphIndex];
  }
  return paragraphs.map((_, idx) => idx);
}

function scanMultiSyllableSpots(
  paragraphs: string[] | undefined,
  indices: number[],
  limit = 4,
): PracticeSpot[] {
  if (!paragraphs?.length) return [];
  const spots: PracticeSpot[] = [];
  const seen = new Set<string>();
  for (const pIdx of indices) {
    const words = paragraphs[pIdx]?.trim().split(/\s+/).filter(Boolean) ?? [];
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const clean = words[wIdx].toLowerCase().replace(/[^a-z]/g, '');
      const syl = estimateSyllables(clean);
      if (syl >= 2 && clean.length >= 5 && !seen.has(clean)) {
        seen.add(clean);
        spots.push({
          paragraphIndex: pIdx,
          wordIndex: wIdx,
          word: words[wIdx],
          note: `${syl} âm tiết — bấm để xem dấu nhấn IPA`,
        });
        if (spots.length >= limit) return spots;
      }
    }
  }
  return spots;
}

function scanContentIntonationSpots(
  paragraphs: string[] | undefined,
  indices: number[],
  limit = 4,
): { spots: PracticeSpot[]; firstSentence?: string } {
  if (!paragraphs?.length) return { spots: [] };
  const spots: PracticeSpot[] = [];
  const seen = new Set<string>();
  let firstSentence: string | undefined;

  for (const pIdx of indices) {
    const text = paragraphs[pIdx]?.trim() ?? '';
    if (!firstSentence && text) {
      const match = text.match(/[^.!?]+[.!?]?/);
      firstSentence = match?.[0]?.trim();
    }
    const words = text.split(/\s+/).filter(Boolean);
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const raw = words[wIdx];
      const clean = raw.toLowerCase().replace(/[^a-z]/g, '');
      const isSentenceEnd = /[.!?]$/.test(raw);
      if ((isSentenceEnd || (clean.length >= 5 && !CONTENT_STOPWORDS.has(clean))) && !seen.has(`${pIdx}:${wIdx}`)) {
        seen.add(`${pIdx}:${wIdx}`);
        spots.push({
          paragraphIndex: pIdx,
          wordIndex: wIdx,
          word: raw,
          note: raw.endsWith('?')
            ? 'Lên giọng nhẹ cuối câu hỏi'
            : isSentenceEnd
              ? 'Hạ giọng & nghỉ nhẹ cuối câu'
              : 'Nhấn cao & rõ từ khóa này',
        });
        if (spots.length >= limit) return { spots, firstSentence };
      }
    }
  }
  return { spots, firstSentence };
}

function scanEndingSoundSpots(
  paragraphs: string[] | undefined,
  indices: number[],
  limit = 4,
): PracticeSpot[] {
  if (!paragraphs?.length) return [];
  const spots: PracticeSpot[] = [];
  const seen = new Set<string>();
  for (const pIdx of indices) {
    const words = paragraphs[pIdx]?.trim().split(/\s+/).filter(Boolean) ?? [];
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const clean = words[wIdx].toLowerCase().replace(/[^a-z]/g, '');
      if (clean.length >= 3 && /(s|ed|t|d|k|p|x|ch|sh|th)$/.test(clean) && !seen.has(clean)) {
        seen.add(clean);
        spots.push({
          paragraphIndex: pIdx,
          wordIndex: wIdx,
          word: words[wIdx],
          note: 'Bật rõ âm cuối',
        });
        if (spots.length >= limit) return spots;
      }
    }
  }
  return spots;
}

function scanPauseSpots(
  paragraphs: string[] | undefined,
  indices: number[],
  limit = 4,
): PracticeSpot[] {
  if (!paragraphs?.length) return [];
  const spots: PracticeSpot[] = [];
  for (const pIdx of indices) {
    const words = paragraphs[pIdx]?.trim().split(/\s+/).filter(Boolean) ?? [];
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const raw = words[wIdx];
      if (/[,;:.!?]$/.test(raw)) {
        spots.push({
          paragraphIndex: pIdx,
          wordIndex: wIdx,
          word: raw,
          note: raw.endsWith(',') ? 'Nghỉ nhẹ 0.3s sau dấu phẩy' : 'Nghỉ 0.5s cuối câu',
        });
        if (spots.length >= limit) return spots;
      }
    }
  }
  return spots;
}

function formatLocatedWordList(issues: WordIssue[]): string {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const i of issues) {
    const label = `Đoạn ${i.paragraphIndex + 1} '${i.expected}'`;
    if (!seen.has(label)) {
      seen.add(label);
      items.push(label);
    }
  }
  if (items.length <= 4) return items.join(', ');
  return `${items.slice(0, 4).join(', ')} (+${items.length - 4} từ khác)`;
}

function formatSpotList(spots: PracticeSpot[]): string {
  return spots
    .slice(0, 4)
    .map((s) => `Đoạn ${s.paragraphIndex + 1} '${s.word.replace(/[.,!?;:]+$/g, '')}'`)
    .join(', ');
}

/**
 * Resolves specific missing-point and how-to-fix feedback for a grading criterion.
 * Prefers server-generated `criteriaFeedback`, falling back to concrete evidence
 * from `wordIssues`, `vadTelemetry`, `linkingEvaluations`, and `paragraphs` so
 * every criterion points to exact paragraphs and words.
 */
export function resolveCriterionDetails(
  attempt: Pick<
    ReadAloudAttempt,
    'criteriaScores' | 'criteriaFeedback' | 'wordIssues' | 'linkingEvaluations' | 'vadTelemetry'
  > & { scopeMode?: 'paragraph' | 'full'; paragraphIndex?: number | null },
  key: ReadAloudCriteriaKey,
  paragraphs?: string[],
): ResolvedCriterionDetails {
  const categories = CRITERION_ISSUE_CATEGORIES[key];
  const relatedIssues = categories.length
    ? attempt.wordIssues.filter((w) => categories.includes(w.category))
    : [];
  const relatedLinking =
    key === 'connectedSpeech'
      ? attempt.linkingEvaluations.filter((ev) => ev.status !== 'natural')
      : [];

  const scopedIndices = getScopedParagraphIndices(
    paragraphs,
    attempt.scopeMode,
    attempt.paragraphIndex,
  );

  const explicit = attempt.criteriaFeedback?.[key];
  if (explicit && explicit.issueVi.trim() && explicit.howToFixVi.trim()) {
    const practiceSpots =
      relatedIssues.length === 0 && relatedLinking.length === 0
        ? key === 'wordStress'
          ? scanMultiSyllableSpots(paragraphs, scopedIndices, 3)
          : key === 'intonationStress'
            ? scanContentIntonationSpots(paragraphs, scopedIndices, 3).spots
            : key === 'pacingFluency'
              ? scanPauseSpots(paragraphs, scopedIndices, 3)
              : []
        : [];
    return {
      feedback: {
        issueVi: explicit.issueVi.trim(),
        howToFixVi: explicit.howToFixVi.trim(),
      },
      relatedIssues,
      relatedLinking,
      practiceSpots,
    };
  }

  const score = attempt.criteriaScores[key] ?? 0;
  const scopeTag =
    attempt.scopeMode === 'paragraph' && attempt.paragraphIndex !== null && attempt.paragraphIndex !== undefined
      ? `Đoạn ${attempt.paragraphIndex + 1}: `
      : '';

  if (key === 'wordAccuracy') {
    if (relatedIssues.length > 0) {
      const words = formatLocatedWordList(relatedIssues);
      return {
        feedback: {
          issueVi: `Bị sót, thêm hoặc đọc nhầm từ ở ${words}.`,
          howToFixVi: 'Đọc chậm lại theo từng cụm 3–4 từ và dò mắt theo từng chữ để không bỏ sót.',
        },
        relatedIssues,
        relatedLinking,
        practiceSpots: [],
      };
    }
    const otherIssues = attempt.wordIssues;
    if (otherIssues.length > 0) {
      const words = formatLocatedWordList(otherIssues);
      return {
        feedback: {
          issueVi: `${scopeTag}Không bị sót từ lớn, nhưng đọc lướt/mất nét ở ${words} khiến từ nghe chưa trọn.`,
          howToFixVi: 'Nghe mẫu 0.85x các từ được đánh dấu bên dưới và đọc lại trọn từng âm tiết.',
        },
        relatedIssues: otherIssues,
        relatedLinking,
        practiceSpots: [],
      };
    }
    const fallbackSpots = scanEndingSoundSpots(paragraphs, scopedIndices, 3);
    return {
      feedback: {
        issueVi:
          score >= 90
            ? `${scopeTag}Đọc đúng và đủ hầu hết các từ.`
            : `${scopeTag}Cần đọc rõ từng chữ hơn${fallbackSpots.length ? `, chú ý các từ dễ lướt như ${formatSpotList(fallbackSpots)}` : ''}.`,
        howToFixVi: 'Nghe mẫu 0.85x một lượt rồi đọc theo từng câu, phát âm trọn từng âm tiết.',
      },
      relatedIssues,
      relatedLinking,
      practiceSpots: fallbackSpots,
    };
  }

  if (key === 'pronunciationEnding') {
    if (relatedIssues.length > 0) {
      const words = formatLocatedWordList(relatedIssues);
      return {
        feedback: {
          issueVi: `Âm cuối hoặc nguyên/phụ âm chưa rõ ở ${words}.`,
          howToFixVi: 'Bật rõ âm cuối (-s/-z, -t/-d, -k/-p, -ed) và giữ khẩu hình đủ rộng ở nguyên âm.',
        },
        relatedIssues,
        relatedLinking,
        practiceSpots: [],
      };
    }
    const endingSpots = scanEndingSoundSpots(paragraphs, scopedIndices, 4);
    return {
      feedback: {
        issueVi:
          score >= 90
            ? `${scopeTag}Nguyên âm, phụ âm và âm cuối khá rõ ràng.`
            : `${scopeTag}Một số âm cuối (-s, -t, -d, -ed) còn bị nuốt nhẹ${endingSpots.length ? ` ở ${formatSpotList(endingSpots)}` : ''}.`,
        howToFixVi:
          'Tập đọc chậm các từ có âm cuối bên dưới, kéo nhẹ âm xì /s/ /z/ hoặc bật nhẹ /t/ /d/ /k/ trước khi chuyển từ.',
      },
      relatedIssues,
      relatedLinking,
      practiceSpots: endingSpots,
    };
  }

  if (key === 'wordStress') {
    if (relatedIssues.length > 0) {
      const words = formatLocatedWordList(relatedIssues);
      return {
        feedback: {
          issueVi: `Trọng âm từ chưa rõ hoặc đặt sai âm tiết ở ${words}.`,
          howToFixVi: 'Đọc cao giọng và dài hơn ở âm tiết mang dấu nhấn (ˈ), hạ nhẹ các âm tiết còn lại.',
        },
        relatedIssues,
        relatedLinking,
        practiceSpots: [],
      };
    }
    const multiSpots = scanMultiSyllableSpots(paragraphs, scopedIndices, 4);
    return {
      feedback: {
        issueVi:
          score >= 90
            ? `${scopeTag}Đặt trọng âm các từ đa âm tiết khá chuẩn.`
            : `${scopeTag}Các từ nhiều âm tiết còn đọc hơi đều nhau${multiSpots.length ? `, cần nhấn rõ trọng âm ở ${formatSpotList(multiSpots)}` : ''}.`,
        howToFixVi:
          'Bấm vào từng từ bên dưới để xem phiên âm IPA và nghe mẫu, đọc cao hơn ở âm tiết có dấu ˈ.',
      },
      relatedIssues,
      relatedLinking,
      practiceSpots: multiSpots,
    };
  }

  if (key === 'pacingFluency') {
    const wpm = attempt.vadTelemetry?.estimatedWpm;
    const longPauses = attempt.vadTelemetry?.longPauseCount ?? 0;
    const pauseSpots = scanPauseSpots(paragraphs, scopedIndices, 3);
    const speedNote =
      wpm && wpm > 165
        ? `${scopeTag}Tốc độ hiện tại quá nhanh (${wpm} WPM), dễ dính chữ${pauseSpots.length ? `; cần ngắt nhịp rõ ở ${formatSpotList(pauseSpots)}` : ''}.`
        : wpm && wpm < 85
          ? `${scopeTag}Tốc độ còn chậm (${wpm} WPM)${longPauses > 0 ? ` kèm ${longPauses} lần ngắt hơi dài` : ''}.`
          : longPauses > 0
            ? `${scopeTag}Còn ${longPauses} lần ngập ngừng dài giữa câu làm ngắt mạch đọc.`
            : score >= 90
              ? `${scopeTag}Nhịp đọc đều, trôi chảy và ngắt nghỉ hợp lý.`
              : `${scopeTag}Nhịp đọc chưa đều giữa các cụm từ${pauseSpots.length ? `, chú ý ngắt đúng ở ${formatSpotList(pauseSpots)}` : ''}.`;
    const fixNote =
      wpm && wpm > 165
        ? 'Giảm tốc độ về khoảng 120–150 WPM và nghỉ 0.3–0.5 giây tại các dấu câu đánh dấu bên dưới.'
        : 'Đọc liền một cụm 3–5 từ rồi mới lấy hơi ở dấu câu; tránh dừng giữa cụm danh từ/động từ.';
    return {
      feedback: { issueVi: speedNote, howToFixVi: fixNote },
      relatedIssues,
      relatedLinking,
      practiceSpots: pauseSpots,
    };
  }

  if (key === 'intonationStress') {
    const { spots, firstSentence } = scanContentIntonationSpots(paragraphs, scopedIndices, 4);
    const sentenceHint = firstSentence
      ? ` (ví dụ câu "${firstSentence.length > 65 ? `${firstSentence.slice(0, 62)}…` : firstSentence}")`
      : '';
    return {
      feedback: {
        issueVi:
          score >= 90
            ? `${scopeTag}Ngữ điệu lên xuống tự nhiên, nhấn được từ khóa.`
            : `${scopeTag}Giọng đọc còn hơi đều${sentenceHint}, chưa nhấn rõ từ khóa${spots.length ? ` như ${formatSpotList(spots)}` : ''} và chưa hạ/lên giọng cuối câu.`,
        howToFixVi:
          'Bấm vào các từ khóa bên dưới để nghe mẫu: đọc cao giọng hơn ở từ khóa chính, hạ giọng ở dấu chấm (.) và lên giọng nhẹ ở dấu hỏi (?).',
      },
      relatedIssues,
      relatedLinking,
      practiceSpots: spots,
    };
  }

  // connectedSpeech
  if (relatedLinking.length > 0) {
    const phrases = relatedLinking
      .slice(0, 4)
      .map((ev) => `Đoạn ${ev.paragraphIndex + 1} '${ev.phrase}'`)
      .join(', ');
    return {
      feedback: {
        issueVi: `Chưa nối âm tự nhiên hoặc bị tách rời ở: ${phrases}.`,
        howToFixVi: 'Giữ hơi liên tục giữa phụ âm cuối từ trước và nguyên âm đầu từ sau thay vì ngắt giọng.',
      },
      relatedIssues,
      relatedLinking,
      practiceSpots: [],
    };
  }
  return {
    feedback: {
      issueVi:
        score >= 90
          ? `${scopeTag}Nối âm và biến âm ở các cụm đánh dấu khá mượt.`
          : `${scopeTag}Các cụm nối âm (‿) còn đọc tách từng từ riêng lẻ, chưa tạo được độ mượt tự nhiên.`,
      howToFixVi:
        'Luyện đọc liền từng cặp từ có dấu ‿ (phụ âm cuối nối sang nguyên âm sau) ở tốc độ chậm trước khi ghép cả câu.',
    },
    relatedIssues,
    relatedLinking,
    practiceSpots: [],
  };
}
