# Speaking speech filter and history entry · current checkpoint

Implemented locally17/10/2026: shared TTS removes decorative emoji before cache/chunks/provider, so 💬 is not sent to be read as “speech balloon”. Display/saved chat remains unchanged; plain scripts retain spacing/cache identity. PlaybackIcon uses the same sanitized identity. Sidebar history queues the existing entry-read gate after activation; all3modes read once per active entry, including reopening. Current Roleplay AI turn or Opinions/Your questions current question only; completed lessons silent. Operation/mount/readiness/visibility/cancel guards retained.

Repo main / HEAD8df44e42bc0b44116e736db036a87fedd7c69b4a unchanged; all prior dirty work preserved. No push/deploy/commit/delegation/storage migration/CSS change. [Evidence](evidence.json).

Verification: two intended red browser regressions reproduced;16 focused unit/lifecycle/chunk tests passed; production build passed. Browser42 distinct cases passed across desktop/mobile emulation (36 main-run passes +6 corrected fixture reruns), including Edge sanitized payload/cache/icon, all3mode history/manual/automatic, cancellation under held Web Lock, rapid selection and completed history. Initial over-trimming caught by lifecycle test and fixed; fixture mistakes corrected without changing app to satisfy them. Final lint/typecheck/docs/Git results recorded in evidence. Logs .local/speaking-speech-filter-history/ ignored.

Owned preview3192 runs final build, session89844; reload existing tab before testing. Other previews untouched. Next: final handoff; human/device/autoplay and audible quality remain separate, no new latency claim. No required local implementation remains.
