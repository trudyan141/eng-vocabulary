import { flushLearningStorage } from '@/lib/cloud/storage';
import { currentScope } from '@/lib/cloud/scope';
import { syncNow } from '@/lib/cloud/sync';
import { adoptGuestToeicData, ensureToeicCloudSynced } from '@/lib/toeic/storage';
import { ensureIeltsCloudSynced } from '@/lib/ielts/storage';
import { syncAiDrillsWithCloud } from '@/lib/ielts/ai-drills-storage';

/**
 * Flush learner state, push/pull cloud sync if online + signed in,
 * purge Service Worker CacheStorage entries (never IndexedDB user data),
 * ask SW to update & skip waiting, and hard-reload the active page.
 */
export async function clearPwaCacheAndReload(options?: {
  skipReload?: boolean;
}): Promise<{ clearedCaches: number; syncedCloud: boolean }> {
  if (typeof window === 'undefined') {
    return { clearedCaches: 0, syncedCloud: false };
  }

  let syncedCloud = false;
  try {
    await flushLearningStorage();
  } catch {}

  if (currentScope().startsWith('user:') && typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      await Promise.race([
        Promise.allSettled([
          adoptGuestToeicData(),
          ensureToeicCloudSynced(),
          ensureIeltsCloudSynced(),
          syncAiDrillsWithCloud(),
          syncNow(),
        ]),
        new Promise((resolve) => setTimeout(resolve, 4500)),
      ]);
      syncedCloud = true;
    } catch {}
  }

  let clearedCaches = 0;
  try {
    if ('caches' in window && window.caches) {
      const cacheKeys = await window.caches.keys();
      await Promise.all(
        cacheKeys.map(async (key) => {
          const ok = await window.caches.delete(key);
          if (ok) clearedCaches++;
        })
      );
    }
  } catch {}

  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map(async (reg) => {
          reg.active?.postMessage({ type: 'CLEAR_PWA_CACHE' });
          reg.waiting?.postMessage({ type: 'CLEAR_PWA_CACHE' });
          reg.waiting?.postMessage({ type: 'SKIP_WAITING' });
          await reg.update().catch(() => {});
        })
      );
      navigator.serviceWorker.controller?.postMessage({ type: 'CLEAR_PWA_CACHE' });
    }
  } catch {}

  if (!options?.skipReload) {
    window.location.reload();
  }

  return { clearedCaches, syncedCloud };
}
