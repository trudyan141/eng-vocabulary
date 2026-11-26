import type { IeltsMockTest } from '@/types/ielts';
import { IELTS_MOCK_CATALOG } from './catalog';
import { buildIeltsMockTest } from './mock-builder';

const cache = new Map<string, IeltsMockTest>();

export async function loadIeltsMockTest(testId: string): Promise<IeltsMockTest | null> {
  if (cache.has(testId)) return cache.get(testId)!;
  const meta = IELTS_MOCK_CATALOG.find((m) => m.id === testId);
  if (!meta) return null;
  const test = buildIeltsMockTest(meta);
  cache.set(testId, test);
  return test;
}
