# Risk-selected validation and evidence

Read the row for the selected task, not this entire matrix after each edit. Baseline findings F01–F16 and older results are reference, not a pass for new inputs. Run commands from repository root using observed Node 24/npm workflow; see [development](../development.md).

## Scope and token budget

For each change, choose the smallest checks that prove the affected behavior. A small bug starts with its focused regression and relevant callers; it does not automatically require `npm run check`, all unit tests, a build, every browser journey or a performance audit.

Expand only when the changed dependency reaches shared behavior, storage/migration/backup or another high-risk boundary; a failure or unresolved concern suggests wider impact; or the assigned integration/release contract requires it. State the concrete reason before broadening. Required acceptance remains required; a large test count is not a quality target.

After a pass, reuse evidence while affected code/callers/config/fixtures/runtime match. Rerun only impacted checks after a change, not every successful suite. Batch independent checks without duplicate coverage. Save long output under `.local/`; inspect exit status, counts and a short summary first, opening only relevant failure details. Do not dump or repeatedly read full passing logs. Explain limits instead of claiming unrun checks passed.

Docs/rules-only changes use docs/link validation and diff review; no app build, unit or browser suite unless executable behavior also changes. Test execution itself mainly costs machine time; token cost comes from generating tests, tool orchestration and reading output. Optimize all three while preserving meaningful coverage.

## Commands

| Risk / task checks | Required check and observable acceptance |
|---|---|
| DOCS | `npm run check:docs`; `node docs/ai/workflow.mjs check`; `node --test docs/ai/workflow.test.mjs`; `next`; `context TASK_ID`. Check approved pointer, DAG, all current routes, bootstrap bytes and scoped read set. Docs-only changes do not need app build. |
| TOOLCHAIN | `node --version`, `npm --version`, lock/packageManager/CI agreement; `npm run check` when establishing/changing the toolchain baseline. Do not install/regenerate lock merely to gather version. |
| DATA | `npm run typecheck`; affected data tests, including relevant fake-indexeddb upgrade/backup/transaction coverage. Browser isolated v1→new upgrade, corrupt/blocked/quota/failed-save/reload/merge. Existing14tests alone do not cover Skills. DATA-01 / LEARN-03. |
| PROVIDER | Target schema/client/API test files after adding them; safe fake key assertions, error/deadline/retry/abort. Live request is separate evidence, never log real key. LEARN-01/02, ASSESS-01. |
| GENERATION | Target unit/integration + browser double click/two same-origin tabs, lease unavailable/expired, pending reload, late response/cancel/stale spec, canonical reuse. LEARN-02. |
| FLOW | `npm run check`, `npm run build`, production E2E for first full learning journey. Verify records after reload, mock fixture path vs live provider labelled. LEARN-01/03. |
| ASSESSMENT | Selector/scoring/draft/retest tests + browser device-denied/typed/draft/results→day-one. Audio metrics unsupported=null; history append. ASSESS-01. |
| RUNNERS | Every type schema/grade/save tests and production browser journey; blank/wrong/hint/skip/missing/audio/save failure and unknown type. LEARN-04 / REG-01. |
| UI | Production browser 320/390/430/768/1280+, light palettes/dark/system, keyboard/focus/touch/safe area, filled/empty/error/loading/disabled, exact deep links. Screenshot+state per affected family; update route coverage evidence. UI-01 / UI-CHIBI-01 / UI-MASCOT-02 through UI-ROUTES-06. |
| AUDIO | Start/stop/repeat/rate/mute/route leave/hidden tab, denied mic, late synthesis/recognition/network responses, paused timers. Reduced motion OS+manual, Pami off, feedback understandable without sound/motion. AUDIO-01. Prototype audio tests are reference, not acceptance for React hooks. |
| PROGRESS | Deterministic event replay/timezone/DST/accuracy/history/adaptation tests, browser save/reload agreement, no fake fresh stats. PROGRESS-01. |
| PERF | Production route+session traces under matched fixtures/profile/build; cold 3 runs median/range, transfer+JS+fonts, LCP/TBT/CLS and interaction/memory/cleanup evidence. Physical devices/HTTPS-PWA/fieldINP statuses separate. PERF-01. |
| RELEASE | `npm run check`, `npm run build`, then `npm run test:e2e` on that build; all required packet and route journeys. AGENT-01 cross-host/new-session proof only if actually executed. No remote action. |

After affected tests pass, do not repeat them unless a relevant input/environment changed or there is unresolved risk. Before integrated acceptance run the full appropriate suite once. A unit fixture checks logic; mocked E2E checks UI integration; neither is live provider/microphone evidence.

## Production browser and perf

Reuse a preview only after confirming source/build matches evidence; stale app ports 3001/3101 and prototype 3116 do not prove current build. If a build tool fails, record reason; `npm run build -- --webpack` is a documented diagnostic fallback used by the audit, with build type labelled. Do not silently switch and compare unlike builds.

Current command syntax (baseline scripts already support route lists):

```sh
npm run build
npm start -- --hostname 127.0.0.1 --port 3102
E2E_BASE_URL=http://127.0.0.1:3102 npm run test:e2e
npm run perf -- --url http://127.0.0.1:3102 --label v3-boundary --runs 3 --routes /,/skills,/skills/assessment,/skills/roadmap,/skills/training,/skills/progress,/reading/practice-reading,/settings
```

Use an available port, track only the process you start, and stop owned temporary processes after checks unless leaving a user preview. Do not kill pre-existing servers. E2E additions are to be written in task implementation; do not assume a future test filename already exists. Dynamic IPA routes use actual catalogue values. Synthetic storage is seeded only in isolated test context, never the user's existing DB.

## Evidence record / reuse

Store compact evidence in task folder, long logs/traces under ignored `.local/approved-rebuild-v3/<task-id>/`. Tracker entry `evidence` links to the compact record; `done` requires nonempty evidence and passed prerequisites. Record:

```json
{"id":"W2-FLOW-browser-01","taskId":"W2-FLOW","kind":"mocked-browser","checks":["FLOW"],"command":"actual command","result":"pass|fail|partial|unavailable","inputs":{"head":"actual HEAD","files":{"affected/path":"sha256"},"lock":"sha256","runtime":"actual Node/npm/browser","build":"actual build ID/mode","fixture":"versioned synthetic name","viewport":"390x844","provider":"mock|curated|live"},"acceptance":["LEARN-01","LEARN-03"],"artifacts":["relative file paths"],"limits":["not physical mobile"]}
```

No secrets or learner transcript bodies. Affected files must include callers, dependencies/config/schema/fixtures influencing the check; HEAD alone is insufficient in this dirty checkout. Reuse only if this set/hash and relevant environment/fixture still match; otherwise rerun only impacted evidence. Missing long logs are not a passing check. Old audit snapshots can support reproduction, not final acceptance.

## Resume / handoff proof

From only AGENTS→START→checkpoint→`context`, a fresh/compacted session should identify approval, selected task, dependencies, affected code, valid evidence, unresolved failure and next operation without rereading full audit. Record actual client/date/result. This docs turn can dry-run routing from disk; do not claim Antigravity or an independent Codex session ran. Cross-host availability does not prevent local implementation; keep its proof unverified until exercised.
