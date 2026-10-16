# CoachMyEnglish · eng-vocabulary

Next.js App Router + React + TypeScript. User approved Chibi School Club v3 / Pami Kitten on 15/10/2026.

## Start / resume
- Confirm repo/branch/HEAD/dirty diff; preserve work. Engineer Roadmap excluded.
- Rebuild: [START](docs/ai/START.md) → checkpoint → `node docs/ai/workflow.mjs next` / `context TASK_ID`; read only assigned contract/code/callers.
- Only rebuild ledger: [tasks.json](docs/work/approved-rebuild-v3/tasks.json). Checkpoints resume; older rebuilds superseded.
- Features/bugs: [docs index](docs/README.md), named checkpoint, project-maintenance for multi-step work; scoped reads.
- Follow [workflow](docs/quy-trinh-lam-viec.md): scoped checks, one short checkpoint; no appended log.

## Invariants
- Local only: no push/deploy/merge/main change/data reset. Requested local implementation/checks need no repeat approval. Preserve dirty work; delegation needs current user authorization.
- Preserve IndexedDB `vocabulary-app`, histories, existing URLs and flashcard scheduling. Read [data contract](docs/data-and-storage.md) before storage/backup edits; additive migration, no false saved state.
- Never log/export credentials or private learner content. Use synthetic isolated fixtures.
- Use [approved design system](docs/design/system.md): four themes, new kitten/avatar, visible focus/safe areas, reduced motion, opt-in cues and audio cleanup. Prototype ≠ AI/persistence.

- Feature UI: one clear primary action, simple defaults. Settings/tips use shared popup/popover (tooltip for short text), never shifting main layout. Verify all inner screens mobile/desktop/zoom200%, long/loading/error/expanded states: no overflow/clipping/overlap/lost scroll. [UI acceptance](docs/design/system.md#feature-ui-acceptance).

- UI/CSS changes must follow [CSS ownership](docs/design/css-ownership.md). No unlayered CSS, duplicate selector owners, `!important` or important utilities. Edit the owning component/state rule; never append a competing patch. Run `npm run check:css` plus affected responsive/theme/interaction checks before UI handoff.

- Reuse shared components for identical behavior; no copied variants. All on/off switches use `components/ui/Switch.tsx` (shared track and hit target). Dictionary/word-detail headings show available IPA next to the word; missing IPA uses dictionary → Gemini model fallback and persists successful enrichment. Never fabricate phonetics or hide failure as saved data.

## Verification / handoff
- Test affected behavior first; widen for shared/data risk, failures or required integration. No routine full suites/builds or unchanged reruns; summary-first logs. [VALIDATION](docs/ai/VALIDATION.md). Node24/npm; no stale-yarn lock regeneration (W0-TOOLCHAIN).
- Evidence: affected hashes/runtime/build/fixtures/commands/results/artifacts/limits; reuse matching inputs only. Mock/build ≠ live/device/PWA.
- Before stopping/switching update evidence/checkpoint: decision, failure, next step. Logs in ignored `.local/`; no transcripts.
- Git: ignore `.next-*/`/Python cache; logs in `.local/`. Check status/ignore; untrack only generated files, retain copies.
