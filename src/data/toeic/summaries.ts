import type { ToeicTestType } from '@/types/toeic';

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
    id: 'ets-2024-test-04',
    title: 'ETS TOEIC 2024 - Test 04',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-05',
    title: 'ETS TOEIC 2024 - Test 05',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-06',
    title: 'ETS TOEIC 2024 - Test 06',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-07',
    title: 'ETS TOEIC 2024 - Test 07',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-08',
    title: 'ETS TOEIC 2024 - Test 08',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-09',
    title: 'ETS TOEIC 2024 - Test 09',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
  },
  {
    id: 'ets-2024-test-10',
    title: 'ETS TOEIC 2024 - Test 10',
    year: 2024,
    series: 'ETS Actual Test 2024',
    type: 'official',
    totalQuestions: 200,
    timeLimitMinutes: 120,
    status: 'available',
    difficulty: 'Standard ETS',
    badgeLabel: 'Đề gốc ETS · Giọng AI (chờ audio gốc)'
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
