# Roadmap / generation · approved target

Read with [data identities](skills-data.md) for W1/W2. Existing `/api/skills/exercise` evaluates; do not rename it “generation” while leaving consumers unchanged. Add a dedicated typed generation boundary (recommended `/api/skills/generate`), keep evaluate compatibility or an explicit adapter.

## Curriculum

Materialize metadata for exactly 8 weeks  × 7 days. Each day has four blocks:10 min gist/speed,15 min connected/dictation,15 min shadow/sprint,20 min active vocabulary/sentence/roleplay. Weekly review adapts types within these budgets; week 4 midterm/week 8 retest occupy a scheduled block, not an extra 60 min day. Planned and measured active minutes are distinct. No day locks permanently because of absence.

Use profile revision, measured weaknesses and selected saved word IDs; freeze word set/specVersion for the current exercise. Empty vocabulary uses labelled curated word set or a clear add-words path. A legacy profile may open curated practice labelled unverified, never an invented new assessment.

`/skills/training?roadmapId=…&revisionId=…&dayId=…&exerciseId=…` resolves a stored spec, verifies all relations and loads checkpoint/content. Do not trust a URL type cast. Legacy `?type=` opens explicitly standalone practice of that supported type; invalid/missing identity has useful recovery, never a blank renderer.

## Applying a fixed assessment

Results offer two explicit modes in the shared Popup. Updating the current course revises only unopened work; opened/completed exercise IDs and their content remain frozen. Starting a new course creates a new roadmap, revision, days and224exercise IDs using the selected assessment profile and saved vocabulary. Old courses, attempts and content remain stored; completion is tied to exercise identity and is never copied to a fresh course. The fixed eight weekly themes/titles can repeat across courses. A2 remains a practice fallback when a skill is unmeasured, never a fabricated diagnostic score.

## Generation state machine

`missing → pending → running → validated → ready`. Persist content+canonical pointer transactionally before ready. Failure/cancel are recorded; retry increments epoch and reuses successful content. Restarting app recovers expired leases/pending jobs and offers retry, not an infinite spinner. A cancelled/obsolete response cannot overwrite a new epoch/revision.

Stable generationKey/contentKey per [data contract](skills-data.md). Single-origin dedupe uses Web Locks if available plus transactional IDB lease/fallback. Lease TTL 60s with heartbeat 15s while active, captured owner token+epoch; stale owner cannot commit, owner tab disappearance permits takeover after expiry. Hidden/closing tab stops work and lets lease expire/release; no guarantee of provider billing exactly once after crash. Request abort is best effort, not a durable backend job.

Double click/two tabs on one spec converge on one canonical content record and at most one current owner. Existing ready content opens without new generation. No eager generation of56 days; optional next-item prefetch requires explicit budget and cannot change used content.

## Provider boundary

One shared Skills client reads hydrated SettingsProvider, sends existing compatible `x-gemini-api-key` header (server may still accept old alias), redacts logs/errors and passes AbortSignal. No key in query string, fixture or backup. Never silently drop a configured key.

Validation discriminated by type: schemaVersion, all scope IDs, content language/difficulty, bounded arrays/text, answer options/indexes, numeric ranges, required script/rubric and non-empty meaningful content. Revalidate server-side and before persistence. Structured JSON parsing alone is insufficient. Reject mismatched IDs/types/model output; do not turn an AI error into a high-scoring sample.

Initial generation deadline 45s total, evaluation 30s; central configurable policy. Max 2 total attempts (one retry) for transient network/5xx only within deadline; 401/403/invalid/schema errors do not auto-retry. 429 records Retry-After and offers retry when eligible. No serial model hunt; one supported configured model, explicit compatible fallback only when documented/validated. Verify current official provider model/API docs at implementation time; do not install/update SDK because an old research date says “latest”.

Error codes: missing_key, invalid_key, quota, timeout, cancelled, network, provider, invalid_content, stale_revision, storage. UI exposes concise reason + retry/back/settings action. No key: validated curated content of the matching type/band with provenance, or setup guidance. Not every error should trigger fallback automatically.

Proof: ready-content reuse, double-tab race, pending reload/expired lease, cancel/late response, 401/429/timeout/schema/storage errors, generated content bound to correct profile/spec, persisted draft resume. Mocked provider/UI proofs are separate from a real live generation proof.

Implemented review slots: metadata flags the third15minute block on days28/56 as assessmentSlot. exerciseHref routes that block to assessment with a validated replacementExerciseId; finalization contributes completion for that exact slot without fabricated lesson attempts. Revision application freezes linked assessment slots, including an in-progress draft. Existing56×60minute planning stays intact.

## Personalized Shadowing · 17/10/2026
New shadow specs freeze `shadowing-policy-1`, profile/evidence references, recommended level/focus/support/length preset. The starting practice band is the lower available Listening/Speaking band; missing measurements stay provisional, and subscores require coverage before choosing a focus. This practice recommendation never changes measured CEFR or fabricates acoustic weaknesses. Assessment results preview the recommendation.

Shadow/sprint still alternate in the existing15minute block;56days×60planned minutes and day28/56 replacement assessments remain unchanged. Generation is on open. After three distinct committed shadow sessions with self-reports, a deterministic suggestion can shorten samples or reduce one support level. Only user acceptance changes upcoming unopened specs; keeping the current level records the reviewed batch in the new revision. Opened specs/content remain frozen. This initial heuristic is not research-calibrated progression. [Policy details](../work/shadowing-plan/personalization.md).
