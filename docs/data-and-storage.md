# Data contracts

IndexedDB database: `vocabulary-app`, version **3**. Version 1 stores `words`, `flashcards`, `audioCache`, `settings`; additive version 2 adds Skills stores and version 3 adds `readingLearning` and `readingGeneration`. Upgrade preserves existing records and repairs missing indexes; old open tabs must release their connection before upgrade can proceed. Never reset the database to resolve a blocked upgrade.

Reading learning records are sidecars keyed by story ID, with canonical NFC/LF content hash and exact UTF-16 block spans. They contain explicit read marks, immutable question/answer/help events, session drafts/bookmarks, activity intervals and saved context/review records. Repository transactions validate references, hash and bounds before commit. Session/job leases use owner/epoch fences; a stale tab cannot commit session work. Deletion first records a tombstone to prevent resurrection of stale responses; saved Words/cards remain intact. Generation jobs/staged responses are transient and excluded from backups.

Backup optional `reading.learning` schema 1 carries validated Reading records; optional non-secret Reading preferences preserve font/line-height/highlighting/last choices. Before any import writes, validate nested spans/graph and immutable conflicts against local content and precompute word-ID remaps. Merge immutable events idempotently, preserve authoritative local drafts/read state, remap saved-word context references, and preserve scheduling. Legacy backups without this section do not erase local learning. IndexedDB/localStorage are separate transactions: partial I/O is reported rather than called success. Full contract: [Reading data](work/reading-learning-upgrade/data-contract.md).

Reading canonical keys: `reading_stories` (history) and `story_<id>` (full story). Legacy backups may use `reading_history` / `reading_story_<id>`; import/export must read both, preserve current progress and avoid duplicate IDs.

Speaking keys are centralized in `components/roleplay/utils.ts`. Dictation uses `dictation_history` and `dictation_sessions_<id>`. IPA and word pronunciation scores have separate score maps.

Dictation schemaVersion1 supports legacy/default YouTube and explicit generated sessions. Generated material has validated sentence IDs/text and requested spec, without fake video timing. Optional `learning` stores per-sentence drafts/bookmark, immutable first checks, assistance/check counts, current correctness and skip state; completion IDs are monotonic. `revision` rejects stale saves; Web Locks serialize new saves/import/deletes where available (revision-only fallback is not cross-process atomic). `dictation_deleted_<id>` tombstones prevent stale writes/old imports restoring deleted lessons. Manual history completion is separate from measured results.

The canonical Dictation session and history index use separate localStorage writes; index failure attempts rollback and reports failure. `dictation_staged_generation` in sessionStorage retains generated material for saving again without another AI request; transient generation job keys, staged responses and active-session/preferences keys are not exported. Backups validate both sources before writes and reject conflicting material/immutable first checks. Merge unions completed IDs/help and preserves local drafts/bookmark. Tombstones remain local. Credentials and flashcard scheduling are unaffected.

Saved words may carry optional dictionary `license` and `sourceUrls` attribution. These additive record fields require no IndexedDB version change; older words remain valid.

Dictionary search and Reading Study can additionally save an optional `vietnameseMeaning` headword gloss. This is distinct from pronunciation and definition translations; missing values in existing records remain valid and are not filled by a background storage migration. Dictionary lookup can enrich an existing word missing this gloss through a read/write transaction; it preserves all other fields and never recreates a deleted record.

Backup invariants:
- Export contains learning data and non-secret preferences, never credentials, including Supadata and any future API key/token fields.
- Import merges data, preserves local credentials when the backup omits them, and does not reset better local progress.
- Word deduplication is case insensitive. Remap imported flashcard references when the imported word already exists under another ID.
- Validate required sections and preferences before writing; reject malformed files before changing data. IndexedDB and localStorage do not share a transaction: quota or I/O failures can still leave a partial import, so keep a backup.
- Test export/import with fake credentials and isolated storage, never a real user profile.

Flashcard UI currently uses weighted random review. SM-2 helpers exist separately; this rebuild preserves scheduling behavior pending a separate product decision.

Approved additive Skills schema/migration/backup/commit target: [skills-data.md](features/skills-data.md). The additive upgrade must preserve all legacy invariants and prove migration before use.

Explicit saved-word “Tải IPA” can enrich missing UK/US IPA and audio URLs from dictionary lookup. It uses a missing-only transaction, preserves existing fields/reviews, and never recreates deleted words. No schema version change or background migration.

Word IPA enrichment now tries dictionary → Gemini when dictionary text is missing. Gemini text-model fallback covers vocabulary phonetics, Vietnamese pronunciation and translation, trying the selected model before discovered/configured candidates. Valid partial IPA survives later provider errors and can be saved; missing fields remain retryable. No credentials or generated phonetics are added to docs/logs.
