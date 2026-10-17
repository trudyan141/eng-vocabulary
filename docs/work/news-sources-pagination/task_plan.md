# News source picker / pagination

Scope: local News source selection and extraction; existing learner storage and URLs stay compatible.

Acceptance:
- One compact picker opens shared scrollable popup; full names/URLs, per-source delete, all-source selection and reset inside.
- Add-source uses shared popup. Keyboard, Escape, focus return and narrow layouts stay usable.
- API pages 12 candidate cards per source; client appends deduplicated cards, tracks each source independently, preserves successful sources on partial failure, retries failed offsets, ignores stale completions and hides Load more at exhaustion.
- Recognize semantic list titles in strong/b without borrowing adjacent summaries or promoting related tool links.
- Verify synthetic unit/API/browser cases, production responsive/themes, and public live AI/TLDR listing + article detail.

Bound: pagination reads up to 300 discoverable links on the supplied source page, not an unbounded archive crawler. Public source HTML uses existing five-minute server fetch cache; obsolete browser news_cache_v4 entries are ignored, without deleting learner data.
