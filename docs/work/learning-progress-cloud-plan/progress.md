# Learning progress + Google sync plan

16/10/2026 · Task `learning-progress-cloud-plan` · planning only.

Repo `/Users/trunglk/Documents/trung-github/eng-vocabulary`, branch `fix/roleplay-client-crash`, HEAD `c8877fde01f7bfe32e03445a18bacb55d34b3d4f`. Pre-existing Reading/Roleplay/translation/dictionary work preserved. No delegation, app edits, package install, user-data access, cloud setup, push or deployment.

Survey complete: all current learning families, including news, generated story/conversation, cloze, dictation, roleplay/opinions/questions, dictionary/words, flashcards, word-writing, IPA and Skills. Main finding: current Progress consumes only Skills attempts/completion events. Several other features keep partial histories; flashcard reviews and word-writing drafts are state-only. Reading progress follows TTS; custom Q&A misses mount auto-restore. DB is v2 despite older contract wording.

Deliverables: [plan](plan.md), [scope](task_plan.md), [findings](findings.md), [fingerprints](audit-inputs.json). Recommendation: local persistence/scopes/typed events first, Google+Supabase with explicit guest adoption and idempotent sync, then app-wide progress/evidence-based encouragement. Audio cloud opt-in deferred. Estimate27–42person-days provisional, overlapping Speaking persistence must not be double-counted.

Implementation not started. Next operation after a direct implementation request: recheck current diff/schema, open separate P0 checkpoint, finalize metrics/identity/conflict/backup, then news→local save→reload→Progress vertical slice. Keep rebuild ledger unchanged; external project/OAuth config only needed for live auth acceptance.

Validation: task Markdown links/whitespace pass; all117source/config/contracts/test fingerprints unchanged at verification; `git diff --check` pass. Workflow check passes23tasks/26routes; workflow tests6/6pass. `next` reports no automatically ready rebuild task; `context W5-ACCEPT` confirms independent feature planning and existing partial manual acceptance. Checks ran with Node24.19.0 and available npm10.9.2 (packageManager requests11.6.0; no toolchain/lock change).

Full `npm run check:docs` failed at global link-check stage because concurrently appearing `docs/work/speaking-learning-upgrade/START.md` referenced missing `tasks.json`, `tasks/SPK-00.md`, `preparation-snapshot.json`. Those are outside this task and were not edited. Independent workflow and task-only checks above ran afterwards. Concurrent `translation.ts`, `tsconfig.json`, reading-word-meaning and speaking-learning-upgrade work was also preserved. See [validation evidence](evidence.json).

No app tests/build required for this docs-only task. Live login, cross-device, runtime reproduction, microphone and HTTPS-PWA remain unverified.
