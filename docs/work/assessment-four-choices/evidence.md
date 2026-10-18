# Verification ·18October2026

[Source/runtime/build inputs](inputs.json), [basis and primary references](findings.md). Logs/traces/screenshots under ignored `.local/assessment-four-choices/`. Node24.14.1/npm11.11.0, local production Turbopack. No learner-data reset, live provider request, commit, push or deployment.

| Check | Command | Result |
|---|---|---|
| Complete required checks | `npm run check` | **exit0**: docs/CSS/typecheck/lint passed;389unit tests,387passed,2existing skips,0failed; `check.log` |
| Build | `NEXT_DIST_DIR=.next-assessment-four npm run build` | exit0; `build.log` |
| Stable all-source/test types | `npx tsc --noEmit --incremental false -p .local/assessment-four-choices/tsconfig.json` | exit0; `types.log` |
| Affected lint | scoped eslint on bank/UI/test sources listed in inputs | exit0; `lint-final.log` |
| Objective grading | included `tests/diagnostic-objective.test.ts` |720items,2700persisted key/distractor/typed-response grading checks; passing in final full check |
| Browser | `E2E_BASE_URL=http://127.0.0.1:3225 E2E_OUTPUT_DIR=.local/assessment-four-choices/results npx playwright test tests/e2e/assessment-four-choices.spec.ts tests/e2e/assessment-audit.spec.ts tests/e2e/assessment-variety-upgrade.spec.ts` | **12passed,0failed (47.6s)**; `e2e.log` |
| Hygiene | `git diff --check`; `git check-ignore .local/assessment-four-choices .next-assessment-four` | whitespace clean; generated outputs ignored |

Content checks cover all540multiple-choice items: four normalized-distinct options, exactly one key, all old options retained plus one authored distractor, all720scripts/keys/evidence unchanged from frozen v5, A–D key distribution balanced. Current-bank runtime validation rejects a three-choice v6 item while historical v5 keeps three. Forward same-form v3/v4/v5→v6 selection, old/current item freeze, idempotent submission, historical response identities and backup/cloud validation pass. Initial older assertions expecting current v5/three choices failed as expected after revision; updated current expectations while retaining explicit historical fixtures. Final full checks have no failed tests.

Production browser acceptance: new four rows align x/width with increasing non-overlapping y positions and44px+height; text/page do not overflow at320/390/430/768/1280, sunshine/sakura/mint/night, and200%CSS zoom. Each answer can be selected without persistence before Submit; keyboard focus, durable correct submit/reload, v5three→v6four transition, v3future-selection upgrade, full12–20question listening→Speaking→results, exact current synthetic audio bytes/chunks/cache and late-response cancellation pass. Desktop/mobile/zoom screenshots visually inspected. Shared `.lesson-options` owner changes all Skills option grids to one column; underlying practice-bank choice counts remain unchanged.

Limitations: synthetic browser audio fixtures and fake IndexedDB validate app behavior/internal alignment, not live-device listening or psychometric quality. Fourth distractors were reviewed against their scenes in source; no human response dataset, item discrimination study, reliability or CEFR calibration is claimed. Four choices change random-guess odds only; the assessment remains an authored heuristic estimate. Existing in-progress legacy question intentionally retains three choices until submitted, avoiding mid-question edits/regrading. Sources compare exam formats only; no copyrighted exam questions/audio were imported.

Task-added build paths were removed from tsconfig, preserving other dirty paths. The owned3225server was stopped after verification; other servers left alone.
