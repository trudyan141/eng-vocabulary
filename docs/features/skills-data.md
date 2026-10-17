# Skills data · contract and current baseline

Current source baseline17/10/2026: the ten Skills stores below were added in IDB v2 and remain in `vocabulary-app` v5 via the scoped repository alongside Reading/cloud stores. `src/lib/learning/types.ts`, `schema.ts`, `repository.ts` and `src/services/storage.ts` define actual fields/indexes and commit behavior. Legacy `coach_skill_profile` / `coach_learning_roadmap` remain recoverable migration inputs; they are not the only current Skills persistence. [Data invariants](../data-and-storage.md) still apply. The sections below retain the approved design/required proofs; differences between the minimum contract and exact current schema must be checked in code, not assumed implemented or passing. Cloud ownership/sync uses the [shared implementation](../work/learning-cloud-sync/progress.md), with external setup and live acceptance separate.

## Identity and records

Use opaque stable string IDs (UUIDs at creation), UTC epoch timestamps, `schemaVersion`, and content/rubric version. Keep canonical records in `vocabulary-app`; Skills store contract:

| Store / key | Minimum fields / relations |
|---|---|
| `skillAssessments` / assessmentId | draft/finalized, step, selected item IDs + bankVersion, responses, measurable scores or null, limitations, rubricVersion, createdAt/updatedAt |
| `skillProfiles` / profileRevisionId | assessmentId, independent listening/speaking/subskill estimates, evidence/confidence, source legacy/diagnostic, target preferences; append snapshots |
| `skillRoadmaps` / roadmapId | targetListening/targetSpeaking, activeRevisionId, createdAt; local learner scope |
| `skillRoadmapRevisions` / revisionId | roadmapId, profileRevisionId, reason, weeks/days/spec IDs, priorRevisionId; immutable used specs |
| `skillExercises` / exerciseId | roadmapId/revisionId/dayId or explicit standalone scope, discriminated type, difficulty, minutes, target tags/word IDs, specVersion |
| `skillContents` / contentKey | exerciseId + specVersion, typed validated content, source curated/AI, model/bank/prompt version, generatedAt, audio metadata; no credentials |
| `skillAttempts` / attemptId | exerciseId/contentKey, response evidence, gradingSource/version, nullable scores, status, activeMs, timestamps |
| `skillCheckpoints` / sessionId | scope IDs, attemptId, item/round cursor, draft, hints, activeMs, revision/version; no cached “success” flag without commit |
| `skillGeneration` / generationKey | exercise identity/specVersion/profileRevisionId, pending/running/ready/failed/cancelled, epoch, lease owner/expiry, retryAfter/errorCode, canonical contentKey |
| `skillActivity` / eventId | attemptId, scope IDs, event type, activeMs, timestamp, captured timezone, evaluation evidence reference |

`contentKey` uniquely binds exercise+specVersion. `generationKey` binds that content identity and profile/source revision. Never use exercise type alone as identity or mutable array position as a saved ID. Audio blobs are optional cache/recording evidence with explicit availability; evicted TTS cache must not invalidate content. Decide and document optional recording export sizes in W1-BACKUP; no silent omission of learning metadata.

Indexes needed: roadmap/revision/day exercises, exercise attempts, session checkpoints, assessment chronological history, generation key/state, events by date/attempt. Enforce uniqueness at repository/transaction boundaries; deterministic event ID for each accepted completion, not a new UUID every replay.

## Upgrade and legacy conversion

Keep existing stores/keys. Future schema increments remain additive (current baseline v5; recheck before choosing the next integer). Handle `versionchange` by closing cached connection; blocked upgrade shows reload-other-tab guidance, never auto-delete DB.

Validate legacy `coach_skill_profile` and `coach_learning_roadmap` defensively. Assign deterministic migration IDs from source kind+legacy ID/version so repeated runs do not duplicate. Mark legacy estimates unverified; retain historical payload recoverably. Never synthesize missing measurement/completion evidence. If four-week legacy metadata is incomplete, preserve it as legacy revision and create a new 56-day revision; do not pretend old progress mapped where identity is unknown.

Read legacy → validate/normalize → commit new records + migration marker in one IDB transaction. Only after commit may UI use new canonical data. Keep legacy localStorage recoverable; if malformed, show recovery/export path and leave untouched. No cross-store/cross-localStorage atomicity claim. IDB denied/quota/transaction abort surfaces a recoverable state with draft retained.

## Commit and merge

Completion transaction writes graded attempt, deterministic completion event and checkpoint/progress references together. Check prerequisites and expected revision; stale tabs must not overwrite a newer checkpoint. Atomic DB transaction contains no network call. UI says saved/advances only after commit. On failure retain draft and offer retry; attemptId remains stable so retry is idempotent.

Backup v2 includes all Skills stores and non-secret preferences, accepts legacy v1 through an adapter. Prevalidate schema, sizes, references and credentials before any write. Build ID remap for colliding profiles/roadmaps/exercises/attempts; preserve references, dedupe identical source identities, preserve both valid attempts and stronger progress. Regenerate derived stats from events, not imported counters. Restore into isolated synthetic DB in tests. Partial failures across IDB and legacy localStorage must report what committed; no blanket success or data clear. Exclude credentials recursively and preserve existing local keys when incoming backup omits them.

Required proofs: v1 upgrade with old data intact, repeat migration, corrupt legacy, blocked version/quota, save abort, v1/v2 roundtrip, import twice/collision remap, credential sentinel absent, completion replay across two tabs.
