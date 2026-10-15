# Vocabulary

Entry points: `/` dictionary, `/vocabulary`, `/vocabulary/my-words`, `/vocabulary/flashcards`, `/exercise/[wordId]`.

Dictionary API → definition/IPA → optional translation/pronunciation → save word → practice. A slow or failed optional translation must not erase a dictionary result. Ignore stale responses after a newer search. Autocomplete must support keyboard use and cancellation.

Storage: `services/storage.ts`, backup contract in `docs/data-and-storage.md`. Preserve saved words and flashcard references. Review uses weighted selection; do not silently replace it with due-date scheduling.

Verify: lookup, quick suggestion, save duplicate, filter/delete, flip/review, exercise, reload. Audio stop/navigation must settle playback without starting an unintended fallback.

V3 collection uses case-insensitive filtering and40 rendered words/page for large libraries. Pagination does not alter stored words or weighted-random flashcard scheduling. Flashcards use semantic palette surfaces and a keyboard-accessible flip button; ratings apply immediately without a forced animation delay.
