# Edge default and Speaking entry audio · current checkpoint

Implemented locally17/10/2026: switching to Edge selects Emma; empty Edge selection resolves consistently to Emma in UI action/client/API/cache. An explicit different Edge voice survives reload. No preference migration or change to default Browser provider.

Speaking fresh opening/replies already read automatically. The reproduced silent-entry case was saved-session restore: now active entry reads once after Settings loads (latest Roleplay AI message, current Opinions/Your questions question). Draft edits do not repeat; completed sessions and history opened within the workspace stay silent. Error/manual replay, Escape/hidden/navigation cancellation remain. No CSS/layout/storage changes.

Repo main / HEAD8df44e42bc0b44116e736db036a87fedd7c69b4a unchanged; all pre-existing Edge step1/research work preserved. No commit/push/deploy/delegation. [Evidence](evidence.json).

Verification: red4/4 reproduced missing Emma default and silent restore. Provider/API/audio/chunk25 passed; production build I5O2QBYcBFuO2t9iswjWl, typecheck and scoped lint passed. Desktop/mobile24 mocked browser cases passed; two opt-in live cases covered all3modes with real Edge MP3, synthetic AI and automatic playing on start/re-entry. A later experiment captured cancellation generation before async restore, but initialization audio-stop events suppressed legitimate entry; reverted exactly to the verified build. Final targeted autoread rerun12/12 passed on the served verified build; docs249/workflow6, scoped lint and final Git/hash audit passed. Logs .local/edge-speaking-default/ ignored.

Owned preview http://127.0.0.1:3192/settings now runs the verified build (session8610); reload the old tab and switch to Edge. Other previews untouched. Physical-device/embedded-browser autoplay and human voice-quality acceptance remain separate; browser autoplay restrictions can still expose the existing manual replay/error recovery. Next: user listens on actual device; authorized local implementation and checks are complete. No further feature scope authorized.
