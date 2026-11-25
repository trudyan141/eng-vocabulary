import type { ToeicTest } from '@/types/toeic';

const loadedTestsCache = new Map<string, ToeicTest>();

/**
 * Dynamically loads a single TOEIC test chunk on demand so pages only download
 * the 200 questions for the active test instead of all 8 tests (1,600 questions).
 */
export async function loadToeicTestById(testId: string): Promise<ToeicTest | undefined> {
  const cached = loadedTestsCache.get(testId);
  if (cached) return cached;

  let loaded: ToeicTest | undefined;
  switch (testId) {
    case 'ets-2024-test-01':
      loaded = (await import('./ets-2024-test-01')).ETS_2024_TEST_01;
      break;
    case 'ets-2024-test-02':
      loaded = (await import('./ets-2024-test-02')).ETS_2024_TEST_02;
      break;
    case 'ets-2024-test-03':
      loaded = (await import('./ets-2024-test-03')).ETS_2024_TEST_03;
      break;
    case 'ets-2023-test-01':
      loaded = (await import('./ets-2023-test-01')).ETS_2023_TEST_01;
      break;
    case 'hacker-2025-test-01':
      loaded = (await import('./hacker-2025-test-01')).HACKER_2025_TEST_01;
      break;
    case 'ybm-2025-test-01':
      loaded = (await import('./ybm-2025-test-01')).YBM_2025_TEST_01;
      break;
    case 'toeic-2025-mock-01':
      loaded = (await import('./toeic-2025-mock-01')).TOEIC_2025_MOCK_01;
      break;
    case 'toeic-2026-challenger-01':
      loaded = (await import('./toeic-2026-challenger-01')).TOEIC_2026_CHALLENGER_01;
      break;
    default:
      return undefined;
  }

  loadedTestsCache.set(testId, loaded);
  return loaded;
}
