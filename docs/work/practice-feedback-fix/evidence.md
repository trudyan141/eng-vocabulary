# Verification · 2026-10-15
Branch `codex/local-app-rebuild`, base HEAD `426c8883d4ba268edd0e3ffea558a90195f3f074`; extensive pre-existing dirty work preserved. Node24.14.1/npm11.11.0. No delegation, publish, data reset or live private learner requests.

## Final checks
- `npm run check`: PASS docs/workflow, TypeScript, 76 unit tests, lint.
- `NEXT_DIST_DIR=.local/practice-feedback-fix/build npm run build`: PASS; build ID `BmR9uzbmpXKMYDmsDAzAl`.
- Final production server on isolated port3127: `E2E_BASE_URL=http://127.0.0.1:3127 npx playwright test tests/e2e/practice-feedback.spec.ts`: 14 PASS, desktop/mobile. Covers delayed generation, visible provider error+retry, cancellation and ignored late completion, 90s deadline, partial masking/reload/retry, explicit assisted reveal, actual Practice grid/card styling.
- Earlier same-task production regression `practice-feedback.spec.ts learning.spec.ts news-practice-polish.spec.ts`:43 PASS,5 intentional viewport skips. Includes all nine runners and 5 widths ×4 themes; final deadline cancellation helper subsequently received unit tests, full check, rebuild and affected14 E2E rerun.
- Live existing localhost:3001 independently reproduced stale global stylesheet (card inline/border0, grid block). Route-specific stylesheet now loaded; actual computed flex/border/padding and two-column grid plus screenshot verified. Existing user's development server left running.
- `git diff --check`: trailing blank line from CSS extraction removed before final check.

## Evidence and limits
Ignored `.local/practice-feedback-fix/input-hashes.json` records SHA256 of affected inputs. Artifacts: `loading-{desktop,mobile}.png`, `masked-{connected_speech,dictation_pro}-{desktop,mobile}.png`, `practice-fixed-{desktop,mobile}.png`, served pre-fix CSS. Loading mobile, masked mobile and Practice screenshots visually inspected. Final globals-only whitespace cleanup after build has no CSS semantic change.
Synthetic isolated browser fixtures; no user key or learner answer exported. Provider errors/delays mocked, not live-provider acceptance. Indeterminate bar intentionally has no invented percentage: stages+elapsed time reflect actual state. Top-level preparation90s and each AI request45s bounds; explicit cancel clears timers and aborts request. Existing persisted answers/hints retained; no schema migration.
