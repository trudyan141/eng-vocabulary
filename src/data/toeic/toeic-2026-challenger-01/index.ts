import type { ToeicTest } from '@/types/toeic';
import { PART_1 } from './part1';
import { PART_2 } from './part2';
import { PART_3 } from './part3';
import { PART_4 } from './part4';
import { PART_5 } from './part5';
import { PART_6 } from './part6';
import { PART_7 } from './part7';

export const TOEIC_2026_CHALLENGER_01: ToeicTest = {
  id: 'toeic-2026-challenger-01',
  title: 'TOEIC 2026 - Challenger Test 01 (Mục tiêu 850+ bẫy nâng cao)',
  year: 2026,
  series: 'TOEIC 2026 Challenger',
  type: 'mock',
  totalQuestions: 200,
  timeLimitMinutes: 120,
  parts: [
    PART_1,
    PART_2,
    PART_3,
    PART_4,
    PART_5,
    PART_6,
    PART_7
  ]
};
