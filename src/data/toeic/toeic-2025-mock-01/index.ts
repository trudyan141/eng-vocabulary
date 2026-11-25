import type { ToeicTest } from '@/types/toeic';
import { PART_1 } from './part1';
import { PART_2 } from './part2';
import { PART_3 } from './part3';
import { PART_4 } from './part4';
import { PART_5 } from './part5';
import { PART_6 } from './part6';
import { PART_7 } from './part7';

export const TOEIC_2025_MOCK_01: ToeicTest = {
  id: 'toeic-2025-mock-01',
  title: 'TOEIC 2025 - Mock Test 01 (Dự đoán xu hướng đề thi 2025 - 2026)',
  year: 2025,
  series: 'TOEIC 2025 Mock Test Series',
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
