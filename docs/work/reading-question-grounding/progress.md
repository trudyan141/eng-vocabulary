# Reading question grounding fix — local verified

User reported question-generation422 on localhost3001 quiz. Branch feat/reading-dictation-ui HEAD8b87ff86; preserve dirty feature work and all histories/settings. No publication/delegation/reset.

Reproduced source defect with synthetic provider: exact quotation missing/wrong UTF16 offsets rejected422. Original user response uninspected, no private body/key logging. Provider prompt relied on language-model character counting; previous fixture returned perfect offsets and missed this case.

Fixed: new lib/reading/question-evidence derives offsets from exact unique quote in the specified canonical block. Keep exact legacy offsets; reject nonexistent/ambiguous/wrong-block evidence, no fuzzy matching or weakening saved-set schema. Provider schema now quote+block only; CEFR required kinds explicit. No auto retry/model/provider swap. Article/history/session format unchanged.

Verification: red→green API regression;25 targeted tests; production webpack build7ZJGO8Vw714QpVsQfeOj8;14 desktop/mobile E2E on3184 including real API handler with synthetic provider and quiz reload; full npm check222 unit + docs/CSS/typecheck/lint. Evidence/input hashes in evidence.json; logs .local/reading-question-grounding. Generated tsconfig additions removed.

Existing localhost3001 is same-repo Turbopack dev, left running and receives hot reload. Owned preview3178 now serves new production build; temporary3184 stopped;3178 final smoke HTTP200 passed. Next: user reloads original3001 link and retries creating questions on same article. Real-provider semantic quality/this exact user response still unverified; do not claim successful live generation or reset data if it fails.
