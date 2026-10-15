# Mobile performance — local 5.2.0

Measured 2026-10-15. Baseline: commit `426c888`; final: local uncommitted branch `codex/local-app-rebuild`, production build ID `YMMncNLle0gugPAtcKDxZ`. No push or deployment.

## Conditions

Next production build/start, Node v23.11.0, Lighthouse 13.5.0, Chrome 155 on macOS. Mobile emulation 412×823; simulated throttling, CPU ×4, RTT 150ms, throughput 1638.4kbps. Three fresh Lighthouse navigations per route; report medians with min–max ranges. Empty browser learning data and default appearance, no Gemini/Supadata calls, no fixture-generated content in these navigation measurements. Existing Google Analytics is included in transfer weight.

Baseline ran at 127.0.0.1:3100; final at 127.0.0.1:3101. Same machine/browser/tool/throttle settings; separate browser origins. Local SW registration is disabled in the final build, and asset/cache policy changed, so treat this as a whole-build comparison rather than an isolated code experiment. Network/provider variance and browser scheduling still apply; one baseline Home outlier reached 7.79s.

## Navigation results

LCP is seconds; transfer is decimal KB (1 KB = 1,000 bytes), including all audited resources. Scores are Lighthouse medians, not percentages of user satisfaction.

| Route | LCP before, median (range) | LCP after, median (range) | Transfer before → after | Reduction | Performance before → after | Accessibility before → after |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 2.95 (2.95–7.79) | 2.79 (2.26–2.79) | 1275 → 477 | 62.60% | 95 → 96 | 90 → 100 |
| `/reading/practice-reading` | 3.02 (3.02–6.69) | 2.94 (2.93–2.95) | 1325 → 529 | 60.03% | 94 → 95 | 90 → 100 |
| `/speaking/roleplay` | 2.94 (2.94–2.94) | 2.94 (2.93–2.94) | 1314 → 480 | 63.46% | 95 → 94 | 86 → 100 |
| `/listening/daily-dictation` | 2.94 (2.92–2.94) | 2.86 (2.86–2.87) | 1310 → 522 | 60.14% | 95 → 95 | 88 → 100 |
| `/settings` | 2.94 (2.92–7.44) | 2.94 (2.41–2.94) | 1289 → 491 | 61.89% | 95 → 95 | 89 → 100 |

| Route | TBT before → after (ms) | Final TBT range (ms) | Final CLS | First-party JS transfer (KB, first run) |
|---|---:|---:|---:|---:|
| `/` | 59 → 79 | 64–94 | 0 | 194 |
| `/reading/practice-reading` | 47 → 65 | 56–85 | 0 | 234 |
| `/speaking/roleplay` | 44 → 77 | 74–84 | 0 | 197 |
| `/listening/daily-dictation` | 46 → 65 | 61–71 | 0 | 227 |
| `/settings` | 51 → 62 | 54–62 | 0 | 207 |

## Interpretation and budgets

The clearest gain is bandwidth: smaller icons/branding and disabling eager Home/hub/navigation prefetch remove roughly 0.79–0.83 MB from the audited entry routes. Selected destinations still use client navigation. Removing unused Three/Readability/jsdom packages also reduces installed dependency surface; they were not proven to be initial-route runtime bottlenecks.

LCP medians improved modestly; Speaking and Settings are effectively unchanged within run variance. TBT medians increased by about 11–33ms, while remaining under 100ms in these runs. Do not claim a CPU responsiveness or INP improvement from these navigation results. CLS remained zero. Automated accessibility reached 100 on these empty entry states; this does not certify all content or assistive technologies.

Working route budgets: first-party JS transfer ≤300KB, total entry transfer ≤600KB, CLS ≤0.1, and lab TBT ≤200ms. All five audited routes satisfy these budgets. Google Analytics adds about 180KB; it remains visible as a third-party cost. Video/AI session content and long user collections need separate budgets and traces. These are lab guardrails for future changes, not field SLO confirmation.

The field targets remain mobile p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. These lab LCP medians are still above 2.5s. No CrUX/field INP data or real-device measurements are available. Real provider latency, physical microphone/audio behavior, warm long sessions, iOS Safari and HTTPS PWA installation/update remain human integration checks. Web-vitals reporting is wired to existing analytics in non-local production, but has not been deployed or verified in its dashboard.

## Evidence and repeatability

- Raw baseline: ignored `.local/performance/baseline/`; final: `.local/performance/release-local/`, including individual Lighthouse JSON and `summary.json`.
- `final/` contains the first design pass; `verified/` is an interrupted diagnostic run before prefetch changes. Neither is the final headline evidence.
- Re-run: build/start production, then `npm run perf -- --url http://127.0.0.1:3101 --label <new-label> --runs 3`. Keep other CPU-heavy checks idle; never compare dev-server timings.
- Regression and browser evidence: [verification](../work/local-rebuild/verification.md). Successful interaction traces and local Event Timing/long-task samples are recorded by the final Playwright trace run in ignored `test-results/`; events collect duration/type only, never field values. These fixture lab samples are not a field INP measurement.
- CI config runs docs/types/tests/lint/build/E2E, uploads failure artifacts, and collects one mobile Lighthouse run per route with advisory JS/transfer/TBT/CLS budgets and report uploads. CI has not run on GitHub. Single CI runs are guardrails, not equivalent to the three-run local comparison. `node scripts/check-performance.mjs <report-dir>` checks the same budgets locally.

## Fixture interaction traces

The final successful Playwright run captured all 16 journeys with `--trace on`. Current-document Event Timing samples (16ms threshold, unthrottled Chrome on this computer) peaked at 64ms for Reading exercise controls, 56ms desktop/48ms mobile emulation for Dictation typing/checking, and 16ms for the mocked Speaking starts. No ≥50ms long task was observed in these retained current-document samples. Zero samples on a page means no event passed the observer threshold or the document changed; it is not a measured zero latency. These are diagnostic fixture results, not before/after interaction improvement, real-device performance or field INP. Summary: ignored `.local/interaction-summary.json`; trace archives: `test-results/*/trace.zip`.
