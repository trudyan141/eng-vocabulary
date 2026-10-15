# CoachMyEnglish · eng-vocabulary

Next.js App Router + React + TypeScript. User approved Chibi School Club v3 / Pami Kitten on 15/10/2026.

## Start / resume
- Confirm this repo, branch/HEAD and dirty diff. Preserve pre-existing work; Engineer Roadmap instructions do not apply here.
- Rebuild: read [docs/ai/START.md](docs/ai/START.md) and its current checkpoint, then `node docs/ai/workflow.mjs next` / `context TASK_ID`. Read only that task's contract and affected code/callers.
- The only rebuild ledger is [tasks.json](docs/work/approved-rebuild-v3/tasks.json). Checkpoints are resume pointers, not parallel checklists. Older “completed” rebuilds are historical and superseded.
- Other features/bugs: use [docs/README.md](docs/README.md) and a named `docs/work/<task-id>` checkpoint. Use project-maintenance for multi-step work; no blanket read-all-docs or repeated research.

## Invariants
- Keep work local; no push/deploy/merge/main change or data reset. Approved routine local implementation/checks need no repeat approval when user asks to implement/resume. Preserve dirty changes. No delegation without current user authorization.
- Preserve IndexedDB `vocabulary-app`, histories, existing URLs and flashcard scheduling. Read [data contract](docs/data-and-storage.md) before storage/backup edits; additive migration, no false saved state.
- Never log/export credentials or private learner content. Use synthetic isolated fixtures.
- Use [approved design system](docs/design/system.md): four themes, new kitten/avatar, visible focus/safe areas, reduced motion, opt-in cues and audio cleanup. Prototype data is not implemented AI/persistence.

## Verification / handoff
- Select checks via [VALIDATION](docs/ai/VALIDATION.md); npm/Node24 is the selected workflow. Stale yarn metadata is W0-TOOLCHAIN, not permission to regenerate locks.
- Evidence includes affected input hashes, runtime/build/fixture, command/result/artifacts and limits. Reuse only while inputs match. Build/mock success is not live-provider/device/PWA acceptance.
- Before context switch/end update task evidence and short checkpoint with decision, failure, next operation. Long logs go under ignored `.local/`; no chat transcript replay.
