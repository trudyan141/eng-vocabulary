import type { ToeicTest } from '@/types/toeic';

const loadedTestsCache = new Map<string, ToeicTest>();

/**
 * Dynamically loads a single TOEIC test chunk on demand so pages only download
 * the 200 questions for the active test instead of all 15 tests (3,000 questions).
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
    case 'ets-2024-test-04':
      loaded = (await import('./ets-2024-test-04')).ETS_2024_TEST_04;
      break;
    case 'ets-2024-test-05':
      loaded = (await import('./ets-2024-test-05')).ETS_2024_TEST_05;
      break;
    case 'ets-2024-test-06':
      loaded = (await import('./ets-2024-test-06')).ETS_2024_TEST_06;
      break;
    case 'ets-2024-test-07':
      loaded = (await import('./ets-2024-test-07')).ETS_2024_TEST_07;
      break;
    case 'ets-2024-test-08':
      loaded = (await import('./ets-2024-test-08')).ETS_2024_TEST_08;
      break;
    case 'ets-2024-test-09':
      loaded = (await import('./ets-2024-test-09')).ETS_2024_TEST_09;
      break;
    case 'ets-2024-test-10':
      loaded = (await import('./ets-2024-test-10')).ETS_2024_TEST_10;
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
