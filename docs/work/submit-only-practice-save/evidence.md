# Submit-only save evidence · 18 October 2026

[Input hashes, runtime and build](inputs.json). Logs/traces/screenshots: ignored `.local/submit-only-practice-save/`. Local implementation only; no database migration/reset, publication or real learner data.

## Root cause and reproduction

Dictation's textarea called `onEdit` for every character, committing the session/history and toggling `saving`. The isolated regression against the previous matching Dictation production implementation failed with **revision expected 1, received 25** after typing/blur (`red.log`). The corrected implementation leaves revision unchanged until Check. Explicit hints/views preserve assistance/exposure but do not persist the typed answer.

## Verified commands

All npm commands use Node 24.14.1 / npm 11.11.0.

| Command | Result / log |
|---|---|
| `NEXT_DIST_DIR=.next-submit-only-final npm run build` | exit 0, Turbopack production; `build-final.log` |
| `npx tsc --noEmit --incremental false -p .local/submit-only-practice-save/tsconfig.json` | exit 0; all source/tests/scripts plus this task’s stable production types; `types-scoped.log` |
| `npx eslint` with the nine changed source files and four affected browser fixture/spec files | exit 0, no errors/warnings; `lint-final.log` |
| `npx tsx --test tests/dictation-storage.test.ts tests/reading-storage.test.ts tests/speaking-learning.test.ts` | 22 passed, 0 failed; `unit.log` |
| `npm run check:css` | ownership pass; no CSS edits; `css.log` |
| `npm run check:docs` | docs links/workflow validation; `docs.log` |
| `git diff --check`; `git check-ignore .local/submit-only-practice-save .next-submit-only-save .next-submit-only-final` | whitespace/ignored generated output checks |

## Production browser coverage

Production origin `http://127.0.0.1:3222`; `E2E_OUTPUT_DIR` points into the ignored task folder. Both mobile/desktop projects use fresh browser contexts. **50 distinct scenario/profile checks passed across the scoped runs**, reusing successful checks when relevant runtime source remained unchanged:

- `npx playwright test tests/e2e/submit-only-save.spec.ts tests/e2e/listening-question-autoplay.spec.ts`: 32 passed; two News fixture failures were resolved separately (`e2e-final.log`). Passing coverage: no answer writes on Dictation/Skills typing and blur, Reading choice/cloze, Diagnostic Speaking, three Speaking modes (including unrelated hint saves), Shadowing retell notes; explicit submit/reload and all seven autoplay/cleanup cases.
- `npx playwright test tests/e2e/submit-only-save.spec.ts --grep 'News exercise|failed Check'`: mobile News and both Dictation failure/retry checks passed (`followup.log`). Desktop News fixture was retried with an explicit saved-article-ready condition (`news-retry.log`: 1 passed).
- `npx playwright test tests/e2e/reading-learning.spec.ts tests/e2e/speaking-learning.spec.ts --grep 'curated reading:|cloze draft/check|submitted chat answers|quota failure|two tabs cannot|backup roundtrip|dictation inserts'`: four Reading checks passed (`existing.log`); obsolete Speaking fixtures were corrected and their affected checks rerun below.
- `npx playwright test tests/e2e/speaking-learning.spec.ts --grep 'submitted chat answers|quota failure|two tabs cannot|backup roundtrip'`: 8 passed (`speaking-retry.log`). Verifies repeated answers, unsent edits discarded on reload, durable quota error/retry, stale-tab conflict and backup/import retaining committed history while excluding newer unsent edits.
- `npx playwright test tests/e2e/speaking-learning.spec.ts --grep 'dictation inserts'`: 2 passed (`mic.log`), using synthetic media plus recognition events. Caret/interim/selected-span edits remain correct and unsubmitted recognized text is discarded on reload.

The final plain `npm run typecheck` raced a concurrent assessment build deleting its generated `.next-assessment-alignment/types` files (58 TS6053 missing-file errors, no other diagnostic codes). The isolated config extends the unchanged workspace compiler options and checks all source/tests/scripts using this task’s stable production-generated types; it passed. No other task’s config/build files were removed.

Initial fixture corrections: Reading must return to its reader before opening cloze; News opens via its canonical article deep link and waits for the saved article before toggling exercise mode. Older Speaking specs read obsolete localStorage keys and injected failure into Storage rather than the current canonical IndexedDB boundary; they now read scoped entities and inject durable IDB failure. The capture fixture needed synthetic media before recognition could start. These were test-fixture failures, not silent skips or product changes. Final-source browser checks have no unresolved failures.

Limits: synthetic provider/audio/visibility/media fixtures; no live model, physical microphone/device, live YouTube or PWA claim. News currently exposes no cloze blanks without vocabulary targets, so its browser case verifies the explicit snapshot boundary; no News typing capability is invented. Existing legacy drafts remain readable, new unsent edits are intentionally lost on reload/navigation. Independent activity/bookmark/settings/assistance writes continue where implemented and exclude unsent answer content. Temporary owned servers were stopped; other servers/processes were preserved.
