# Durable findings

- Screenshot confirms4/3. ObjectivesPanel counts completedIds.length; page unconditionally pushes provider completion IDs. Duplicates/unknown IDs are a code-supported explanation, not a captured replay of this exact session.
- Pronunciation judgment is transcript/confidence-derived, without audio submitted; calculateFinalScore is target-relative and caps at100. Separate task success, linguistic feedback and audio assessment; don't label a brief hello as a complete proficiency estimate.
- Roleplay waits for full structured reply/assessment and then full Edge TTS blob. General TTS chunk helper exists but speakWithEdgeTTS doesn't use it. Potential latency bottleneck, not measured seconds. No live benchmark/CrUX claimed.
- Auto-start mic after TTS, fixed input offset ignoring history column, giant scenario block and raw markdown are learning/UX issues. Preserve approved Pami/four-theme design.
- Existing Edge TTS endpoint logs text substring; plan P0 removal because learner text must not enter logs. No request executed in planning turn.
- Research: 10 original GitHub repos, public REST metadata dated16/10/2026, not archived and pushedSep/Oct2026. Readme/SDK docs for fit. Stars are not accuracy evidence; framework/model/service licenses differ. LiveKit official skill71stars explicitly distinguished from high-star entries. Existing Vercel/UI-UX skills need no duplicate install.
- Python urllib attempt URLError; curl succeeded using normal TLS. No insecure transport workaround or dependency install.
- Main recommendation: staged improvement of present stack, optional cloud speech/assessment benchmark. Native/local models and real-time framework only after measured needs. Gemini Live needs separate selected voice model, not silently replacing global text model.

Primary links and Vietnamese rationale are in plan.md. Input hashes and validation limits are in evidence.json; exact metadata in github-research.json. No source code was changed in this planning request.

## Revision2: Opinions and Your questions explicitly reviewed

- WelcomeScreen.handleSend overrides explicit mode by opinion keywords. Extracted current regex and tested a synthetic Questions list beginning “What do you enjoy…”: detected opinions. Explicit selection must be authoritative.
- continueOpinion retry regex matches substantive answer “Yes, because daily practice helps me.” (<50chars); probe confirms retry=true. Use explicit action buttons/intents, not ordinary sentence prefixes.
- Opinions prompt forbids followups despite “Discuss” UI. Body history accepted but not incorporated; auto-expanded long assessment, mode-specific hint regeneration and mic timing need explicit design. Plan guided response vs opt-in discussion, not roleplay objectives.
- Custom question intake is one-line/filter heuristic, Enter submits, prompts reused from Roleplay. Need preview/edit/confirm and stable question IDs, not silent filtering.
- Mount restores scenario/opinion only; custom is saved but not auto-restored. Header progress counts completedIds while row completion derives index; repeated question strings are IDs. Do not equate passed index with answered.
- continueCustomQA next replaces reply with next question and clears new assessment; final next without nextQ lacks clear completion branch. New plan requires deterministic local navigation preserving per-question attempts/feedback and end state.
- finalScore for opinions/custom is latest-turn only, not per-question/per-attempt outcome. MessageId vs assessmentId placement in custom is inconsistent but UI looks up by assessmentID, so no unsupported claim that existing assessment necessarily disappears.
- Existing E2E covers starting3modes; provider/schema tests cover6actions. Neither covers full teaching sessions or the exact failing routing/retry phrases. No full browser/live Opinons/Questions run claimed in this revision.

Revision deliverable: opinions-and-questions.md and coherent main-plan rewrite for all3modes. Effort revised to18–28person-days, replacing12–20. Common GitHub/provider research retained without re-fetch/install; existing sources support infrastructure choices, not mode-specific pedagogical effectiveness.
