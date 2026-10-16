# Findings

- Existing baseline: Next ESLint, TypeScript strict, 182 unit tests; these do not establish runtime, field performance or comprehensive backend correctness.
- Confirmed privacy failure: `src/app/api/youtube/transcript/route.ts` logs the `x-supadata-api-key` value and full provider result; upstream error body and thrown errors can also contain echoed request data. Reproduce only with synthetic key/payload.
- Confirmed privacy failure: `src/components/speaking/IPAPracticeModal.tsx` logs recognized learner speech and its analyzed token. Remove those logs without changing scoring/audio behavior.
- Existing `performance` skill already provides measurement guidance; avoid duplicate installations. Full Superpowers hooks/subagent/worktree workflows conflict with the local project contract and are excluded.

## Confirmed fixes and guards

- Transcript privacy regression reproduced with a synthetic credential and transcript; it failed before the fix and passed afterward on both provider success and error paths. IPA recognized-text debug logs removed.
- Word deletion previously committed the word deletion before attempting the review deletion. A synthetic flashcard transaction abort reproduced a missing word with its review still present. Both stores now participate in one transaction; the hook propagates failure and the page displays a retryable error instead of a success toast. Unit regression failed before/pass after; browser regression failed on the original production build.
- Type-aware lint found 23 errors: 22 unowned Promise call sites and one async timer callback. Most call sites already owned errors internally; these are now explicitly fire-and-forget, not claimed as 22 runtime bug fixes. Reader playback boundaries now stop on rejection. The autocomplete timer handles rejection without logging callback content; tests cover cancellation and a throwing callback.
- Three typed ESLint rules now run inside the existing `npm run lint`/`npm run check`: `no-floating-promises`, `no-misused-promises` (React JSX async handlers allowed), and `await-thenable`. A source-only ESLint tsconfig avoids scanning generated build/report folders for type-aware lint. Ten unnecessary assertion warnings from the exploratory audit remain advisory; this rule was not enabled.
- jscpd 4.0.5 found two exact clone blocks (27 duplicated lines, 0.11%) in the Edge voice catalog. A shared client-safe catalog now serves the existing client export and server voice endpoint. Final scan: zero clones at minimum 12 lines/100 tokens across 257 source files. This does not prove absence of smaller or semantic duplication. Tool ran from npm cache without editing dependencies/lock.
- Edge TTS used a 15-second `Promise.race` timeout that survived early success. It now uses the existing tested `withDeadline` helper, including request-abort propagation and timer cleanup. The third-party speech generator itself exposes no cancellation in this adapter; abort ends the wait, not necessarily its upstream work.

## Browser audit findings outside these fixes

The broad production run was stopped after 95 passed, 10 failed, 2 interrupted, 12 skipped and 177 not run. Failures are retained, not skipped/rewritten: old Speaking suites expect `.sp-audio-menu`, `.sp-inline-upgrade`, a Questions preview, `.sp-lesson` or form controls removed by the current chat UI. Some fixtures also omit the now-required configured provider key. The source/UI contract and those legacy tests need reconciliation; this is not a clean full-suite acceptance.

Artifacts: `.local/engineering-quality-2026-10-16/e2e/` and `e2e-report/`; exact command/results in `e2e.log`. Production was built from the dirty checkout and other local verification processes were observed; no unrelated process was stopped. The initial concurrent Lighthouse run was cancelled and is excluded from performance conclusions.

The final rendered HTML smoke audit covered six empty/fresh routes at 390×844: `/`, `/vocabulary/my-words`, `/reading/practice-reading`, `/speaking/roleplay`, `/settings`, `/skills/assessment`. No duplicate IDs, nested interactive elements, horizontal overflow, hydration/nesting console errors or uncaught page errors were observed. This is a targeted smoke audit, not full WCAG/HTML conformance or all populated states. JSON: `.local/engineering-quality-2026-10-16/html-audit.json`.

## Populated archive regression found during focused verification

The first focused final run passed 67/68 tests. The remaining desktop test found real archive overflow at 320px, not a stale selector. Computed style confirmed `.sp-archive a` (specificity 0,1,1) won over `.sp-history-card-link` (0,1,0), changing card display to `inline-flex`: a 320px viewport produced a 356px document. Narrowed the existing owning rule to `.sp-archive>.sp-toolbar a`; no competing override added. Before-fix CSS hash: `71311eb127f891154f6b2f9246e458be5e9b471da1665fe1973d0b42e34e05d7`.

The archive also rendered a `main` inside the app layout's existing `main`. Changed its own root to a labeled `section`, preserving the embedded variant and existing classes. A dedicated production regression failed before the fix because two main landmarks were present. It covers populated cards at 320/390/430/768/1280 across four themes, reduced motion, empty filter, delete confirmation/cancel and keyboard reopening. Final results are recorded in evidence.json.

This confirms a limit of `check:css`: no duplicate selector/property does not imply absence of specificity conflicts between different matching selectors. Keep computed-style and populated-state browser checks.

## Stable-workspace revalidation after concurrent session completion

The user confirmed the other session was finished. Its final shared-switch and vocabulary model-fallback changes affected16 previously hashed files, plus new helper/fixture files. Confirmed all fixes from this task remained present and preserved its preview3127. Rebuilt from the stable checkout: production build `Jyj14lTIrXMjTFb16MAok`; Node24.14.1/npm11.11.0 `npm run check` passed189unit tests,6workflow tests, docs/CSS/typecheck/typed lint. A separate final typecheck passed after removing only this task's automatically added build includes from tsconfig.

Production browser revalidation passed82tests with4intentional project-conditional skips: app, audio, route sweep, word-update controls, shared-switch/model-fallback, current Speaking audio/history, atomic deletion/retry and archive semantics/layout. Command and artifacts: `.local/engineering-quality-2026-10-16/resumed-e2e.log`, `resumed-e2e/`, `resumed-e2e-report/`. The earlier10legacy Speaking failures remain a separate known contract/test reconciliation issue; these results do not silently supersede those failing suites.

Final duplication scan on263source files found0clones at the same12line/100token threshold. Runtime/config/fixture/skill/public-asset hashes are in `.local/engineering-quality-2026-10-16/resumed-inputs.json`, with compact evidence in evidence.json. No dependency or lockfile changes were introduced by this task.

## Final performance baseline

Production build `Jyj14lTIrXMjTFb16MAok`; fresh mobile Lighthouse3runs per route, simulatedSlow4G/4×CPU. Ran after browser/typecheck completion. Field data unavailable forlocalhost; public analytics remains enabled, so third-party timing is not a fixed mock.

| Route | LCP median (range), s | TBT median, ms | CLS | Own JS transfer, KB |
|---|---:|---:|---:|---:|
| `/` | 3.02 (3.01–3.02) | 41.0 | 0 | 207.8 |
| `/speaking/roleplay` | 3.09 (3.08–3.09) | 42.5 | 0 | 259.7 |
| `/reading/practice-reading` | 3.08 (3.08–3.12) | 53.0 | 0 | 251.7 |

LCP remains above the2.5s starting target; no performance pass or before/after speedup claimed. Same-origin JS transfer excludes external analytics. Lighthouse identified unused analytics JavaScript and mascot-image delivery/compression opportunities in the earlier baseline; these are candidates for a separately measured change, not proof that each causes LCP. Approved image fidelity and analytics behavior were preserved. TBT is a lab diagnostic, not field INP. Full conditions, ranges and artifacts are in evidence.json and `.local/performance/engineering-quality-resumed-2026-10-16/summary.json`.

## Follow-up: resolve the two outstanding items

User explicitly requested both fixes. Confirmed the current Speaking learning contract's16/10override: feedback is end-only, Questions generates one opening in one action, and worksheet navigation is superseded. Reproduced old suite failures on production before edits. Reconciled all four historical suites (coaching-polish, speaking-compact-history, speaking-learning, roleplay-crash) with that contract instead of reviving rejected UI. Preserved observable coverage for corrupted replies/history, end grading and upgrades, objective uniqueness/toast, stream interruption, stale tabs/delete, quota/retry, backup credentials, mic denial/caret/manual edits, audio cancellation, hints per turn, themes and chat scrolling. Reused explicit synthetic provider fixtures; ordinary turns now assert zero grading requests. Red/iteration artifacts are retained under `remaining/`.

LCP diagnosis: Lighthouse's LCP node on Dictionary is an SSR text paragraph, not the Pami image. The unthrottled observed trace LCP was roughly90ms while the simulatedSlow4G/4×CPU result was roughly3s; these are different measurement conditions, not competing claims. Isolated font/mascot/analytics blocking runs are diagnostic and noisy, not acceptance. An experimental inlineCss build did not show improvement and was reverted before final implementation. Actual code changes defer the dictionary result and Reading reader components until rendered, and load the Gemini pronunciation SDK only when optional pronunciation is requested. Existing providers, approved assets and UI behavior are preserved. Matched production measurement is pending; do not claim a speedup yet.

## Settings bootstrap regression discovered in full verification

The first complete follow-up run passed283, skipped23 and failed2 mobile tests outside Speaking: Reading generation saw a missing key after Settings save; Dictation used curated fallback instead of its configured mock. A held initial IndexedDB read deterministically showed that Gemini input/save were enabled before preferences loaded. Gated both with the existing loading state and made credential initialization functional so delayed setters preserve newly typed values. The regression failed before the fix and passed afterward on both browser projects. The20-test Settings/Reading/Practice packet passed on final production build `NwuwDJfxYf49d3HlTf-iS`. No storage schema or credential export change. Full final suite is separate evidence.

Performance root cause: offline Lantern graph traced the approximately3s simulated result to JS/font request queues over localhost HTTP/1.1. An HTTPS HTTP/2 diagnostic of the same app measured1.38s; protocol is now recorded by the performance script. This is a measurement-transport difference, not a code speedup. Matched before/after comparisons use the same protocol and keep the HTTP/1 result visible. Floating Pami displayed104px while choosing the150px medium sprite density set; use the existing small set, retaining104px geometry and suitable density. Mobile atlas transfer drops from roughly413KB to124KB without new assets or CSS overrides.

## Final follow-up acceptance

Final Node24 production build `NwuwDJfxYf49d3HlTf-iS`: `npm run check` passed189unit tests,6workflow tests, docs/CSS/typecheck/typed lint. Full production E2E passed287, failed0, skipped23 in5.9min. Existing project-conditional and opt-in live/soak skips remain; migrated Speaking suites contain no skip/fixme. The historical10Speaking failures are resolved against the approved contract. Input manifest remaining/final-inputs.json has534hashed source/config/fixture/asset files; no drift after full verification. Final screenshots reviewed at `.local/screenshots/home-mobile.png` and `.local/ui-ux-refresh/card-drag/drop-mobile.png`.

Matched3cold mobile Lighthouse runs, simulatedSlow4G/4×CPU, same secure localHTTP2 transport, baseline `Jyj14lTIrXMjTFb16MAok` vs final `NwuwDJfxYf49d3HlTf-iS`:

| Route | Before LCP median (range),s | After LCP median (range),s | Own JS before→after,KB | Total transfer before→after,KB |
|---|---:|---:|---:|---:|
| Dictionary | 2.267 (2.262–2.274) | 2.122 (2.108–2.123) | 189.7→182.0 | 1088.7→668.9 |
| Speaking | 2.259 (2.258–2.261) | 2.258 (2.257–2.258) | 237.1→237.3 | 617.6→618.0 |
| Reading | 2.256 (2.256–2.256) | 2.107 (2.105–2.107) | 229.0→208.8 | 1010.1→700.3 |

CLS0 all; final TBT medians61.5/49/61.5ms. Dictionary/Reading improve~0.15s on matchedH2; Speaking unchanged. Total transfer reduces~420KB/~310KB respectively. Full report records protocol h2 for all18 samples; JSON in `.local/performance/engineering-quality-h2-{before,after}/summary.json`. The earlier single1.38s H2 diagnostic is not representative acceptance and not used as a headline. Old HTTP1 and matchedH2 are distinct measurement conditions; no3s→2.1s code-only speedup claim. FinalHTTP1 three-run medians: Dictionary3.021s (2.941–3.022), Speaking3.097s (3.096–3.102), Reading2.869s (2.866–2.875), CLS0. Thus the original~3s remains reproducible for Dictionary/Speaking on the localHTTP1 transport; Reading improves~0.22s there. H2 lab target passes; no universal/deployed performance acceptance.
