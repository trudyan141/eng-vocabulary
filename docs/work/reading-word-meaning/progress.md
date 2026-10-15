# Study Vietnamese word gloss · 2026-10-16

User requests meaning of the headword under its title (amazing), separate from Vietnamese-style pronunciation and translated English definitions. Branch fix/roleplay-client-crash HEAD c8877fd; all pre-existing dirty work retained. Static reproduction: Study only translates definitions/examples and renders pronunciation; no word-gloss state/request/UI exists. Live synthetic `POST localhost:3001/api/translate {text:amazing}` returns `tuyệt vời`.

Scope: dedicated labelled word meaning directly below title, translation via validated existing same-origin API, independent of dictionary and AI loading. Loading/error/retry, cancellation and stale-word protection. Optional SavedWord.vietnameseMeaning for save/reopen; no DB version change or updates to existing words. New words translate concurrently, older saved words translate when missing gloss. Test synthetic separation/slow definition, save/reopen, failed/echo response retry, stale completion, live amazing on local origin. Existing maintenance/React/UI skills apply.

Next: execute targeted browser and service regression tests; production build and verification; update evidence/checkpoint.

Implementation: headword gloss in a labelled live region directly below title, independent loading/error/keyboard retry; existing dictionary/pronunciation remain progressive. Word gloss is validated (empty/echo rejected), aborts/ignores stale word responses. Existing saved gloss used immediately; older saved word translates without dictionary fetch or storage rewrite. Optional vietnameseMeaning saved only with user Save; no version migration/reset.

Important verification failure/decision: first live dev Google translation passed (`tuyệt vời`), but subsequent production live requests hit HTTP429 HTML from Google (confirmed using Node fetch). Initial production6/8 and later8/10 had2live failures each. curl alone still returned200, so curl success is not production Node acceptance. Added independent existing MyMemory fallback for API/network failures; direct Node MyMemory returned200 (`kinh ngạc, sửng sốt`), live browser on user's localhost:3001 then2/2pass. Invalid200/source-echo remains an explicit retry state, not a false gloss. Final production rebuild/checks below.

Checks so far: npm test126/126 before final helper fallback addition; new fallback helper unit4/4pass; TypeScript/scoped ESLint pass. Initial docs check failed on unrelated concurrently created `docs/work/speaking-learning-upgrade/START.md` links to not-yet-created files; retry reduced missing list to tasks.json, tasks/SPK-00.md, preparation-snapshot.json. Preserved those other-task files without edits. Global docs status remains separately recorded, not an app runtime failure.

Final production: webpack rebuild pass;10/10desktop/mobile E2Epass with real word-translation providers plus mocked dictionary/definition fixtures. Includes slow gloss vs usable dictionary, invalid echo/keyboard retry, stale word change, Save/reload, old saved words missing gloss, live amazing output. Screenshots visually inspected (live desktop gloss `kinh ngạc, sửng sốt`). Data/API fallbacks and word-gloss source distinctions retained. Final scoped lint/typecheck pass; unit-final.log contains full final unit result. Input hashes/build/checks/limits in evidence.json. Global docs still has unrelated incomplete speaking task links; workflow DAG check itself passes.

Owned production3126 stopped; automatically added task-only tsconfig includes removed. User dev localhost:3001 left running and confirmed updated via live tests. No private learner data/key used, no deployment/push.

Next: no implementation pending for headword meaning. User can close/reopen Study to see the new labelled gloss. Translation providers can fail; inline retry is available and dictionary content remains usable. Saving before gloss arrives preserves currently available details; original saved records are not rewritten in background.

Final full verification after cleanup:130/130unit tests pass; TypeScript and diff whitespace checks pass.
