import type { ToeicTest } from '@/types/toeic';
import { PART_1 } from './part1';
import { PART_2 } from './part2';
import { PART_3 } from './part3';
import { PART_4 } from './part4';
import { PART_5 } from './part5';
import { PART_6 } from './part6';
import { PART_7 } from './part7';

export const ETS_2024_TEST_01: ToeicTest = {
  id: 'ets-2024-test-01',
  title: 'ETS TOEIC 2024 - Test 01 (Full Actual Exam)',
  year: 2024,
  series: 'ETS Actual Test 2024',
  type: 'official',
  totalQuestions: 200,
  timeLimitMinutes: 120,
  audioUrl: undefined,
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
