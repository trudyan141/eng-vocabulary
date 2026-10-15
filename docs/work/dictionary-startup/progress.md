# Dictionary startup · 2026-10-15

Complete locally on main starting HEAD877710d8fe9739d23f3191cbd569e86760d965fc. User reported handsome lookup slow then timeout on PROD. Preserve Pami visibility evidence and duplicate listening mascot removal.

Reproduction: production /api/dictionary?word=handsome returned504 after6.535s with the screenshot message. Same upstream direct GET returned200 in0.680s; HEAD exposes Access-Control-Allow-Origin: *. Evidence supports a failing Vercel→provider path; the exact network/blocking cause remains unknown.

Implemented browser-direct DictionaryAPI lookup with same-origin proxy hedge after800ms or immediately on direct network/CORS/invalid-response failure. First usable result wins; errors cannot erase another path's success. Shared6s deadline, loser abort and timer cleanup.404 stays not-found. Saved-word priority and nonblocking translation preserved; no storage migration/new provider/AI dependency.

Validation: npm run check passed (102 tests + docs/typecheck/lint), isolated webpack production build passed.12 relevant browser cases passed across mobile/desktop, plus corrected sidebar fixture passed separately (13 distinct passing cases; mobile sidebar case skipped). Browser checks cover direct/proxy permutations, translation stall, retry/cancel/deadline and companion behavior. Unit8/8 tests cover malformed data,404, cancellation and losing requests. Initial new E2E selectors incorrectly used textbox for the combobox; corrected and cases passed. Final test lint passed.

Live acceptance: native Chrome at local production preview http://127.0.0.1:3120/ successfully looked up handsome with real upstream; displayed definitions, UK/US IPA and examples while optional Vietnamese notes were still loading. No keys/provider AI calls/save operation. This is live desktop browser acceptance, not a measured end-to-end latency comparison or physical mobile acceptance. No production deployment performed.

Evidence: evidence.json; ignored .local/dictionary-startup logs and public-response fixture. Owned preview3120 intentionally remains running for user review; existing servers untouched. Next: user tests this preview or deploys through their normal workflow, then verifies the production lookup. No required local implementation steps remain.
