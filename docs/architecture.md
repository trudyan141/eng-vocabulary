# Architecture

- `src/app`: App Router layouts/pages and eight server API routes. Shared shell is in root layout.
- `src/components`: interactive UI, organized by learning feature; `ui/` contains shared primitives.
- `src/hooks`: React adapters for settings, words, review and audio.
- `src/services`: storage, external dictionary/translation, audio orchestration, backup.
- `src/types`: feature contracts. `src/data`: static IPA/vocabulary/news source data.
- `public/sw.js`: conservative PWA behavior. Server API calls and credentials must not enter shared caches.

Browser data stays local: IndexedDB for vocabulary/settings/audio cache; localStorage for reading, speaking and dictation histories. External AI/TTS integrations remain optional and use the existing user configuration.

Keep server parsers and provider secrets out of client bundles. Move only interactive state into client components. Preserve existing routes; `/news` is a compatibility entry for `/reading/today-news`.
