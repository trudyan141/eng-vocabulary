> Superseded entry ·15/10/2026: user approved rebuild v3. Start at [docs/ai/START.md](../../ai/START.md); live status is [approved-rebuild-v3/tasks.json](../approved-rebuild-v3/tasks.json). Earlier completion/review text below is historical, not current app acceptance.

# Checkpoint

State: implementation and local verification complete.

Goal: implement the approved docs/agent workflow, UI/UX and measured mobile performance rebuild. Work stays local on `codex/local-app-rebuild`, base `426c888` from develop. Never push/deploy/merge.

Done: shared AGENTS/docs router/task records; archived legacy instructions; three reviewed project skills with pinned provenance; Inspo install reports Codex already configured. Shared settings/theme; redesigned Home/navigation/hubs/practice layouts; new brand/PWA icons; News redirect; safe backup preferences/Reading migration/card remapping; translation deduplication; audio cancellation, speech and timer cleanup; unused heavy dependencies removed; CI config and repeatable measurement scripts.

Checks on current code: `npm run check` passed (21 docs + shared metadata, TypeScript, 14 tests, lint); production build passed; 16 mobile/desktop E2E tests passed after disabling eager hub/nav prefetch. All three skills pass official validator. Visual checks at 360, 390, 768 and desktop; viewport reset. Git diff whitespace check clean.

Final measurement: 15 mobile Lighthouse runs complete in `.local/performance/release-local/`, compared with baseline. Transfer reduced 60–63%; accessibility 100 across the five audited empty entry routes; CLS 0. LCP lab medians remain 2.79–2.94s, TBT medians increased modestly (62–79ms final); do not claim field CWV or CPU improvement. Full conditions/ranges in docs/performance/results.md. Budget checker: 0 warnings. Successful E2E traces and current-document interaction summaries saved locally; no field INP claim.

CI: docs/types/tests/lint/build/E2E plus advisory mobile budgets and report artifacts configured. YAML and embedded shell syntax validated; GitHub execution not run.

Handoff: local production preview remains on http://127.0.0.1:3101. See verification.md for user test journeys. Root HEAD remains 426c888, all changes uncommitted on the local branch. No commit/push/deploy/merge performed. For the next feature/bug, create a new task checkpoint and read only the routed contract; this completed task is historical evidence, not a command to rebuild again.

Limits: no real Gemini/Supadata/TTS credentials, physical microphone/mobile Safari, field INP/CrUX, production PWA or Antigravity execution tested. No exact token savings claim. Local port is a separate browser origin from production and other ports.
