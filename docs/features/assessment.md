# Assessment · approved target

Entry: `/skills/assessment`, listening, speaking, results. Implement W3-ASSESS/W3-SPEAK after the W2 fixture vertical slice; fixture profile is never labelled a real test result. Current fixed nine-question implementation is not an adaptive assessment.

## Draft lifecycle

`device-check → listening → speaking → review → finalized`. Save assessmentId, bankVersion, selected item IDs, responses and step after each accepted answer. Reload resumes the same items; retest creates a new assessmentId. Finalize is idempotent and appends a profile snapshot; it never replaces prior history or silently resets the active roadmap.

Device check starts speaker/mic only after user action. Denied/unavailable mic offers typed practice clearly labelled. Pause/cancel/route change stop recording/TTS/timers; missing audio yields null acoustic measures. Audio with no speech cannot become a high score.

## Listening diagnostic v1 (not calibrated CAT)

Version an original/licensed item bank with IDs, audio script or reliable asset, level band, subskill tags (gist/detail/connected speech/vocabulary in context), answer key/alternatives and explanation. Runtime validate every item. A bank with insufficient coverage cannot claim a measured subscore.

Initial level B1 unless a valid previous diagnostic exists; deterministic non-repeating selection seeded by assessmentId. Start 4 coverage items (one per tag), then select unseen items near current band with least-covered tag. After each 3-answer block, ≥2 correct moves at most one band up, 0 correct at most one down; otherwise stay. Clamp A1–C2 and adapt only if bank coverage exists. Minimum 12 / max 20 items; stop after 12 if each tag has ≥3 scorable answers and the last two blocks keep the same band. Otherwise stop at 20 and flag low coverage/confidence. Insufficient bank ends with “chưa đủ dữ liệu”, not a fabricated B1/65. Store selection/scoring algorithm version. CEFR is an explained diagnostic estimate, never a certificate or IRT claim.

Subscores = actual correct/scorable answers per tag, with numerator/denominator and uncertainty. For diagnostic v1 the final estimate is the selector band at stopping, with coverage met; if stopped at max while unstable, label provisional/low confidence. Coverage not met means level=null, not a default level. Keep this transparent heuristic versioned; do not offset listening score by arbitrary constants. Unit-test selector/stopping/coverage independently of UI.

## Speaking and results

Use versioned tasks appropriate to observed band: story/description/opinion; topic, prep/time budget and rubric are explicit. Preserve editable transcript with provenance; retry does not overwrite finalized attempts. Transcript permits task fulfillment, vocabulary and grammar evaluation. Pronunciation/rhythm/fluency acoustics require recorded audio/timing and a provider that actually analyzes them; otherwise `null` / “Chưa đo”, never word-count/random 80/90. If timed transcript analysis is shown, label it as text/timing proxy.

Rubric score ranges, evidence excerpts/item references and limitations are validated. Provider failure offers retry or deterministic feedback only where defensible and clearly labelled; no passing synthetic evaluation. Results show listening and speaking independently, measured tags and source/confidence; do not infer reading/writing. No uniform passive-active-gap diagnosis for all users.

Retest appends finalized snapshot and asks whether to apply a new roadmap revision to unstarted work; in-progress/completed content remains stable. Target defaults B2 listening/speaking, 60 min/day, 8 weeks; no auto-upgrade to C1/C2. See [roadmap](roadmap.md).

Prove draft reload, deterministic selection/no repeats, coverage/stop bounds, transcript-only null acoustics, invalid response, retry/history append, retest preserving active exercise and result→day-one navigation. Genuine audio/provider evaluation remains a separately labelled integration check.

## Implemented form rotation ·15/10/2026
New assessments choose among10 authored forms (`authored-placement-2-form-1`…`10`),72 question items per form across six bands/four tags (720 items,180 levelled passages) and10 speaking topics. Least-used form selection plus random ties runs in the assessment write transaction, so ten fresh sessions cover all forms. Each assessment freezes bankVersion and currentItemId; reload uses the same adaptive item. Original72item `original-diagnostic-1` is retained for saved drafts/results. Forms are original practice diagnostics with shared item scaffolds, not calibrated independent exam forms. No AI key is required for listening tests; optional AI still evaluates submitted speaking text under the existing boundary.
Roadmap always exposes placement/retest plus source profile and latest result. Results require explicit application to revise unstarted work; no automatic course replacement. Assessment hero Pami is52px mobile/64px desktop, positioned top-right without a large greeting bubble.

Diagnostic Speaking shares the bounded capture owner and local measurement/replay Popup. Submission awaits final text and recording bytes before save/evaluation; editing/cancellation cannot submit a stale take. Existing recording persistence/backup contracts remain, with no database migration. AI still evaluates confirmed text via the selected existing model; acoustic scores stay null. [Capture implementation and manual test](../work/speaking-recognition-accuracy/manual-test.md).
