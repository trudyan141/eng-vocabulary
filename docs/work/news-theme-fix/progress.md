# Checkpoint · news-theme-fix
2026-10-15: implemented and locally verified on codex/local-app-rebuild, HEAD 426c8883d4ba268edd0e3ffea558a90195f3f074. Existing dirty work preserved. See task_plan.md, findings.md, evidence.json.

Decision: shared Cheerio parser, semantic theme surfaces, 44px audio targets, wrapped word controls, 24px diagnostic CTA spacing, separated source/remove controls, accessible add-source dialog. Generic no-referrer image requests fix real Chrome ORB failures for both thumbnails and article hero images. Public fetch cache and two metadata workers reduce rate limiting. No site-specific branch/new dependency.

Verified: npm run check; final production build/TypeScript; final scoped lint; 8 parser tests; 6 production E2E tests across 5 widths × 4 themes; real DTiNews add-source and rendered-image browser screenshot, plus Guardian/NPR public API extraction. Input hashes/build/limits recorded in evidence.json. Screenshot QA reviewed mobile Sunshine news, mobile Night words, desktop Sakura assessment and real DTiNews feed.

Failures/limits: initial extraction-only API check missed browser Referer blocking; fixed and rerun live. DTiNews sometimes responds429: available data is preserved. Whole-checkout diff --check reports pre-existing unrelated GeminiSettings.tsx:24 whitespace. Desktop viewport emulation is not physical-device/PWA/audio-provider acceptance.

Next operation: user can review local changes and screenshots; no implementation work outstanding for this scoped request. Owned production test server stopped after checks. No remote action performed.
