# Reading translation bug · 2026-10-16

Scope: fix the Vietnamese paragraph output repeating English; keep existing dirty reading/roleplay work and all learner storage intact.

Confirmed on branch `fix/roleplay-client-crash`, HEAD `c8877fd`: `/api/translate` catches upstream failures/malformed responses and returns the source with HTTP 200. `useParagraphTranslation` accepts and caches any string, producing the screenshot symptom. Actual upstream failure on the user's session is unknown.

Next: reproduce with synthetic upstream failure, remove false-success fallback, validate nonempty/non-echo results, bound request/body deadline, test failure/recovery and valid translation. No live user text or credentials in fixtures.

Completed locally: API no longer returns the English source on failure; validates translated segments/output, uses shared ten-second body-inclusive deadline and incoming request cancellation. Client validates before caching and gives Vietnamese retry instructions. No storage changes. Existing dirty files preserved.

Verification on Node 24.14.1: regression initially failed (HTTP 200/source on offline); final targeted tests 5/5 pass, typecheck pass, scoped ESLint pass, docs check pass, diff whitespace check pass. Hashes and limits: `evidence.json`. Tests use synthetic fixtures only. Source-echo detection is conservative (identical proper names can be rejected); it does not prove output language for non-identical text. No production build/browser or live provider claim.

Next operation: reload the local app after its server picks up the code, enable translation, and verify live provider availability. Existing production previews require rebuilding before they contain the fix. No further implementation pending for the reproduced false-success bug.
