import type { ReadAloudCriteriaKey, ReadAloudCriteriaScores } from './types';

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
