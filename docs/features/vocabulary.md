# Vocabulary

Entry points: `/` dictionary, `/vocabulary`, `/vocabulary/my-words`, `/vocabulary/flashcards`, `/exercise/[wordId]`.

Dictionary API → definition/IPA → optional translation/pronunciation → save word → practice. A slow or failed optional translation must not erase a dictionary result. Ignore stale responses after a newer search. Autocomplete must support keyboard use and cancellation.

Words, review events/current flashcard and writing drafts now use account-scoped IDB5 and cloud sync after login. New Dictionary/Reading saves derive a stable normalized word ID across offline devices; existing/imported IDs and review scheduling remain intact. Lookup/IPA/review/writing evidence contributes to `/skills/progress`; ratings remain self-assessments. Writing records grammar-provider unavailable separately, persists correction assistance across edits/reload, and fences an open editor against newer remote drafts. Conflicts keep both branches in Settings. Keys/audio stay local; [manual setup](../work/learning-cloud-sync/ENV-SETUP.md).

Storage: `services/storage.ts`, backup contract in `docs/data-and-storage.md`. Preserve saved words and flashcard references. Review uses weighted selection; do not silently replace it with due-date scheduling.

Deleting a saved word removes its word and flashcard records in one transaction. An aborted write preserves both records; the collection reports failure and allows retry instead of showing a success toast.

Verify: lookup, quick suggestion, save duplicate, filter/delete, flip/review, exercise, reload. Audio stop/navigation must settle playback without starting an unintended fallback.

All dictionary, My Words and Flashcard word/example speakers synthesize through the shared TTS service using Settings provider/voice/speed. Dictionary MP3 URLs remain source metadata but do not override the selected voice. UK/US IPA stays available; the configured voice determines spoken accent. This also reuses the shared voice/rate cache across these screens. ExampleSentence owns one centered, wrapping speaker/copy row in example-sentence.css. Audit and evidence: [shared Settings speech](../work/shared-settings-speech/progress.md).

V3 collection uses case-insensitive filtering and40 rendered words/page for large libraries. Pagination does not alter stored words or weighted-random flashcard scheduling. Flashcards use semantic palette surfaces and a keyboard-accessible flip button; ratings apply immediately without a forced animation delay.

Dictionary connectivity follow-up: lookup requests the same public DictionaryAPI directly from the browser first; a same-origin proxy starts after800ms if still pending, or immediately on direct network/CORS/invalid-response failure. First usable result wins; losing requests are aborted. Both paths share a6s deadline. A404 remains a not-found response. Saved-word lookup still takes precedence; optional translation never blocks definitions. The proxy protects browsers unable to reach the provider directly, and the direct path avoids depending on Vercel's upstream connection.

My Words exposes “Cập nhật tiếng Việt” inside an expanded saved word when its headword meaning or Vietnamese pronunciation is missing. The action uses configured Gemini translation/pronunciation, persists available missing fields through a read/write transaction, preserves existing notes/IDs/examples/flashcards, and never recreates a deleted word. Partial results keep retry available; failed writes do not report success. The saved headword meaning is displayed separately from pronunciation and definitions.

Saved-word headers keep each accent's IPA directly beneath its UK/US speaker, always visible before expansion. Expanded details do not repeat the IPA row. Responsive wrapping preserves the full transcription rather than hiding it in the collapse.
