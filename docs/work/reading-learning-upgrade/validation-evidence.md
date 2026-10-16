# Local acceptance evidence

Build: `.next-reading-learning-final5`, ID `rEC8sAGxnyIyRypLXyAC2v`, webpack production; Node24.14.1/npm11.11.0, Next16.1.1, Chrome155, Playwright1.64.1. Source/config/tests/contracts hashes: [manifest](evidence/input-hashes.json). Logs/screenshots/traces under ignored `.local/reading-learning-upgrade/`. All data/provider/audio are synthetic; no user-profile reset or real credential export.

## Commands and scope

Selected runtime prefix: `PATH=/Users/trunglk/.nvm/versions/node/v24.14.1/bin:$PATH`.

- `npm run check`: docs/CSS ownership/typecheck/all unit/lint. Final result in `check-handoff.log`:219 unit tests passed, docs/CSS/typecheck/lint passed.
- `NEXT_DIST_DIR=.next-reading-learning-final5 npm run build -- --webpack`: pass, `build-final5.log`. Final app source unchanged after build; later changes are docs/test assertions only. Generated tsconfig build includes removed; no dependency/lock change.
- Production `E2E_BASE_URL=http://127.0.0.1:3183 npx playwright test` with files: `reading-crash`, `reading-learning`, `reading-generation`, `reading-layout`, `reading-persistence`, `reading-news-regression`, `reading-dictionary-recovery`, `reading-study-speed`, `reading-word-meaning`, `reading-translation-speed`, `reading-dictation-ui`, `news-theme`, `news-practice-polish`, `backup`, `audio`, `audio-practice-pami` (all under `tests/e2e/*.spec.ts`). Output `e2e-release.log`:99 pass,13 intentional skips,2 newly added News fixture failures. The two failures were case-sensitive link labels; same app/build with corrected fixture passed2/2 in `e2e-news-final.log`. No unresolved application failure in this scoped run.
- Added bookmark proof after that run: `npx playwright test tests/e2e/reading-persistence.spec.ts --grep 'long article'`:2/2 pass on same build (`e2e-bookmark.log`). Reading activity fake clock/backup twice were already covered by release run. App legacy cloze fixture separately passed mobile/desktop in `e2e-followup.log`.
- Skips: opt-in live dictionary/translation checks and duplicate viewport-matrix/backup runs. They are not passes. Entire unrelated Speaking/Skills E2E suite was not rerun or claimed.
- Responsive matrix:320/390/430/768/1280 × four themes, inner read/quiz/summary/review, display/tips native popup geometry, focus return/Escape, CSS zoom200%, actual Settings Dark persistence and reduced-motion. Screenshots in `e2e-release/reading-layout-*`; visual inspection performed on mobile reader/summary and desktop quiz. Settings/help earlier synthetic screenshots under `visual/` describe intermediate UI only, not final acceptance.
- Detector ran once; warnings are semantic blockquote/answer-feedback separators and false-positive square tab underline. The current tab explicitly has radius0. Result `design-detector.json`; no new decoration or duplicate CSS patch added.

## Performance

`npm run perf -- --url http://127.0.0.1:3183 --label reading-learning-final5 --routes /reading/practice-reading --runs 3` passed. Lighthouse simulated mobile cold route, same final build. Full runtime/throttling metadata and ranges in `.local/performance/reading-learning-final5/summary.json`.

Median/range: LCP4511ms (4510–4513), CLS0.000095 (same all three), TBT52ms (50.5–58), own-origin JS252201 bytes (same all three); performance0.84, accessibility1.0. No matched pre-feature baseline exists, so these do not prove an improvement or a regression against old code. First-paint latency remains measurable work for a separate performance task; no new heavy editor/chart/animation dependency was introduced. Dictionary visible-definition fixture timings remained about200–250ms; enrichment failure does not block dictionary or save.

## Reviewed failures and limits

During integration, tests exposed two actual regressions: optional word gloss incorrectly blocked dictionary save; duplicate floating audio status covered reader navigation. Both fixed in owning components/service and verified by previously failing dictionary/save and audio-navigation fixtures on final5.

Other red runs were WIP assertions: old English setup/cloze names, ambiguous alert/more button, reload transition race, asynchronous timer flush, missing generation metadata, case-sensitive News source label. Fixtures now wait for committed/restored state and match actual accessible controls. Failed artifacts remain for diagnosis; they are superseded only by the stated reruns.

Real provider output quality, actual voice/device timing, physical keyboard/safe areas, browser zoom and installed HTTPS/PWA acceptance remain RDR-X1/manual test. Pami stays manually positioned/draggable per current override; a user-chosen location may overlap text. No CEFR calibration, score/band improvement or learning efficacy claim is made.

Final preview `http://127.0.0.1:3178/reading/practice-reading` now serves final5 on the original origin; isolated smoke confirms new compact setup. Temporary owned3180/3181/3182/3183 servers stopped; pre-existing3124 untouched.
