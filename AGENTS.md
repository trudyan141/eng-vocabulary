# CoachMyEnglish · eng-vocabulary

Next.js App Router/React/TypeScript; Chibi School Club v3 / Pami Kitten approved15/10/2026.

## Start / resume
- Check repo/branch/HEAD/diff; preserve work; exclude Engineer Roadmap.
- Rebuild: [START](docs/ai/START.md) → checkpoint → `node docs/ai/workflow.mjs next` / `context TASK_ID`; scoped reads.
- Sole ledger: [tasks.json](docs/work/approved-rebuild-v3/tasks.json); resume checkpoints; older rebuilds superseded.
- Features/bugs: [index](docs/README.md), checkpoint; project-maintenance for multi-step.
- [Workflow](docs/quy-trinh-lam-viec.md): scoped checks, short checkpoint, no appended log.

## Invariants
- Product: [principles](docs/product-principles.md): free learning app, Gemini final grading fallback, simple results; no mandatory learner evidence/expert calibration.
- Local only: no push/deploy/merge/main change/data reset. Local work/checks need no repeat approval; preserve dirty work; delegate only with current user authorization.
- Preserve IndexedDB `vocabulary-app`, histories, URLs, flashcard scheduling. [Data contract](docs/data-and-storage.md) before storage/backup edits; additive migration, never fake saved.
- Never log/export credentials/learner content. Synthetic isolated fixtures only.
- Use [design system](docs/design/system.md): four themes, new kitten/avatar, visible focus/safe areas, reduced motion, opt-in cues/audio cleanup. Prototype ≠ AI/persistence.
- UI: UI/UX skills, [visual review](docs/design/system.md#contextual-ui-review); one primary action, simple defaults. Settings/tips: shared popup/popover, tooltip for short text; no layout shift. Inner screens: mobile/desktop/zoom200%, long/loading/error/expanded; no overflow/clipping/overlap/lost scroll. [Buttons](docs/design/system.md#button-groups-and-spacing).
- [Quiet UI](docs/design/system.md#quiet-learning-ui--user-rule-19102026): hide routine status/function prose and in-practice history.
- Sentence translations: small Vietnamese line below English; no modal by default. [UI rules](docs/design/system.md#sentence-translation-placement).
- CSS: [ownership](docs/design/css-ownership.md); edit owner, no unlayered/duplicate/competing rules or importance escalation. Run `npm run check:css` and affected responsive/theme/interaction checks.
- Share identical behavior, no copied variants. Switches use `components/ui/Switch.tsx` track/hit target. Word headings: IPA beside word; missing IPA: dictionary → Gemini fallback, persist success. Never invent phonetics or fake saved data.

## Verification / handoff
- Test affected behavior; widen for shared/data risk, failures or required integration. No routine full suites/builds/reruns; summary-first logs. [Validation](docs/ai/VALIDATION.md). Node24/npm; no stale-yarn lock regeneration (W0-TOOLCHAIN).
- Evidence: affected hashes/runtime/build/fixtures/commands/results/artifacts/limits; reuse only matching inputs. Mock/build ≠ live/device/PWA.
- Stop/switch: checkpoint evidence/decision/failure/next. Logs: ignored `.local/`, no transcripts.
- Git: ignore `.next-*/`/Python cache; logs `.local/`. Check status/ignore; untrack generated only, keep copies.
