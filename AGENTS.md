# CoachMyEnglish · eng-vocabulary

Next.js App Router / React / TypeScript; Chibi School Club v3 / Pami Kitten approved15/10/2026.

## Start / resume
- Check repo/branch/HEAD/dirty diff; preserve work; exclude Engineer Roadmap.
- Rebuild: [START](docs/ai/START.md) → checkpoint → `node docs/ai/workflow.mjs next` / `context TASK_ID`; scoped contract/code/callers.
- Sole rebuild ledger: [tasks.json](docs/work/approved-rebuild-v3/tasks.json); resume checkpoints, older rebuilds superseded.
- Features/bugs: [index](docs/README.md), checkpoint, multi-step project-maintenance; scoped reads.
- Follow [workflow](docs/quy-trinh-lam-viec.md): scoped checks, short checkpoint, no appended log.

## Invariants
- Product: [principles](docs/product-principles.md): free learning app, Gemini final grading fallback, simple results; no mandatory learner evidence/expert calibration.
- Local only: no push/deploy/merge/main change/data reset. Local work/checks need no repeat approval; preserve dirty work; delegate only with current user authorization.
- Keep IndexedDB `vocabulary-app`, histories, URLs, flashcard scheduling. [Data contract](docs/data-and-storage.md) before storage/backup edits: additive migration, no false saved state.
- Never log/export credentials or private learner content. Use synthetic isolated fixtures.
- Use [design system](docs/design/system.md): four themes, new kitten/avatar, visible focus/safe areas, reduced motion, opt-in cues/audio cleanup. Prototype ≠ AI/persistence.

- UI: use UI/UX skills and [visual review](docs/design/system.md#contextual-ui-review). One primary action, simple defaults. Settings/tips: shared popup/popover (short text: tooltip), no layout shift. All inner screens: mobile/desktop/zoom200%, long/loading/error/expanded; no overflow/clipping/overlap/lost scroll. [Buttons](docs/design/system.md#button-groups-and-spacing).

- Sentence translations: small Vietnamese line below English; no modal by default. [UI rules](docs/design/system.md#sentence-translation-placement).

- CSS: [ownership](docs/design/css-ownership.md); edit owner, no unlayered/duplicate/competing rules or importance escalation. Run `npm run check:css` and affected responsive/theme/interaction checks.

- Share identical behavior, no copied variants. Switches use `components/ui/Switch.tsx` track/hit target. Dictionary/word-detail headings: available IPA beside word; missing IPA: dictionary → Gemini model fallback, persist success. Never invent phonetics or hide failure as saved data.

## Verification / handoff
- Test affected behavior first; widen for shared/data risk, failures or required integration. No routine full suites/builds/unchanged reruns; summary-first logs. [Validation](docs/ai/VALIDATION.md). Node24/npm; no stale-yarn lock regeneration (W0-TOOLCHAIN).
- Evidence: affected hashes/runtime/build/fixtures/commands/results/artifacts/limits; reuse matching inputs only. Mock/build ≠ live/device/PWA.
- On stop/switch: evidence/checkpoint decision, failure, next. Logs: ignored `.local/`, no transcripts.
- Git: ignore `.next-*/`/Python cache; logs `.local/`. Check status/ignore; untrack generated only, keep copies.
