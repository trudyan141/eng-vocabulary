# Roleplay client crash

Branch: fix/roleplay-client-crash. Start HEAD c8877fde01f7bfe32e03445a18bacb55d34b3d4f; clean checkout.

User reports production client exception after saying “hello”. Screenshot has no stack; exact live cause is unverified. Code evidence: AssessmentCard dereferences provider arrays without runtime checks; API only requests an object schema. Hypothesis: sparse assessment causes render TypeError. Also roleplay prompt uses estimatedLevel/estimatedIelts instead of typed estimatedCEFR/estimatedIELTS.

Scope: reproduce sparse assessment render; guard provider-derived display lists and validate unusable AI replies before committing state. Preserve history/storage and selected model. Add synthetic regression coverage, check/build and production browser verification. No push/deploy.

Next: reproduce TypeError, implement, record results and affected hashes.

## Completed local fix

Reproduced sparse provider assessment with a render regression: `TypeError: Cannot read properties of undefined (reading 'length')` at AssessmentCard. Lists in assessment/hints now tolerate missing/null legacy/provider values. Shared runtime validator checks response content before state is committed for all six roleplay API actions; malformed replies use existing inline error handling. Corrected roleplay prompt field names to estimatedCEFR/estimatedIELTS.

Verification: Node 24.14.1; `npm run check` passed (104 tests, docs, typecheck, lint), isolated Turbopack production build passed. Production Playwright regression passed mobile 390x844 and desktop 1280x900: hello/sparse assessment, null hints, reload + expansion, malformed subsequent response, zero pageerrors. Evidence and affected hashes: [evidence.json](evidence.json); logs/screenshots in ignored `.local/roleplay-client-crash/`. Owned port 3118 server stopped; isolated build retained and locally ignored. Build-generated tsconfig additions were removed; no config/lock/storage changes.

Limits: screenshot alone cannot confirm the exact production stack. Tests use synthetic responses and typed hello; physical mic/live Gemini/production remain unverified. Direct web fetch of production URL was unavailable. No push/deploy.

Next operation: user can review local changes. Deployment requires a separate explicit request under repository instructions. If production still fails after release, capture its console stack without credentials or learner content; preserve existing history.

## Follow-up: localhost3001 request diagnosis (2026-10-16)

User supplied curl for GET http://localhost:3001/speaking/roleplay with iPhone User-Agent and training-page Referer, then reported DevTools “fail to load response data”. This is a page request, not the POST /api/roleplay generation request. Checked current3001 read-only: GET200 text/html for default and supplied iPhone User-Agent. Fresh isolated Playwright Chrome context using supplied iPhone User-Agent +390x844 loaded the labelled scenario input and emitted zero pageerrors. Artifact: ignored .local/roleplay-client-crash/local-3001-open.png. No real browser settings/learner data/keys read. A separate synthetic POST without any key correctly returned400 missing-key error; this does not establish whether the user's own key is configured. Existing3001 process left untouched. No application changes in this follow-up.

Unresolved: actual POST /api/roleplay status, whether a POST is sent at all, and visible app/console error when generation fails. DevTools response-data message alone is not an API failure response. Next: reproduce with Network Preserve log enabled, filter Fetch/XHR and /api/roleplay, obtain Status or Console exception (redact keys). Do not use real provider/credentials or reset browser storage merely to infer this missing evidence. Existing roleplay/reading fixes remain local and preserved.

## Follow-up resolved: live malformed roleplay response (2026-10-16)

User supplied actual POST generateScenario request. Do not copy its credentials/cookies into tools or artifacts. Accessed exact existing Chrome roleplay tab via CUA and observed the existing client invalid-format message, establishing that malformed generated data (not page navigation alone) was the active failure. API requested only {type:object}; supplied six action-specific response schemas and reused runtime validation before server success. Invalid shape now returns422; client diagnostic may name only fixed schema fields. Selected model, system instruction and same-model retry behavior preserved. Google structured-output docs consulted for schema/nullable/required support: https://ai.google.dev/gemini-api/docs/structured-output.

Live verification through existing UI/settings: selected public restaurant quick prompt and Start speaking practice; successfully generated a restaurant scenario with opening AI line, suggestions and3objectives. This is actual live-provider generation evidence for generateScenario only. Stopped automatically started microphone, cleared transient input, saved screenshot with blank input; no credentials/provider payload dumps stored. Existing user tab/server left open and running; no settings or prior history reset.

Added six server-boundary regressions (one/action) for structured schema forwarding, selected model/system instruction, malformed shape422 and valid output200. Updated model-enforcement fixture to return a complete roleplay-specific response. First test attempt failed because adding nested scenario to the shared pronunciation fixture exposed its existing flat-JSON regex assumption; separated roleplay fixture from unchanged pronunciation fixture, with final full suite passing. No pronunciation implementation changes.

Final checks: npm run check passed115tests + docs/typecheck/lint; Turbopack production build passed; six mobile/desktop Reading+Roleplay browser regressions passed14.5s; final docs check and diff check passed. Current hashes/artifacts and limitations: [schema-evidence.json](schema-evidence.json), superseding earlier roleplay source/build evidence. Owned isolated port3118 process stopped; build retained, auto-added tsconfig includes removed. Reading fix preserved and revalidated on new build. No deploy/push. Next: ready for user local verification; remaining live continuation/opinion/customQA and device acceptance explicitly not claimed.
