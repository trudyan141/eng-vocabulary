import { currentScope } from '@/lib/cloud/scope';
import { loadPractice, savePractice, type PracticeDraft } from '@/lib/cloud/practice';
import { learningStorage, storageReady } from '@/lib/cloud/storage';
import { syncNow } from '@/lib/cloud/sync';
import { getRawDB } from '@/services/storage';
import type {
  IeltsAiDrillProgress,
  IeltsDrillSkillType,
  SavedIeltsAiDrill,
} from '@/types/ielts';

const DRILLS_KEY = 'ielts_ai_drills_v1';
const DRILL_PROGRESS_KEY = 'ielts_ai_drill_progress_v1';

export type AiDrillSyncState = 'synced' | 'local_guest' | 'offline' | 'error';

export const IELTS_AI_SKILL_META: {
  skill: IeltsDrillSkillType;
  label: string;
  shortLabel: string;
  descVi: string;
}[] = [
  {
    skill: 'skimming_scanning',
    label: 'Skimming & Scanning',
    shortLabel: 'Skim & Scan',
    descVi: 'Đọc lướt lấy ý chính từng đoạn và quét nhanh năm, tên riêng, số liệu.',
  },
  {
    skill: 'tfng_logic',
    label: 'FALSE / NO vs NOT GIVEN',
    shortLabel: 'TFNG / YNNG',
    descVi: 'Tách mảnh Chủ ngữ–Động từ–Mức độ để tránh bẫy suy diễn ngoài bài đọc.',
  },
  {
    skill: 'paraphrase_trap',
    label: 'Paraphrase (Từ đồng nghĩa)',
    shortLabel: 'Paraphrase',
    descVi: 'Bắt cặp cách diễn đạt tương đương giữa câu hỏi và đoạn văn học thuật.',
  },
  {
    skill: 'listening_distractor',
    label: 'Listening Distractor (Bẫy tự sửa)',
    shortLabel: 'Listening Bẫy',
    descVi: 'Nghe hội thoại AI nhận diện bẫy người nói đổi giờ, phòng, giá tiền giữa chừng.',
  },
  {
    skill: 'writing_overview',
    label: 'Writing Task 1 Overview',
    shortLabel: 'Writing Overview',
    descVi: 'Chọn đúng câu Overview tóm tắt xu hướng lớn mà không liệt kê thừa số liệu.',
  },
  {
    skill: 'speaking_peel',
    label: 'Speaking Part 3 PEEL',
    shortLabel: 'Speaking PEEL',
    descVi: 'Luyện mở rộng câu trả lời Speaking theo 4 nhịp Point–Explain–Example–Link.',
  },
];

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = learningStorage.getItem(key);
    if (v !== null) return v;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    learningStorage.setItem(key, value);
    localStorage.setItem(key, value);
  } catch {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
}

function readAllDrillsInternal(): SavedIeltsAiDrill[] {
  const raw = readRaw(DRILLS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedIeltsAiDrill[]) : [];
  } catch {
    return [];
  }
}

export function getSavedAiDrills(skill?: IeltsDrillSkillType): SavedIeltsAiDrill[] {
  return readAllDrillsInternal()
    .filter((d) => !d.deleted && (!skill || d.skill === skill))
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
}

export function getAiDrillProgressMap(): Record<string, IeltsAiDrillProgress> {
  const raw = readRaw(DRILL_PROGRESS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, IeltsAiDrillProgress>)
      : {};
  } catch {
    return {};
  }
}

async function resolveCloudSync(): Promise<AiDrillSyncState> {
  const scope = currentScope();
  if (!scope.startsWith('user:')) return 'local_guest';
  try {
    const status = await syncNow();
    if (status.phase === 'synced') return 'synced';
    if (status.phase === 'offline') return 'offline';
    if (status.phase === 'error') return 'error';
    return 'synced';
  } catch {
    return 'offline';
  }
}

export async function saveGeneratedAiDrill(
  drill: Omit<SavedIeltsAiDrill, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<{
  saved: SavedIeltsAiDrill;
  drills: SavedIeltsAiDrill[];
  syncState: AiDrillSyncState;
}> {
  const now = Date.now();
  const id = drill.id || `drill-${drill.skill}-${now}-${Math.random().toString(36).slice(2, 6)}`;
  const saved: SavedIeltsAiDrill = {
    ...drill,
    id,
    createdAt: now,
    updatedAt: now,
    deleted: false,
  };

  const all = readAllDrillsInternal().filter((d) => d.id !== id);
  const nextAll = [saved, ...all];
  writeRaw(DRILLS_KEY, JSON.stringify(nextAll));

  try {
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: `ielts:ai_drill:${id}`,
        updatedAt: now,
        feature: 'ielts',
        href: `/ielts/ai-drills?skill=${saved.skill}`,
        title: saved.title,
        data: saved,
      });
    }
  } catch {}

  const syncState = await resolveCloudSync();
  return {
    saved,
    drills: nextAll.filter((d) => !d.deleted),
    syncState,
  };
}

export async function deleteSavedAiDrill(drillId: string): Promise<{
  drills: SavedIeltsAiDrill[];
  syncState: AiDrillSyncState;
}> {
  const now = Date.now();
  const existing = readAllDrillsInternal();
  const target = existing.find((d) => d.id === drillId);
  const tombstone: SavedIeltsAiDrill | null = target
    ? { ...target, deleted: true, updatedAt: now }
    : null;

  const nextAll = tombstone
    ? [tombstone, ...existing.filter((d) => d.id !== drillId)]
    : existing;
  writeRaw(DRILLS_KEY, JSON.stringify(nextAll));

  try {
    if (currentScope().startsWith('user:') && tombstone) {
      await savePractice({
        id: `ielts:ai_drill:${drillId}`,
        updatedAt: now,
        feature: 'ielts',
        href: `/ielts/ai-drills?skill=${tombstone.skill}`,
        title: tombstone.title,
        data: tombstone,
      });
    }
  } catch {}

  const syncState = await resolveCloudSync();
  return {
    drills: nextAll.filter((d) => !d.deleted),
    syncState,
  };
}

export async function saveAiDrillProgress(
  entry: Omit<IeltsAiDrillProgress, 'updatedAt'>
): Promise<{
  progressMap: Record<string, IeltsAiDrillProgress>;
  syncState: AiDrillSyncState;
}> {
  const now = Date.now();
  const full: IeltsAiDrillProgress = { ...entry, updatedAt: now };
  const map = getAiDrillProgressMap();
  const nextMap = { ...map, [entry.drillId]: full };
  writeRaw(DRILL_PROGRESS_KEY, JSON.stringify(nextMap));

  try {
    if (currentScope().startsWith('user:')) {
      await savePractice({
        id: `ielts:ai_drill_progress:${entry.drillId}`,
        updatedAt: now,
        feature: 'ielts',
        href: `/ielts/ai-drills?skill=${entry.skill}`,
        title: `Tiến độ: ${entry.drillId}`,
        data: full,
      });
    }
  } catch {}

  const syncState = await resolveCloudSync();
  return { progressMap: nextMap, syncState };
}

export async function syncAiDrillsWithCloud(): Promise<{
  drills: SavedIeltsAiDrill[];
  progressMap: Record<string, IeltsAiDrillProgress>;
  syncState: AiDrillSyncState;
}> {
  if (typeof window === 'undefined') {
    return { drills: [], progressMap: {}, syncState: 'local_guest' };
  }
  const scope = currentScope();
  if (!scope.startsWith('user:')) {
    return {
      drills: getSavedAiDrills(),
      progressMap: getAiDrillProgressMap(),
      syncState: 'local_guest',
    };
  }

  try {
    // 1. Ensure any local drills/progress created offline get queued into cloudEntities/outbox
    for (const drill of readAllDrillsInternal()) {
      const key = `ielts:ai_drill:${drill.id}`;
      const existing = await loadPractice(key);
      if (!existing || existing.updatedAt < (drill.updatedAt || drill.createdAt || 0)) {
        await savePractice({
          id: key,
          updatedAt: drill.updatedAt || drill.createdAt || Date.now(),
          feature: 'ielts',
          href: `/ielts/ai-drills?skill=${drill.skill}`,
          title: drill.title,
          data: drill,
        });
      }
    }
    for (const prog of Object.values(getAiDrillProgressMap())) {
      const key = `ielts:ai_drill_progress:${prog.drillId}`;
      const existing = await loadPractice(key);
      if (!existing || existing.updatedAt < (prog.updatedAt || 0)) {
        await savePractice({
          id: key,
          updatedAt: prog.updatedAt || Date.now(),
          feature: 'ielts',
          href: `/ielts/ai-drills?skill=${prog.skill}`,
          title: `Tiến độ: ${prog.drillId}`,
          data: prog,
        });
      }
    }

    const syncState = await resolveCloudSync();

    // 2. Pull & merge latest remote records by updatedAt timestamp
    if (storageReady()) {
      const db = await getRawDB();
      const rows = await db.getAllFromIndex('cloudEntities', 'by-scope-kind', [scope, 'practice']);

      const drillMap = new Map<string, SavedIeltsAiDrill>();
      for (const local of readAllDrillsInternal()) {
        drillMap.set(local.id, local);
      }

      const progMap: Record<string, IeltsAiDrillProgress> = { ...getAiDrillProgressMap() };

      for (const row of rows) {
        if (row.deleted) continue;
        const draft = row.value as PracticeDraft | undefined;
        if (row.key.startsWith('ielts:ai_drill:')) {
          const remoteDrill = draft?.data as SavedIeltsAiDrill | undefined;
          if (remoteDrill?.id && remoteDrill.skill) {
            const prev = drillMap.get(remoteDrill.id);
            if (!prev || (remoteDrill.updatedAt || 0) >= (prev.updatedAt || 0)) {
              drillMap.set(remoteDrill.id, remoteDrill);
            }
          }
        } else if (row.key.startsWith('ielts:ai_drill_progress:')) {
          const remoteProg = draft?.data as IeltsAiDrillProgress | undefined;
          if (remoteProg?.drillId) {
            const prev = progMap[remoteProg.drillId];
            if (!prev || (remoteProg.updatedAt || 0) >= (prev.updatedAt || 0)) {
              progMap[remoteProg.drillId] = remoteProg;
            }
          }
        }
      }

      const mergedDrills = Array.from(drillMap.values()).sort(
        (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
      );
      writeRaw(DRILLS_KEY, JSON.stringify(mergedDrills));
      writeRaw(DRILL_PROGRESS_KEY, JSON.stringify(progMap));

      return {
        drills: mergedDrills.filter((d) => !d.deleted),
        progressMap: progMap,
        syncState,
      };
    }

    return {
      drills: getSavedAiDrills(),
      progressMap: getAiDrillProgressMap(),
      syncState,
    };
  } catch {
    return {
      drills: getSavedAiDrills(),
      progressMap: getAiDrillProgressMap(),
      syncState: 'error',
    };
  }
}
