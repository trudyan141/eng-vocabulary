import type { ToeicTest, ToeicScoreBreakdown, ToeicPartStat, ToeicOptionKey } from '@/types/toeic';

/**
 * Standard ETS conversion matrix for Listening (0-100 raw -> 5-495 scaled)
 */
const ETS_LISTENING_CONVERSION: number[] = [
  5, 5, 5, 5, 5, 5, 5, 10, 15, 20, // 0-9
  25, 30, 35, 40, 45, 50, 55, 60, 65, 70, // 10-19
  75, 80, 85, 90, 95, 100, 110, 115, 120, 125, // 20-29
  130, 135, 140, 145, 150, 160, 165, 170, 175, 180, // 30-39
  185, 190, 195, 200, 210, 215, 220, 230, 240, 245, // 40-49
  250, 255, 260, 270, 275, 280, 290, 295, 300, 310, // 50-59
  315, 320, 325, 330, 340, 345, 350, 360, 365, 370, // 60-69
  380, 385, 390, 395, 400, 405, 410, 420, 425, 430, // 70-79
  440, 445, 450, 460, 465, 470, 475, 480, 485, 490, // 80-89
  495, 495, 495, 495, 495, 495, 495, 495, 495, 495, 495 // 90-100
];

/**
 * Standard ETS conversion matrix for Reading (0-100 raw -> 5-495 scaled)
 */
const ETS_READING_CONVERSION: number[] = [
  5, 5, 5, 5, 5, 5, 5, 5, 5, 10, // 0-9
  15, 20, 25, 30, 35, 40, 45, 50, 55, 60, // 10-19
  65, 70, 75, 80, 85, 90, 95, 100, 105, 110, // 20-29
  115, 120, 125, 130, 135, 140, 145, 150, 160, 165, // 30-39
  170, 175, 180, 190, 195, 200, 210, 215, 220, 225, // 40-49
  230, 235, 240, 250, 255, 260, 265, 270, 280, 285, // 50-59
  290, 300, 305, 310, 320, 325, 330, 335, 340, 350, // 60-69
  355, 360, 365, 370, 380, 385, 390, 395, 400, 405, // 70-79
  410, 415, 420, 425, 430, 435, 445, 450, 455, 465, // 80-89
  470, 475, 480, 485, 490, 495, 495, 495, 495, 495, 495 // 90-100
];

export function getListeningScaledScore(rawScore: number): number {
  const bounded = Math.max(0, Math.min(100, Math.round(rawScore)));
  return ETS_LISTENING_CONVERSION[bounded] ?? 5;
}

export function getReadingScaledScore(rawScore: number): number {
  const bounded = Math.max(0, Math.min(100, Math.round(rawScore)));
  return ETS_READING_CONVERSION[bounded] ?? 5;
}

export function calculateToeicScore(
  test: ToeicTest,
  answers: Record<number, ToeicOptionKey>,
  filterPart?: number
): {
  score: ToeicScoreBreakdown;
  partStats: Record<number, ToeicPartStat>;
} {
  let listeningRaw = 0;
  let readingRaw = 0;

  const partStats: Record<number, ToeicPartStat> = {
    1: { correct: 0, total: 0, percentage: 0 },
    2: { correct: 0, total: 0, percentage: 0 },
    3: { correct: 0, total: 0, percentage: 0 },
    4: { correct: 0, total: 0, percentage: 0 },
    5: { correct: 0, total: 0, percentage: 0 },
    6: { correct: 0, total: 0, percentage: 0 },
    7: { correct: 0, total: 0, percentage: 0 },
  };

  for (const part of test.parts) {
    if (filterPart && part.partNumber !== filterPart) continue;

    for (const group of part.groups) {
      for (const question of group.questions) {
        const qNum = question.questionNumber;
        const userAnswer = answers[qNum];
        const isCorrect = userAnswer === question.correctAnswer;

        partStats[part.partNumber].total += 1;
        if (isCorrect) {
          partStats[part.partNumber].correct += 1;
          if (part.partNumber <= 4) {
            listeningRaw += 1;
          } else {
            readingRaw += 1;
          }
        }
      }
    }
  }

  // Calculate percentages
  for (let p = 1; p <= 7; p++) {
    const stat = partStats[p];
    stat.percentage = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
  }

  const listeningScaled = getListeningScaledScore(listeningRaw);
  const readingScaled = getReadingScaledScore(readingRaw);
  const totalScaled = Math.min(990, Math.max(10, listeningScaled + readingScaled));

  return {
    score: {
      listeningRaw,
      readingRaw,
      listeningScaled,
      readingScaled,
      totalScaled,
    },
    partStats,
  };
}
