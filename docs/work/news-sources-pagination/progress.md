# News sources and pagination

Status: source selection background and article profile-image follow-up corrected and verified locally,17/10/2026. Branch codex/update-cloud-sync-plan; HEAD4ce538d1f34dda6824469d647416ba9f57f3410f. Existing dirty cloud-plan work preserved.

Current UI: each source is a bordered list item, title/URL on separate lines, shared red trash IconAction on right; red Remove all button below a divider. Toolbar has12px gaps and wraps. CSS now lives in route-imported layered news-sources.css with no duplicate global owners.

Cause reproduced on existing dev port3001: source toolbar/rows computed display:block and gap:normal because new global layout rules were absent from served CSS. Dedicated route import fixed that same running server without restarting it. Prior production-only evidence did not catch the existing dev surface mismatch.

Current evidence: [layout-evidence.json](layout-evidence.json): CSS/docs guards, scoped lint, button-intent regression and production build passed. Existing dev320px x four themes passed. Production9passed/5duplicate-matrix skips; all five widths/four themes plus equivalent200% viewport, actual gaps/item geometry/trash icon/red reset, focus/scroll and add/delete/reset/load-more flows. Screenshots inspected. Owned temporary server stopped; generated tsconfig includes removed.

Earlier functionality evidence: [evidence.json](evidence.json),14focused tests and public AI/TLDR12→24/no overlap/article detail success. API/extraction unchanged in this UI follow-up. Its old UI hashes are historical, superseded by layout-evidence.json.

Limits:300discoverable links per source page, no archive crawling; no physical device/PWA proof,200%uses equivalent CSS viewport. No publication/delegation.

Latest follow-up: selected source uses ghost intent, removing the nested secondary selected-background while keeping row selection. Article extraction now recognizes .blog-content and rejects profile URL/author/byline/reaction images. Shared profile-URL cleanup applies to API heroes, listing thumbnails and restored article caches without modifying the saved record; editorial portraits remain valid.

Latest evidence: [avatar-evidence.json](avatar-evidence.json).16focused tests, CSS/docs/scoped lint and production build passed.11production browser cases passed/5duplicate-matrix skips, including transparent selected button and restored reader profile filtering on mobile/desktop. Live public Hugging Face article returned7editorial images and0profile URLs. Reader screenshots inspected. Owned temporary server stopped; generated tsconfig includes removed. Older evidence files are historical for changed inputs.

Latest hover follow-up: whole source row now uses accent border/wash on hover (hover-capable pointers), keyboard focus-within and active press. Inner ghost button remains transparent. CSS guard13files1237rules and git diff --check passed; current dev3001 computed browser check: normal rgb(255,255,255), hover/focus rgb(239,231,255), inner rgba(0,0,0,0). Screenshot .local/news-sources-pagination/source-hover-focus.png. Production hover-specific verification not run; prior production evidence predates these three state rules.

Next: user review. No known remaining task failure. Existing dev3001 remains running; refresh to use updated code. Profile filtering relies on markup/URL signals rather than face detection; physical mobile/PWA unverified.
