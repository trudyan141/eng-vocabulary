export interface SamplePassage {
  id: string;
  title: string;
  levelLabel: string;
  paragraphs: string[];
}

export const READ_ALOUD_SAMPLES: SamplePassage[] = [
  {
    id: 'sample-morning-routine',
    title: 'Morning Coffee & Walk',
    levelLabel: 'Cơ bản · Âm cuối',
    paragraphs: [
      'Every morning, I wake up at six and open the window to let fresh air in. Then I make a hot cup of coffee and check my notes for the day.',
      'Before work, I take a short walk around the park. The streets are quiet, and the morning light makes everything feel calm and clear.',
    ],
  },
  {
    id: 'sample-linking-practice',
    title: 'Pick It Up & Go Ahead',
    levelLabel: 'Nối âm tự nhiên',
    paragraphs: [
      'If you drop an apple on the floor, pick it up right away and wash it well. Did you see how fast it rolled across the room?',
      'Take a look at all of these notes before we go out. Next week, we will meet up at an old cafe near the station.',
    ],
  },
  {
    id: 'sample-tech-story',
    title: 'Learning One Step at a Time',
    levelLabel: 'Trọng âm & Ngữ điệu',
    paragraphs: [
      'Learning a language is a lot like building a small garden. You do not need to finish everything in one afternoon, and you do not need to be perfect on your first try.',
      'Instead, spend ten quiet minutes each day reading out loud. Listen carefully to the ending sounds, pause naturally at commas, and trust that steady practice brings real confidence.',
    ],
  },
];

export function splitParagraphs(rawText: string): string[] {
  return rawText
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function mergeBrokenLinesInText(rawText: string): string {
  const paragraphs = rawText.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return paragraphs
    .map((para) =>
      para
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/-\s+/g, '')
        .replace(/\s{2,}/g, ' '),
    )
    .filter(Boolean)
    .join('\n\n');
}

export function countWords(text: string): number {
  const matches = text.trim().match(/\S+/g);
  return matches ? matches.length : 0;
}
