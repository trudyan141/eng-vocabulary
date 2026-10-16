# UI/UX refresh · current checkpoint · 16/10/2026

Local only, branch feat/speaking-learning-upgrade / HEAD6900499 unchanged. Preserve dirty/concurrent work. No delegation/push/deploy/reset.

Latest delivered: shared ui/Switch for Appearance, Speaking settings, Reading auto-translate and in-session auto-send; pill48×28/thumb22/hit44. Duplicate-switch AST guard and shared-control CSS guard. Dictionary heading displays adjacent IPA. Missing dictionary IPA falls through Gemini selected/default then discovered/configured text models uniquely; empty/error/invalid output advances, cancellation stops. Vocabulary pronunciation and translation share helper; preference stays unchanged. Missing-field transactional persistence preserves existing edits/deletions; late IPA survives Save races. Earlier compact Speaking/single scroller/Questions suggestions remain in place.

Rules: AGENTS.md, docs/design/css-ownership.md, docs/features/settings.md, docs/data-and-storage.md. Scope does not change lesson generation/streaming policy. No credentials/private learner data in docs/logs.

Current build ZSDohkR3Q5Xbn5q5uWsw1 at http://127.0.0.1:3127/, exact owned session82269, NEXT_DIST_DIR=.local/ui-ux-refresh/switch-release. Pre-existing3001 untouched; temporary3128 stopped at handoff. One-off transfer UI remains removed.

Verification: npm check exit0 (189unit+6workflow/docs/CSS/typecheck/lint), build exit0, final production browser38passed/4intentional duplicate/live skips (26route sweep plus mobile/desktop/all-theme switch geometry,keyboard,VI alignment,IPA persistence/fallback/late-save,compact UI). Mobile and dark screenshots inspected. Evidence/hashes: shared-switch-fallback-evidence.json; logs .local/ui-ux-refresh/switch-release-*.log. Earlier incomplete fixtures/single-model expectation failures superseded; see findings. No physical/live-provider/private-profile acceptance.

Next: user reloads3127 and retries Tải IPA. All authorized local scope completed; no push/deploy.
