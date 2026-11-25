import type { ToeicTest } from '@/types/toeic';
import { ETS_2024_TEST_01 } from './ets-2024-test-01';
import { TOEIC_2025_MOCK_01 } from './toeic-2025-mock-01';
import { TOEIC_2026_CHALLENGER_01 } from './toeic-2026-challenger-01';
import { ETS_2024_TEST_02 } from './ets-2024-test-02';
import { ETS_2024_TEST_03 } from './ets-2024-test-03';
import { ETS_2023_TEST_01 } from './ets-2023-test-01';
import { HACKER_2025_TEST_01 } from './hacker-2025-test-01';
import { YBM_2025_TEST_01 } from './ybm-2025-test-01';

export { TOEIC_TEST_SUMMARIES, type ToeicTestSummary } from './summaries';
export { loadToeicTestById } from './loader';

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

export function getToeicTestById(testId: string): ToeicTest | undefined {
  return TOEIC_TESTS.find(t => t.id === testId);
}
