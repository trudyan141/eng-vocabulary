# Study dictionary recovery · 2026-10-16

User still sees slow Study/Word not found for adventure after progressive-rendering fix. Branch fix/roleplay-client-crash HEAD c8877fd; preserve all existing dirty work.

Reproduced actual endpoint: curl adventure returns HTTP404 text/html (0.18s), not Dictionary API JSON. Same-origin route previously calls the same broken upstream, not an independent source. Wiktionary definition/adventure returned HTTP200 English definitions (0.89s). Prior latency fixture did not cover real upstream failure. Do not claim the prior mock timing solves availability.

Scope/acceptance: independent bounded server Wiktionary fallback (plain English text, source attribution, no invented IPA/audio), actionable popup errors + retry + disabled empty Save. Test real adventure through local API and actual browser, plus synthetic outage/404/cancellation/source parsing. No model/key/storage changes. Reuse project-maintenance/performance/vercel skills; UI error changes use ui-ux-pro-max (alert, adjacent retry, existing semantic theme).

Next: test primary HTML404/slow failure → fallback, local production/browser live adventure and mocked retry; update evidence and stop owned servers.

Completed: server independently hedges Wiktionary after300ms/immediate primary failure with shared4.5s deadline/cancellation; first valid entry wins. Parser strips markup and preserves English definitions/examples, source/license, no guessed IPA. Popup exposes actual errors + role=alert + keyboard-operable retry, disables empty Save. Optional source/license record fields added in SavedWord and both dictionary/reader save/load mappings to retain attribution. No DB version change; old records valid; no reset.

Evidence: npm test125/125pass plus final fallback6/6 (added cancellation); production webpack build pass, typecheck/scoped ESLint/docs/diff pass. Initial typecheck found an optional sourceUrls assertion in the new test; corrected and reran successfully. Production E2E12/12pass: live adventure desktop/mobile and synthetic outage/retry/save/source persistence, previous speed/race fixtures. Final keyboard Enter retry2/2pass after test enhancement. Live browser at actual user origin localhost:3001 also4/4pass. Live local API returned adventure definitionHTTP200 in1.50s; production whole navigation/open/lookup observations1.87s desktop/2.20s mobile (not click-only latency guarantee). Live screenshots visually inspected; input hashes/build/results/limits in evidence.json.

User browser discovered via CUA at localhost:3001; by inspection user had moved home, so no navigation/reload/interactions applied to their tab. Verification used isolated contexts, synthetic article and live public adventure word only. Their dev server picked up new code and was left running. Owned production3126 stopped; removed only automatically added isolated build includes from tsconfig.

Next: implementation complete for reproduced provider outage + misleading empty popup. User can close/reopen Study on localhost:3001. Existing deployed/other production previews still need their normal rebuild/publication workflow; none pushed/deployed. Provider availability and physical-device acceptance remain external, with actionable retry now available.
