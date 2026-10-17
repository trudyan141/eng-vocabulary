# Architecture

- `src/app`: App Router layouts/pages and server API routes (21 handlers after the cloud implementation,17/10/2026). Shared shell is in root layout; practice/history route wrappers delegate to feature workspaces.
- `src/components`: interactive UI, organized by learning feature; `ui/` contains shared primitives.
- `src/hooks`: React adapters for settings, words, review and audio.
- `src/services`: storage, external dictionary/translation, audio orchestration, backup.
- `src/types`: feature contracts. `src/data`: static IPA/vocabulary/news source data.
- `public/sw.js`: conservative PWA behavior. Server API calls and credentials must not enter shared caches.

Browser data is canonical in account-scoped IDB v5 (`vocabulary-app`) through the shared repository facade. Legacy v1–v3 stores/localStorage remain recoverable; active legacy readers use a scoped IDB-backed projection. Settings credentials and audio/generation runtime remain local. Reading/Speaking/Dictation feature schemas/runners remain authoritative; source/material plus progress is synced as versioned sanitized entities through authenticated Next APIs and fenced Supabase SQL RPCs. Google OAuth/SSR proxy and explicit guest adoption/conflict/account controls are implemented locally; external env/project/schema setup is described in [ENV-SETUP](work/learning-cloud-sync/ENV-SETUP.md). No build/mock result implies live-provider/device acceptance.

Keep server parsers and provider secrets out of client bundles. Move only interactive state into client components. Preserve existing routes; `/news` is a compatibility entry for `/reading/today-news`.
