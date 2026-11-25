import type { ToeicTest, ToeicTestType } from '@/types/toeic';
import { ETS_2024_TEST_01 } from './ets-2024-test-01';
import { TOEIC_2025_MOCK_01 } from './toeic-2025-mock-01';
import { TOEIC_2026_CHALLENGER_01 } from './toeic-2026-challenger-01';
import { ETS_2024_TEST_02 } from './ets-2024-test-02';
import { ETS_2024_TEST_03 } from './ets-2024-test-03';
import { ETS_2023_TEST_01 } from './ets-2023-test-01';
import { HACKER_2025_TEST_01 } from './hacker-2025-test-01';
import { YBM_2025_TEST_01 } from './ybm-2025-test-01';

export interface ToeicTestSummary {
  id: string;
  title: string;
  year: number;
  series: string;
  type: ToeicTestType; // 'official' = Đề chính thức (ETS), 'mock' = Đề thi thử / dự đoán
  totalQuestions: number;
  timeLimitMinutes: number;
  status: 'available' | 'coming_soon';
  difficulty: 'Standard ETS' | 'Challenger';
  badgeLabel?: string;
}

export const TOEIC_TESTS: ToeicTest[] = [
  ETS_2024_TEST_01,
  TOEIC_2025_MOCK_01,
  TOEIC_2026_CHALLENGER_01,
  ETS_2024_TEST_02,
  ETS_2024_TEST_03,
  ETS_2023_TEST_01,
  HACKER_2025_TEST_01,
  YBM_2025_TEST_01
];

export const TOEIC_TEST_SUMMARIES: ToeicTestSummary[] = [
  {
    id: 'ets-2024-test-01',
    title: 'ETS TOEIC 2024 - Test 01',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề thi gốc ETS'
  },
  {
    id: 'ets-2024-test-02',
    title: 'ETS TOEIC 2024 - Test 02',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề thi gốc ETS'
  },
  {
    id: 'ets-2024-test-03',
    title: 'ETS TOEIC 2024 - Test 03',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề thi gốc ETS'
  },
  {
    id: 'ets-2023-test-01',
    title: 'ETS TOEIC 2023 - Test 01',
    year: 2023,
    series: 'ETS Actual Test 2023',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề thi gốc ETS'
  },
  {
    id: 'hacker-2025-test-01',
    title: 'Hacker TOEIC 2025 - Test 01',
    year: 2025,
    series: 'Hacker TOEIC 2025 Practice',
    type: 'mock',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Challenger',
    badgeLabel: 'Đề luyện thi Hacker TOEIC'
  },
  {
    id: 'ybm-2025-test-01',
    title: 'YBM TOEIC 2025 - Test 01',
    year: 2025,
    series: 'YBM TOEIC 2025 Actual Test',
    type: 'mock',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Challenger',
    badgeLabel: 'Đề luyện thi YBM TOEIC'
  },
  {
    id: 'toeic-2025-mock-01',
    title: 'TOEIC 2025 - Mock Test 01 (Dự đoán xu hướng đề thi 2025 - 2026)',
    year: 2025,
    series: 'TOEIC 2025 Mock Test Series',
    type: 'mock',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề mô phỏng AI (AI Generated)'
  },
  {
    id: 'toeic-2026-challenger-01',
    title: 'TOEIC 2026 - Challenger Test 01 (Mục tiêu 850+ bẫy nâng cao)',
    year: 2026,
    series: 'TOEIC 2026 Challenger',
    type: 'mock',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Challenger',
    badgeLabel: 'Đề mô phỏng AI (AI Generated)'
  }
];

export function getToeicTestById(testId: string): ToeicTest | undefined {
  return TOEIC_TESTS.find(t => t.id === testId);
}
