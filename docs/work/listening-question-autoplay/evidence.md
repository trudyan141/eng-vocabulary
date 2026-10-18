# Verification · 18 October 2026

Runtime/input hashes/build identity: [inputs.json](inputs.json). All commands used Node 24.14.1 and npm 11.11.0. Logs and browser artifacts are ignored under `.local/listening-question-autoplay/`.

| Check | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | exit 0 |
| Scoped lint | `npx eslint src/hooks/useQuestionAutoplay.ts src/components/skills/AudioPlayer.tsx src/components/skills/DiagnosticUI.tsx src/components/skills/ExerciseRunner.tsx src/components/listening/dictation/DictationLesson.tsx tests/e2e/listening-question-autoplay.spec.ts` | exit 0, no errors/warnings; `lint-final.log` |
| Audio lifecycle | `npx tsx --test tests/audio-lifecycle.test.ts` | 12 passed, 0 failed |
| Production build | `NEXT_DIST_DIR=.next-listening-autoplay npm run build` | exit 0; `build-final.log` |
| Production browser | `E2E_BASE_URL=http://127.0.0.1:3219 E2E_OUTPUT_DIR=.local/listening-question-autoplay/results-final npx playwright test tests/e2e/listening-question-autoplay.spec.ts tests/e2e/listening-assessment-audio.spec.ts` | **16 passed, 0 failed (1.1m)**; `e2e-final.log` |
| CSS ownership | `npm run check:css` | pass, 18 files / 1394 rules; no CSS changed |
| Docs | `npm run check:docs` | pass |
| Git hygiene | `git diff --check`; `git check-ignore .local/listening-question-autoplay .next-listening-autoplay` | clean diff whitespace; generated outputs ignored |

Browser coverage: current question text and ≥950ms delay from DOM transition, no initial/reload autoplay, manual replay cancelling duplicate autoplay, generated Dictation automatic and manual progression, options/transcript/route cancellation, Escape, synthetic background/foreground (no restart), stopping active speech, all four listening runner types including different items sharing one passage. Existing Edge fixture also verifies current passage/manual playback and release on route leave.

Limits: mocked browser speech and synthetic Edge WAV; no live provider requests, actual learner data, physical device audio or live YouTube iframe. Earlier runs exposed timing/selector fixture issues and one stale-server hydration failure during rebuild; they are not final acceptance evidence. The final server was started after successful build and stopped after the passing run.
