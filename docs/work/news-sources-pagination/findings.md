# Findings

AI/TLDR serves usable prerendered HTML: li > a > strong with adjacent summary p. Heading-only recognition discarded these links. The fix treats a direct strong/b title inside a list item as a headline, and stops container traversal at that item. Existing same-origin and title-quality rules remain.

The API formerly sliced the extraction at 15 cards, and the UI had no continuation. It now selects 12-card windows before enrichment with nextOffset/hasMore. Enrichment failures consume their candidate position but preserve usable card information. Discovery is bounded to 300 article links per supplied listing page.

The client formerly used Promise.all and issued duplicate loads from source mutation plus effect. It now loads through one source/filter effect, keeps per-source offsets, uses settled results, and ignores obsolete completions after source/filter/reset changes. Existing per-filter localStorage article caches lacked source membership and pagination state; the client now relies on the five-minute public fetch cache and refreshes initial pages on mount.

No credentials, private learner content, database migration, publication or delegation involved. Existing dirty cloud-plan documents were preserved.
