# Optional listening automation · 18 October 2026

[Source hashes/runtime/build](inputs.json). Logs and browser screenshots/traces are ignored under `.local/listening-optional-automation/`. Node 24.14.1 / npm 11.11.0, Chrome desktop and mobile contexts, isolated synthetic learner fixtures. All work local.

| Check | Command | Result |
|---|---|---|
| Production | `NEXT_DIST_DIR=.next-listening-optional npm run build` | exit 0, Turbopack; `build-final.log` |
| Types | `npx tsc --noEmit --incremental false -p .local/listening-optional-automation/tsconfig.json` | exit 0, all source/tests/scripts and stable task-generated route types; `types-final.log` |
| Lint | scoped `npx eslint` over changed source/tests listed in inputs | exit 0, no errors/warnings; `lint-final.log` |
| Backup/default preferences | `npx tsx --test tests/dictation-backup.test.ts` | 4 passed; `unit.log` |
| CSS | `npm run check:css` | pass, 18 files / 1401 rules; no CSS edits |
| Docs | `npm run check:docs` | pass |
| Browser | `E2E_BASE_URL=http://127.0.0.1:3224 npx playwright test tests/e2e/listening-optional-automation.spec.ts tests/e2e/listening-question-autoplay.spec.ts` | 24 passed; 2 UI fixture assertions corrected and rerun below; `e2e.log` |
| UI follow-up | same origin, `npx playwright test tests/e2e/listening-optional-automation.spec.ts --grep 'expanded listening'` | 2 passed; `ui.log`; desktop screenshot follow-up 1 passed in `ui-final.log` |
| Existing sequential behavior | same origin, `npx playwright test tests/e2e/dictation-generated.spec.ts --grep 'nearest hint stays\|opted-in sequential'` | nearest-hint/opt-in 2 passed in `sequential.log`; final-summary 2 passed after fixture correction in `sequential-retry.log` |
| Hygiene | `git diff --check`; `git check-ignore .local/listening-optional-automation .next-listening-optional` | clean whitespace / generated outputs ignored |

**30 distinct browser scenario/profile checks passed across matching scoped runs.** Successful checks reused while runtime source/build remained unchanged. Browser coverage: both default-off, independent switches, explicit translation while staying on correct question, Enter Check→Next, Ctrl and Cmd replay, opt-in across all four listening runners and diagnostic, current script after 1000ms, preference persistence/reload silence, no immediate speech on enabling, cancel pending autoplay, manual replay deduplication, stop/Escape/background/route leave, sequential ten-sentence summary. Shared switches use durable Settings writes; defaults and backup validation/roundtrip verified. No unsent answer persistence introduced.

UI: Dictation options checked at 320/390/430/768/1280 across sunshine/sakura/mint/night and 200% CSS zoom. Shared Skills popup checked at 320px; keyboard focus and scroll/escape verified. Visual inspection: `results-ui-final/.../dictation-options.png`, `skills-options.png`, and the zoom screenshot. At short 200% viewport, popup body scrolls so all controls remain reachable. No new CSS or competing component rules.

Fixture corrections: programmatic `.focus()` after pointer input correctly does not guarantee `:focus-visible`; switched to keyboard Tab before measuring the focus ring. An old final-summary assertion read obsolete localStorage instead of canonical account storage; it now uses the existing `currentSession` helper. Product source was unchanged for these reruns. Old autoplay fixtures now explicitly opt in and select the content matching their exercise type.

Limits: mock speech synthesis/translation with synthetic content in fresh contexts, no live TTS/model/YouTube iframe or physical-device/PWA claim. Enabling/disabling changes persisted account settings; no DB schema/version bump, learner-data reset, scheduling change or migration. Task-added build include paths were removed from tsconfig while preserving other dirty changes. Owned preview server stopped after validation; no other servers stopped.
