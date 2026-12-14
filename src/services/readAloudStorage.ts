import { getDB, getRawDB } from '@/services/storage';
import { currentScope, assertScopeWritable } from '@/lib/cloud/scope';
import { entityId, cloudValue, type CloudEntity } from '@/lib/cloud/types';
import { notifyLocalCommit } from '@/lib/cloud/notifications';
import { assertReadAloudAttempt, assertReadAloudPassage } from '@/lib/read-aloud/schema';
import type {
  ReadAloudAttempt,
  ReadAloudCriteriaKey,
  ReadAloudPassage,
  ReadAloudPreferences,
} from '@/lib/read-aloud/types';
import { DEFAULT_EDGE_VOICE } from '@/lib/edge-voices';

const PASSAGE_KIND = 'readAloudPassage';
const ATTEMPT_KIND = 'readAloudAttempt';
const AUDIO_KIND = 'readAloudAudio';
const MAX_AUDIO_BYTES_PER_TAKE = 5 * 1024 * 1024;
const MAX_AUDIO_BYTES_PER_PASSAGE = 25 * 1024 * 1024;
const PREFS_KEY = 'read_aloud_prefs_v1';
const SIDECAR_TOKEN_KEY = 'read_aloud_sidecar_token_v1';

interface StoredReadAloudAudio {
  version: 1;
  passageId: string;
  attemptId: string;
  recording: Blob;
  createdAt: number;
}

export const DEFAULT_READ_ALOUD_PREFS: ReadAloudPreferences = {
  engine: 'A',
  linkingEnabled: false,
  hideHintsWhileRecording: false,
  ttsVoiceId: DEFAULT_EDGE_VOICE,
  ttsSpeed: 1.0,
  micProcessing: 'unprocessed',
  sidecarUrl:
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SPEECH_SIDECAR_URL
      ? process.env.NEXT_PUBLIC_SPEECH_SIDECAR_URL
      : '',
  sidecarToken: '',
};

export function loadReadAloudPreferences(): ReadAloudPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_READ_ALOUD_PREFS };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    const token = window.localStorage.getItem(SIDECAR_TOKEN_KEY) || '';
    if (!raw) return { ...DEFAULT_READ_ALOUD_PREFS, sidecarToken: token };
    const parsed = JSON.parse(raw) as Partial<ReadAloudPreferences>;
    return {
      engine: parsed.engine && ['A', 'B', 'C'].includes(parsed.engine) ? parsed.engine : 'A',
      linkingEnabled: Boolean(parsed.linkingEnabled),
      hideHintsWhileRecording: Boolean(parsed.hideHintsWhileRecording),
      ttsVoiceId:
        typeof parsed.ttsVoiceId === 'string' && parsed.ttsVoiceId
          ? parsed.ttsVoiceId
          : DEFAULT_EDGE_VOICE,
      ttsSpeed:
        typeof parsed.ttsSpeed === 'number' && parsed.ttsSpeed >= 0.5 && parsed.ttsSpeed <= 1.5
          ? parsed.ttsSpeed
          : 1.0,
      micProcessing: parsed.micProcessing === 'standard' ? 'standard' : 'unprocessed',
      sidecarUrl:
        typeof parsed.sidecarUrl === 'string'
          ? parsed.sidecarUrl
          : DEFAULT_READ_ALOUD_PREFS.sidecarUrl,
      sidecarToken: token,
    };
  } catch {
    return { ...DEFAULT_READ_ALOUD_PREFS };
  }
}

export function saveReadAloudPreferences(prefs: ReadAloudPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const { sidecarToken, ...nonSecret } = prefs;
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(nonSecret));
    if (sidecarToken.trim()) {
      window.localStorage.setItem(SIDECAR_TOKEN_KEY, sidecarToken.trim());
    } else {
      window.localStorage.removeItem(SIDECAR_TOKEN_KEY);
    }
  } catch {
    // Ignore quota/storage errors for UI prefs
  }
}

export async function listReadAloudPassages(scope = currentScope()): Promise<ReadAloudPassage[]> {
  await getDB();
  const raw = await getRawDB();
  const rows = await raw.getAllFromIndex('cloudEntities', 'by-scope-kind', [scope, PASSAGE_KIND]);
  return rows
    .filter((r) => !r.deleted && !(r.value as ReadAloudPassage)?.deletedAt)
    .map((r) => r.value as ReadAloudPassage)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function getReadAloudPassage(
  id: string,
  scope = currentScope(),
): Promise<ReadAloudPassage | null> {
  await getDB();
  const raw = await getRawDB();
  const row = await raw.get('cloudEntities', entityId(scope, PASSAGE_KIND, id));
  if (!row || row.deleted) return null;
  const val = row.value as ReadAloudPassage;
  if (val.deletedAt) return null;
  return val;
}

export async function saveReadAloudPassage(
  passage: ReadAloudPassage,
  scope = currentScope(),
): Promise<ReadAloudPassage> {
  assertReadAloudPassage(passage);
  await getDB();
  const raw = await getRawDB();
  assertScopeWritable(scope);
  const id = entityId(scope, PASSAGE_KIND, passage.id);
  const tx = raw.transaction(['cloudEntities', 'cloudOutbox'], 'readwrite');
  try {
    const old = await tx.objectStore('cloudEntities').get(id);
    const next: CloudEntity = {
      id,
      scope,
      kind: PASSAGE_KIND,
      key: passage.id,
      value: passage,
      revision: old?.revision || 0,
      deleted: false,
      localVersion: (old?.localVersion || 0) + 1,
      updatedAt: Date.now(),
    };
    await tx.objectStore('cloudEntities').put(next);
    await tx.objectStore('cloudOutbox').put({
      id: crypto.randomUUID(),
      scope,
      entityId: id,
      kind: PASSAGE_KIND,
      key: passage.id,
      value: cloudValue(passage),
      deleted: false,
      baseRevision: next.revision,
      localVersion: next.localVersion,
    });
    await tx.done;
    notifyLocalCommit();
    return passage;
  } catch (err) {
    try {
      tx.abort();
    } catch {}
    await tx.done.catch(() => {});
    throw err;
  }
}

export async function deleteReadAloudPassage(
  passageId: string,
  scope = currentScope(),
): Promise<void> {
  await getDB();
  const raw = await getRawDB();
  assertScopeWritable(scope);
  const id = entityId(scope, PASSAGE_KIND, passageId);
  const tx = raw.transaction(['cloudEntities', 'cloudOutbox'], 'readwrite');
  try {
    const store = tx.objectStore('cloudEntities');
    const outbox = tx.objectStore('cloudOutbox');
    const old = await store.get(id);
    if (old && !old.deleted) {
      const val = { ...(old.value as ReadAloudPassage), deletedAt: Date.now() };
      const next: CloudEntity = {
        ...old,
        value: val,
        deleted: true,
        localVersion: old.localVersion + 1,
        updatedAt: Date.now(),
      };
      await store.put(next);
      await outbox.put({
        id: crypto.randomUUID(),
        scope,
        entityId: id,
        kind: PASSAGE_KIND,
        key: passageId,
        value: cloudValue(val),
        deleted: true,
        baseRevision: next.revision,
        localVersion: next.localVersion,
      });
    }
    // Remove local-only audio blobs belonging to this passage
    let cursor = await store.index('by-scope-kind').openCursor([scope, AUDIO_KIND]);
    while (cursor) {
      const val = cursor.value.value as StoredReadAloudAudio | undefined;
      if (val?.passageId === passageId) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }
    await tx.done;
    notifyLocalCommit();
  } catch (err) {
    try {
      tx.abort();
    } catch {}
    await tx.done.catch(() => {});
    throw err;
  }
}

export async function listReadAloudAttempts(
  passageId: string,
  scope = currentScope(),
): Promise<ReadAloudAttempt[]> {
  await getDB();
  const raw = await getRawDB();
  const rows = await raw.getAllFromIndex('cloudEntities', 'by-scope-kind', [scope, ATTEMPT_KIND]);
  return rows
    .filter((r) => !r.deleted && (r.value as ReadAloudAttempt)?.passageId === passageId)
    .map((r) => r.value as ReadAloudAttempt)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveReadAloudAttempt(
  passage: ReadAloudPassage,
  attempt: ReadAloudAttempt,
  audioBlob?: Blob | null,
  scope = currentScope(),
): Promise<{ passage: ReadAloudPassage; attempt: ReadAloudAttempt }> {
  assertReadAloudAttempt(attempt);
  await getDB();
  const raw = await getRawDB();
  assertScopeWritable(scope);

  const audioKey =
    audioBlob && audioBlob.size > 0 && audioBlob.size <= MAX_AUDIO_BYTES_PER_TAKE
      ? `${passage.id}:${attempt.id}`
      : undefined;

  const finalAttempt: ReadAloudAttempt = {
    ...attempt,
    audioAvailableLocal: Boolean(audioKey),
    audioRefKey: audioKey,
  };

  const bestByCriterion: Partial<Record<ReadAloudCriteriaKey, number>> = {
    ...passage.bestByCriterion,
  };
  const keys: ReadAloudCriteriaKey[] = [
    'wordAccuracy',
    'pronunciationEnding',
    'wordStress',
    'pacingFluency',
    'intonationStress',
    'connectedSpeech',
  ];
  for (const k of keys) {
    const score = finalAttempt.criteriaScores[k];
    if (typeof score === 'number' && Number.isFinite(score)) {
      bestByCriterion[k] = Math.max(bestByCriterion[k] ?? 0, score);
    }
  }

  const updatedPassage: ReadAloudPassage = {
    ...passage,
    bestOverallScore: Math.max(passage.bestOverallScore ?? 0, finalAttempt.overallScore),
    bestByCriterion,
    attemptCount: (passage.attemptCount || 0) + 1,
    lastPracticedAt: finalAttempt.createdAt,
    updatedAt: Date.now(),
  };

  const tx = raw.transaction(['cloudEntities', 'cloudOutbox'], 'readwrite');
  try {
    const store = tx.objectStore('cloudEntities');
    const outbox = tx.objectStore('cloudOutbox');

    // 1. Save local audio if present, enforcing 25 MiB per-passage cap
    if (audioKey && audioBlob) {
      const existingAudioRows: CloudEntity[] = [];
      let totalBytes = audioBlob.size;
      let cursor = await store.index('by-scope-kind').openCursor([scope, AUDIO_KIND]);
      while (cursor) {
        const val = cursor.value.value as StoredReadAloudAudio | undefined;
        if (!cursor.value.deleted && val?.passageId === passage.id) {
          existingAudioRows.push(cursor.value);
          totalBytes += val.recording?.size || 0;
        }
        cursor = await cursor.continue();
      }
      if (totalBytes > MAX_AUDIO_BYTES_PER_PASSAGE) {
        existingAudioRows.sort((a, b) => a.updatedAt - b.updatedAt);
        for (const oldRow of existingAudioRows) {
          if (totalBytes <= MAX_AUDIO_BYTES_PER_PASSAGE) break;
          const oldSize = (oldRow.value as StoredReadAloudAudio)?.recording?.size || 0;
          await store.delete(oldRow.id);
          totalBytes -= oldSize;
        }
      }
      await store.put({
        id: entityId(scope, AUDIO_KIND, audioKey),
        scope,
        kind: AUDIO_KIND,
        key: audioKey,
        value: {
          version: 1,
          passageId: passage.id,
          attemptId: finalAttempt.id,
          recording: audioBlob,
          createdAt: Date.now(),
        } satisfies StoredReadAloudAudio,
        revision: 0,
        localVersion: 1,
        deleted: false,
        updatedAt: Date.now(),
      });
    }

    // 2. Save attempt (cloud-synced)
    const attemptEntityId = entityId(scope, ATTEMPT_KIND, finalAttempt.id);
    const oldAttempt = await store.get(attemptEntityId);
    const attemptRow: CloudEntity = {
      id: attemptEntityId,
      scope,
      kind: ATTEMPT_KIND,
      key: finalAttempt.id,
      value: finalAttempt,
      revision: oldAttempt?.revision || 0,
      deleted: false,
      localVersion: (oldAttempt?.localVersion || 0) + 1,
      updatedAt: Date.now(),
    };
    await store.put(attemptRow);
    await outbox.put({
      id: crypto.randomUUID(),
      scope,
      entityId: attemptEntityId,
      kind: ATTEMPT_KIND,
      key: finalAttempt.id,
      value: cloudValue(finalAttempt),
      deleted: false,
      baseRevision: attemptRow.revision,
      localVersion: attemptRow.localVersion,
    });

    // 3. Update passage stats (cloud-synced)
    const passageEntityId = entityId(scope, PASSAGE_KIND, updatedPassage.id);
    const oldPassage = await store.get(passageEntityId);
    const passageRow: CloudEntity = {
      id: passageEntityId,
      scope,
      kind: PASSAGE_KIND,
      key: updatedPassage.id,
      value: updatedPassage,
      revision: oldPassage?.revision || 0,
      deleted: false,
      localVersion: (oldPassage?.localVersion || 0) + 1,
      updatedAt: Date.now(),
    };
    await store.put(passageRow);
    await outbox.put({
      id: crypto.randomUUID(),
      scope,
      entityId: passageEntityId,
      kind: PASSAGE_KIND,
      key: updatedPassage.id,
      value: cloudValue(updatedPassage),
      deleted: false,
      baseRevision: passageRow.revision,
      localVersion: passageRow.localVersion,
    });

    // 4. Record study event for timeline
    const eventId = `read-aloud:${finalAttempt.id}`;
    const eventValue = {
      id: eventId,
      feature: 'speaking',
      resourceId: passage.id,
      type: 'pronunciation',
      at: finalAttempt.createdAt,
      href: `/speaking/read-aloud?passage=${encodeURIComponent(passage.id)}`,
      score: finalAttempt.overallScore,
    };
    const eventEntityId = entityId(scope, 'events', eventId);
    await store.put({
      id: eventEntityId,
      scope,
      kind: 'events',
      key: eventId,
      value: eventValue,
      revision: 0,
      deleted: false,
      localVersion: 1,
      updatedAt: Date.now(),
    });
    await outbox.put({
      id: crypto.randomUUID(),
      scope,
      entityId: eventEntityId,
      kind: 'events',
      key: eventId,
      value: eventValue,
      deleted: false,
      baseRevision: 0,
      localVersion: 1,
    });

    await tx.done;
    notifyLocalCommit();
    return { passage: updatedPassage, attempt: finalAttempt };
  } catch (err) {
    try {
      tx.abort();
    } catch {}
    await tx.done.catch(() => {});
    throw err;
  }
}

export async function loadReadAloudAudio(
  audioRefKey: string,
  scope = currentScope(),
): Promise<Blob | null> {
  if (!audioRefKey) return null;
  await getDB();
  const raw = await getRawDB();
  const row = await raw.get('cloudEntities', entityId(scope, AUDIO_KIND, audioRefKey));
  if (!row || row.deleted) return null;
  const val = row.value as StoredReadAloudAudio | undefined;
  return val?.recording instanceof Blob ? val.recording : null;
}
