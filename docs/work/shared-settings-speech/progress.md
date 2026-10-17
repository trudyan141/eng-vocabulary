# Shared Settings speech · current checkpoint

Complete locally17/10/2026: word and example speakers in Dictionary/My Words/Flashcards use Settings rather than dictionary MP3; Reading story/dialogue/word popup use Settings rather than fixed Edge gender voices or dictionary MP3. Skills initializes rate from Settings. Shadowing saved text-reference replay now uses current Settings; original metadata/recordings/video and explicit lesson rate controls remain. Existing Speaking/IPA/Dictation current-sample callers already consume Settings. [Findings](findings.md), [evidence](evidence.json).

UI cause reproduced: old items-start created10.625px center mismatch. ExampleSentence now has one layered CSS owner, centers speaker/copy and wraps long text. Production geometry covers320/390/430/768/1280,4themes,zoom200%,focus/reduced motion/loading/error/retry; screenshots viewed.

Repo main HEAD8df44e42bc0b44116e736db036a87fedd7c69b4a unchanged. Preserved all dirty Edge step1/default/Speaking/research work. No commit/push/deploy/delegation/data migration or learner-data access. No unresolved failures. Two intended red regressions reproduced prior behavior; final checks pass.

Verification: full check331 passed/2skipped, docs/workflow/CSS/typecheck/full lint pass; production build T-rKtlthi3X_6d7y6vcI_. Browser final vocabulary/UI6, Reading+Skills6 (then extended Reading-popup4), saved Shadowing reference2 passed across desktop/mobile. Real Edge vocabulary2 passed: one fixed synthetic word,1request Edge/0external MP3 each,observed playing1394ms desktop/1855ms mobile emulation. Not a matched latency benchmark or physical-device acceptance. Final scoped lint/typecheck, docs and Git/hash audit in evidence. Logs/trace/images .local/shared-settings-speech/ ignored. No source changes after production build; subsequent test/doc changes verified separately.

Review preview http://127.0.0.1:3192/ (owned session15695) running final build; other previews untouched. Next: user reloads and listens on real device/network; no required local implementation remains. Browser/network latency and human naturalness acceptance remain limits.
