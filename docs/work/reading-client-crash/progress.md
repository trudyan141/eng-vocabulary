# Reading client crash

Start HEAD c8877fde01f7bfe32e03445a18bacb55d34b3d4f, branch fix/roleplay-client-crash. Preserve all existing roleplay fix changes listed by git status.

User screenshot confirms ArticleReader.tsx calls content.split with undefined after generated Reading. API currently returns success with parsed.content unchecked; client saves/renders data.story without runtime validation. Unlike roleplay incident, a concrete component stack is available here.

Scope: reproduce missing-content response/render, validate story and conversation provider data before API success/client save, handle invalid historical records without deletion, defend ArticleReader against missing content. Preserve storage keys, progress, model and audio behavior. No deployment.

Next: reproduce, implement, run risk-selected checks and synthetic production browser recovery/history tests.

## Completed local fix

Reproduction matched screenshot exactly: missing content throws split at ArticleReader:824. API regression also proved invalid provider object incorrectly returned success/200. Added shared reading response schema + runtime parsers; both Story and Conversation reject missing/malformed body/vocabulary before API success and client persistence. Removed redundant stringify/JSON/regex parsing because shared provider already parses JSON. Client validates requested mode, handles invalid saved records without writing/removing them, and renders a new story only after save succeeds. ArticleReader defaults invalid runtime content to safe text and uses existing error panel, hiding audio/exercise controls in that state. Reading contract updated; no storage-service/schema/key changes.

Checks passed on Node 24.14.1: npm run check (109 tests, docs, typecheck, lint), isolated Turbopack production build, 6 production browser cases across mobile390x844/desktop1280x900 (four Reading story/conversation recovery+history+exercise and two preserved Roleplay regressions), final docs check, diff whitespace check. Mobile story screenshot visually inspected. All pageerror assertions empty. Details and affected input hashes: [evidence.json](evidence.json). Logs/screenshots: ignored .local/reading-client-crash/.

No physical mic/audio or live Gemini verification; provider fixtures are synthetic. Exact original AI payload was not inspected. Owned local preview on port3118 stopped after checks. Build-generated tsconfig changes removed. Prior roleplay changes preserved, all changes remain local.

Next: review local changes; a release needs an explicit user request under repo instructions. No further implementation is pending for this reproduced crash. If a new error appears, use its stack to scope investigation while preserving saved stories/progress.

Subsequent roleplay schema fix revalidated Reading in the full115-test check and new production build, with all six combined mobile/desktop browser cases passing. Current integrated hashes/build: [roleplay schema evidence](../roleplay-client-crash/schema-evidence.json). Prior Reading-only evidence remains historical for its earlier inputs.
