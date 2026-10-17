# News retention and account counts: current checkpoint

Goal: explain automatic feed persistence/sync; cap saved news at 50 per scope; correct inflated “Bài học & Luyện” account total.
Branch: `fix/news-retention-50`; base HEAD `35a9408050856fe5f8a919b2b0a0257b7a23c28c`; clean initial checkout. Work is local, no commit/push/deploy or real learner database access.

Cause: feed listing cards are runtime only. NewsLearningReader saves full content when opened, bookmark after 500 ms scroll debounce and read marks. Previously no retention. CloudProvider polls every 30 s, debounces local changes 2 s, syncs on foreground/online. Study activity ticks every 10 s while active. The account “lessons” counter included events, settings, history indexes and other supporting entities, so 301 did not mean 301 lessons; actual account breakdown cannot be inferred from screenshot.

Implemented: news writes evict least recently updated snapshots above 50 in the same transaction, with content-free revision-aware deletion tombstones. Initialization, pull, guest adoption and conflict resolution prune overflow too. Tombstone metadata stays for sync safety; study events, practice, vocabulary and flashcards remain. Counts now deduplicate real Reading materials/News URLs/Speaking/Dictation sessions and count standalone practice/Skills exercises, excluding events/settings/sidecars/deleted lessons. No UI/CSS/schema change. Contracts updated.

Verification: 28 affected tests pass on Node24.14.1/npm11.11.0; typecheck, scoped ESLint, docs/workflow checks and diff whitespace pass. Tests cover >50 writes, rollback on failed deletion queue, reload, scope isolation, cloud pull and deletion sync, inflated event counts and material deduplication. See [evidence](evidence.json) for input hashes/logs/limits. Initial retention regressions failed before implementation. One invalid duplicate-identity fixture was corrected.

Limits: fake-indexeddb and mocked fetch only; live Supabase, real account counts and browser/device integration not verified. Existing automatic sync schedule unchanged. No outstanding observed failure.
Next: review local changes; on user-authorized live runtime adoption, verify account lesson total and retention without exposing learner content. No routine test reruns unless evidence inputs change.
