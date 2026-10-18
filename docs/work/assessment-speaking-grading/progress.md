# Speaking grading latency fix

Goal: recoverable audio grading with the selected model; keep recordings/history. Local only; Engineer Roadmap excluded.
Branch: `codex/fix-assessment-speaking-grading`; base HEAD `a2ad22a650d3e48aff2ba335026a19dca77dcf4d`. Initially clean.

Cause found in code: fixed task and summary omitted existing fast-reasoning configuration; busy UI offered no cancellation, and background/replay cancellation was silently suppressed. Recorder finalization is already bounded at 2s, provider/client at 45s/55s. Exact live-provider delay was not reproduced with a real key.

Implemented: enable existing model-specific fast reasoning in assessment grading/summary, retain selected model/audio/rubric/deadlines. Show waiting status and Dừng chấm; cancellation explains retry and preserves recordings. Cancellation is disabled once committing an accepted result. No storage schema or persistence logic changed.

Verification: [evidence](evidence.json) records hashes/runtime/build/fixtures/commands/logs/limits. API regression red (2 failures) → green (14 scoped tests). Typecheck/lint/build/CSS/docs pass. Production Chrome: 4 focused browser passes across desktop/mobile; slow/timeout/cancel/late response/retry plus all six task grades and summary/reload. Four palettes, 320–1280 widths and 200% zoom covered; reviewed dark wait + light timeout screenshots. UI/UX, React and verification-before-completion skills applied. Initial browser failure was fixture focus modality; corrected with keyboard input. Build-generated tsconfig include additions removed after build.

Limits: mocked provider/synthetic audio only, latency improvement unmeasured live; no physical mic/PWA. Shared shell wrapping/skip-link overlay visible in full-page zoom screenshot is outside scope; no universal UI acceptance claim. No learner data/key accessed, no publication.

Next: local implementation complete. Live Gemini timing and production rollout remain separate; do not deploy without user authorization.
