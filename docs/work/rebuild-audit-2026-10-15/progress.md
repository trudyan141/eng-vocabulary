> Superseded entry ·15/10/2026: user approved rebuild v3. Start at [docs/ai/START.md](../../ai/START.md); live status is [approved-rebuild-v3/tasks.json](../approved-rebuild-v3/tasks.json). Earlier completion/review text below is historical, not current app acceptance.

# Audit checkpoint

Latest visual steering: user accepted layout and requested a bright chibi style for children/students. Supersedes the Language Studio proposal. Continue from [chibi visual task](../chibi-theme-revision-2026-10-15/progress.md); main plan-vi.md and design-review.html now track v2. This audit evidence remains the original application baseline.

State: audit/research/design proposal complete; application implementation has not started in this task.

Scope: user corrected workspace to eng-vocabulary. Review full docs/AI-agent workflow, broken assessment→roadmap→practice, all UI route families and measured mobile performance; deliver a new plan for human review. Local only; preserve extensive pre-existing changes on codex/local-app-rebuild. No commit/push/deploy/merge.

Deliverables: plan-vi.md (main proposal), findings.md (F01–F16), source-map.md (26 pages/12 APIs), skills-and-references.md (GitHub API counts + revisions, Inspo calls), performance.md (21 production measurements), design-review.html (11 illustrative screen families, A/B/C skins). Evidence paths are in evidence/. Prototype has illustrative data and no real AI/audio/persistence integration.

Evidence: inventory 145 source/script/test files, 24,321 lines; all original file hashes still unchanged at handoff. Browser reproduced hydration mismatch, unsupported type blank content and dark-selected-but-light CSS. Fixture API proved empty shadow=80 / empty forbidden=90, fallback roadmap declares 8 but contains 4 weeks. No actual learner transcripts or keys recorded.

Checks: npm run check passed types/docs/lint and 14 tests on current application source; final docs-only check passed. Snapshot next build --webpack passed on Node24.19.0, build uqiKQQK_n8XkA6mFKppFF. Seven routes × three Lighthouse cold mobile runs: LCP median3.11–3.74s, Training CLS.079, A11y96; not field INP. Existing desktop navigation E2E failed (expected5 links, actual7), not repaired in planning scope. Pre-existing git diff --check warning remains src/app/globals.css:226 blank EOF. Prototype JS syntax passed; mobile320/390/430 no-overflow samples, More→Settings, three skins, week selection, empty answer, feedback and next-state interactions verified in Chrome; viewport reset.

Runtime: pre-existing localhost3001 left running and untouched. Task-owned production3115 stopped after measurement. Prototype review remains http://127.0.0.1:3116/design-review.html (Python server session97760), serves only this audit directory. Inspo0.1.16 install reported Codex already registered and wrote Claude Desktop config; no app dependencies added. Hosted MCP calls succeeded directly.

Next operation: review plan-vi.md + prototype with user, record the selected visual direction/scope in a new implementation task, then begin W0/W1/W2 in dependency order. Do not resume the historical completed-all-phases checkpoint or begin application edits merely because this audit is complete. Live Gemini/mic, physical devices, PWA/HTTPS and Antigravity discovery remain unverified.

Latest review update: v3 Pami Kitten + interaction/sound completed in static prototype. User requested a new generated chibi mascot, avatar and expression/copy states. See [interaction checkpoint](../chibi-interaction-2026-10-15/progress.md), [v3 specification](motion-sound-mascot-vi.md) and latest verification section. App source still unchanged; main plan updated. Preview ?v=chibi3.
