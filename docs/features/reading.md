# Reading

Entry points: `/reading`, `/reading/today-news`, `/reading/practice-reading`; `/news` remains compatible.

News API extracts user-selected public sources using shared Cheerio parsing: semantic story cards, lazy/responsive images, JSON-LD and Open Graph/Twitter metadata. Media and summaries are scoped to the smallest unambiguous subtree for the exact article URL, including multi-story list/column wrappers; linked images from a different article are rejected. Missing or broken thumbnails use the shared local kitten-reading illustration. It deduplicates article links, excludes navigation, and enriches missing fields with two bounded workers, per-request/source deadlines and a five-minute public fetch cache. Article failures retain available card data; blocked/JavaScript-only sources can still omit images or summaries. Generated stories/conversations send the shared model selected in Settings; the server requires it and never hunts alternative models. Unconfigured automatic image generation has been removed: new stories use the local Pami illustration, and historical Pollinations URLs render that local illustration without mutating saved story records. `ArticleReader` provides paragraph audio, translation, vocabulary lookup and cloze exercise.

Storage contract: `docs/data-and-storage.md`. Preserve progress, read status and stories across backup/import. A paragraph has one translation request in flight; stale results must not replace the current paragraph. Stop audio on navigation and before a new reading session.

Verify: news add/remove source, article open/back, story history, translation while changing paragraphs, save word, exercise input, audio stop/pause/resume, slow network and failure states.
