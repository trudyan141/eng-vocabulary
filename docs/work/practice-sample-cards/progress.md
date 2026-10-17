# Practice sample cards
Goal: replace divider rows with shared clickable cards for Reading and generated Dictation samples.
Baseline: main / 0a859fe; clean checkout. Local implementation only.
Implemented: shared native button cards, theme tokens, responsive two/one columns, focus/reduced-motion/disabled styling. Existing sample handlers and metadata preserved. Removed superseded route CSS; generated tsconfig edits reverted.
Verification: production webpack build exit 0; CSS ownership exit 0; final typecheck/lint exit 0; diff check clean. Initial `npm run check`: docs/CSS/types pass, 285 tests passed, 2 skipped, 1 failed (missing semantic intent on new card). Fixed with secondary intent; affected button-intents tests pass (1/1), plus final CSS/lint/types checks. No unchanged full-suite rerun.
Browser: 42 checks passed across Reading/Dictation, 320/390/430/768/1280 and four themes; card geometry, one/two columns, metadata, Enter opens actual sample; also CSS zoom 200%, reduced motion and visible keyboard focus. Desktop/mobile screenshots inspected. Details/hashes/build/runtime in evidence.json; logs/screenshots under ignored .local/practice-sample-cards/.
Limits: isolated Chrome desktop emulation, CSS zoom proxy; no physical device or native browser zoom; loading/error generation and audio flows unchanged, not revalidated. Floating Pami retains user-controlled placement.
Remaining: none in implementation. Next: user visual review; no commit/push/deploy.
