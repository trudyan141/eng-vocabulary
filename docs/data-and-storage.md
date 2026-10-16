# Data contracts

Current legacy implementation (not the approved v3 target):

IndexedDB database: `vocabulary-app`, version 1. Stores: `words`, `flashcards`, `audioCache`, `settings`. Preserve this database name and existing records. New schema versions require explicit upgrade paths.

Reading canonical keys: `reading_stories` (history) and `story_<id>` (full story). Legacy backups may use `reading_history` / `reading_story_<id>`; import/export must read both, preserve current progress and avoid duplicate IDs.

Speaking keys are centralized in `components/roleplay/utils.ts`. Dictation uses `dictation_history` and `dictation_sessions_<id>`. IPA and word pronunciation scores have separate score maps.

Saved words may carry optional dictionary `license` and `sourceUrls` attribution. These additive record fields require no IndexedDB version change; older words remain valid.

Dictionary search and Reading Study can additionally save an optional `vietnameseMeaning` headword gloss. This is distinct from pronunciation and definition translations; missing values in existing records remain valid and are not filled by a background storage migration. Dictionary lookup can enrich an existing word missing this gloss through a read/write transaction; it preserves all other fields and never recreates a deleted record.

Backup invariants:
- Export contains learning data and non-secret preferences, never credentials, including Supadata and any future API key/token fields.
- Import merges data, preserves local credentials when the backup omits them, and does not reset better local progress.
- Word deduplication is case insensitive. Remap imported flashcard references when the imported word already exists under another ID.
- Validate required sections and preferences before writing; reject malformed files before changing data. IndexedDB and localStorage do not share a transaction: quota or I/O failures can still leave a partial import, so keep a backup.
- Test export/import with fake credentials and isolated storage, never a real user profile.

Flashcard UI currently uses weighted random review. SM-2 helpers exist separately; this rebuild preserves scheduling behavior pending a separate product decision.

Approved additive Skills schema/migration/backup/commit target: [skills-data.md](features/skills-data.md). Do not read v1 store inventory above as a ban on the approved additive upgrade; preserve all legacy invariants and prove migration before use.

Explicit saved-word “Tải IPA” can enrich missing UK/US IPA and audio URLs from dictionary lookup. It uses a missing-only transaction, preserves existing fields/reviews, and never recreates deleted words. No schema version change or background migration.

Word IPA enrichment now tries dictionary → Gemini when dictionary text is missing. Gemini text-model fallback covers vocabulary phonetics, Vietnamese pronunciation and translation, trying the selected model before discovered/configured candidates. Valid partial IPA survives later provider errors and can be saved; missing fields remain retryable. No credentials or generated phonetics are added to docs/logs.
