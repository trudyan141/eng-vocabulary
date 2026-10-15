# Reading Study response · 2026-10-16

Task: reduce Study popup waiting without changing providers/models or learner storage. Branch `fix/roleplay-client-crash`, HEAD `c8877fd`; preserve all pre-existing dirty reading/roleplay/translation changes.

Static hypothesis: ArticleReader.handleWordLookup blocks loadingWord behind optional pronunciation, 3 serial definition translations, example translation batch, and redundant saved check. Dictionary data is ready earlier but hidden by spinner.

Plan/acceptance: measure synthetic delayed-provider baseline; display core dictionary immediately, enrich concurrently, reject stale callbacks on close/reselect/navigation; verify delayed/failing enrichment and saved words in isolated mobile/desktop browser. Keep scope to this lookup. No field/live-provider speed claims.

Next: run baseline on own source dev server, then implement and production-check with same fixtures.

Completed: dictionary/IPA render before optional work; independent pronunciation and max 3 definition + 3 example translations run concurrently and render progressively. Examples retain dictionary order and original text before translation completes. Removed redundant saved lookup. Abort supported dictionary/translation requests on close/reselection/unmount/content replacement; ignore obsolete pronunciation/other completions. Reset per-word auxiliary fields so old translations/saved status cannot leak.

Evidence: comparable dev desktop fixture (100ms dictionary,1200ms each translation), 3 isolated runs: baseline median5412ms(range5038–5414), after270ms(246–300). Mobile after242ms(224–331). Production webpack build pass;8/8 isolated desktop/mobile browser checks pass (progressive display, slow/failed enrichment, reselect, saving/reopen). Production desktop median271ms, mobile228ms, reported separately from dev baseline. Typecheck/scoped ESLint/docs/diff checks pass. Input hashes/build/commands/limits in evidence.json, logs/screenshots under ignored `.local/reading-study-speed`. Mobile screenshot visually inspected. No field/live-provider/device speed claim.

Temporary dev server initially hit existing .next lock; reran with isolated distDir, preserving existing servers. Owned ports3125/3126 stopped after verification; removed only their automatically added tsconfig includes. Existing dirty work preserved.

Next: no implementation pending in this scope. Existing dev previews receive changes on reload; existing production previews need rebuilding. Optional AI provider/browser verification remains separate, with no real credentials used. Save during enrichment records currently available details; optional failure never blocks core dictionary use.
