# Assessment redesign — findings

Audit date: 18/10/2026. Planning only. No runtime/bank/storage changes or real learner-record access. User's latest direction is complete ordered forms, random form selection once, rather than adaptive question sampling.

## Current product decision

User subsequently clarified the app's goal: free English learning support, useful best-effort results, Gemini as the final grading fallback when existing methods do not suffice. Expert raters, calibration studies, mandatory learner evidence/confidence reports and confirmation tests are **not** prerequisites. [Product principles](../../product-principles.md) govern all features/fixes; the [plan](task_plan.md) follows them. The user then requested detailed Codex implementation docs while explicitly saying **chưa code**; [START](START.md) and the feature ledger are prepared, all implementation tasks pending. Research below explains the investigation, not new release gates or learner UI requirements.

## Current inputs

- Branch `codex/fix-listening-repeated-audio`; HEAD `6db5c9a6660f776349bee2aae72751d26f9d8d1f`; extensive pre-existing/concurrent dirty work preserved.
- Active content: `src/lib/learning/diagnostic-reviewed-forms.ts` v6 → frozen v5 scripts/keys/evidence → 30 authored scene seeds plus narrative/alignment modules. Historical items remain available; inventory below excludes them unless explicitly stated.
- Current code/contract: [diagnostic.ts](../../../src/lib/learning/diagnostic.ts), [form registry](../../../src/lib/learning/diagnostic-forms.ts), [assessment contract](../../features/assessment.md). The contract's opening historical “fixed nine-question” sentence is stale relative to its later v1/form sections and runtime; not rewritten as part of this proposal.

## Inventory and selection

- 10 active forms; 720 questions; 180 unique levelled scripts; 30 root situations. Per form: 72 questions / 18 scripts / 3 root situations. Each band has 12 questions per form (3 per each of four tags).
- 540 MCQ items have four options; 180 connected/dictation items use text responses.
- Script word ranges by band: A1 5–8, A2 23–34, B1 28–36, B2 37–45, C1 69–82, C2 89–106. These are word counts, not measured audio durations or validated difficulty.
- Six bands are built from the same three scene seeds per form with recurring band-level sentence scaffolds. Recent revisions corrected scene specificity, but they did not provide independent calibrated exam forms.
- `createDiagnostic` chooses a least-used form (random ties) and starts at valid prior listening level, else B1. `nextDiagnostic` selects by least-covered tag, nearest current band, passage recency/usage and seeded tie-breaks. Therefore levels are not monotonic and forms are candidate pools rather than complete ordered tests.
- `diagnosticState` initially ignores the first four answers for band movement, then moves up for ≥2 correct out of each three, down for zero, otherwise stays. Stop at 12+ with coverage/stability, or at 20. The reported level is the final selector band when tag coverage exists, rather than independently demonstrated performance at each CEFR band.

## Reproduced scoring risks

Read-only fixture `synthetic-redesign-audit`, active form 1, start B1:

| Responses | Stopping point | Returned level / confidence |
|---|---:|---|
| All correct | 19/19 | C2 / coverage-met |
| All incorrect | 0/16 | A1 / coverage-met |
| Alternating correct/incorrect | 10/20 | C2 / provisional |

For the alternating case the last actual question falls back to B1 while the estimated selector band ends at C2. Correctness is supplied synthetically to inspect scoring, not a claim about a real learner answering C2 items.

Additional deterministic probe: 400 sessions, uniform guessing among four MCQ choices, dictation always incorrect, LCG seed 20261018; output A1=250, A2=82, B1=59, B2=7, C1=2, mean 17.9125 questions. This identifies behavior worth redesigning; it is **not** a human false-positive rate, validity study or proof of any accuracy percentage. Earlier exploratory JSON files used different fixture IDs/guessing implementations; the reproducible `audit.ts`/`audit-current.json` pair is the evidence source for these numbers.

## Speaking follow-up audit

The 720 active questions are all listening items. `diagnostic-forms.ts` has 10 separate authored speaking prompts, selected by form number; one prompt per assessment, no six-band speaking task sequence. Read-only registry inventory confirms 10 distinct prompts for 10 forms. These prompts ask for experiences/reasons/improvements and do not provide a complete lowest-to-highest speaking blueprint.

`DiagnosticSpeaking` records locally and submits only `{transcript, originalPrompt, exerciseType:'diagnostic_speaking'}` to `/api/skills/assess`, which re-exports the exercise text assessor. That route scores task fulfillment/grammar/vocabulary, accepts a provisional text-language CEFR estimate and returns pronunciation/fluency=null. `finalizeDiagnostic` saves that text estimate into `Profile.speaking`, with null acoustic fields. The UI discloses transcript-only limits; this is still not audio-based speaking placement. Typed and edited text can be submitted, so a text estimate cannot stand in for the speaker's recorded proficiency.

Existing `audio-feedback.server.ts`/`provider.server.ts` support Gemini inline audio for IPA/Shadowing. Those current contracts produce qualitative practice guidance, or a single-word IPA practice score, and explicitly do not provide calibrated CEFR/fluency scores. Reusing transport is feasible; reusing those scores as a Speaking level is not justified. No new provider/model capability or actual assessment accuracy was tested here.

Proposal extended to 12 paired forms, each with 24 listening items plus 6 fixed speaking tasks (12 spoken turns), A1→C2 independently, audio-grounded assessment and separate outcomes. This is a proposed product blueprint, not a validated number of tasks or guarantee of CEFR precision. AI content generation is allowed at authoring time with review/versioning, not while a learner takes the test. Candidate reuse counts remain unknown until item-by-item review; 720 is neither a guarantee of fitness nor a required maximum.

No production bug was fixed in this planning task. Historical tests of content/audio mapping do not establish assessment validity or validate the proposed thresholds.

## Evidence and research

Reproduction script and full synthetic output are under ignored `.local/assessment-redesign-plan/audit.ts` and `audit-current.json`. Speaking inventory/source identity are in `speaking-audit.ts` and `speaking-audit.json` in the same directory. [evidence.json](evidence.json) preserves the compact result and source SHA256 hashes. Run from repo root with Node24: `node --import tsx .local/assessment-redesign-plan/audit.ts` or `node --import tsx .local/assessment-redesign-plan/speaking-audit.ts`. These scripts import source only, never open IndexedDB or call a provider.

Primary sources checked on 18/10/2026:

- [EF SET Quick Check](https://www.efset.org/quick-check/): 20 questions / 15 minutes, rough three-group estimate.
- [EF SET 50](https://www.efset.org/ef-set-50/): 50-minute reading/listening test; adaptive design described by its publisher.
- [British Council LearnEnglish](https://learnenglish.britishcouncil.org/english-levels/online-english-level-test): approximate grammar/vocabulary/phrasing result, three-choice questions. Public introduction inspected; authenticated test not taken. Regional page timed out on a later fetch, so its question count is not used in the proposal.
- [EnglishScore Core Skills](https://www.englishscore.com/test/core-skills): under 40 minutes; adaptive paths; grammar/vocabulary/reading/listening; monologue/dialogue listening and higher-level attitude/argument tasks.
- [CEFR Companion Volume](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4), printed pages 48–52: listening descriptors, including extended/implicit discourse and natural-speed language. These describe ability; they do not certify our authored level labels.
- [Council of Europe linking manual introduction](https://www.coe.int/en/web/common-european-framework-reference-languages/relating-examinations-to-the-cefr): transparent, cumulative evidence for relating exams to CEFR; Council of Europe does not validate providers' claims.
- [EnglishScore Speaking](https://www.englishscore.com/test/speaking): 10–15 minutes, read aloud/listen-repeat/guided-response tasks, pronunciation/fluency/communication; its publisher describes expert-rated training data. This does not validate a general Gemini rubric. [Official preparation guidance](https://support.englishscore.com/hc/en-gb/articles/4409958407181-How-should-I-prepare-for-the-Speaking-Test) also states 10–15 minutes.
- [Cambridge B2 speaking assessment guidance](https://www.cambridgeenglish.org/images/168619-assessing-speaking-performance-at-level-b2.pdf): multiple criteria and trained examiners, performance across the assessment. Used for assessment principles only; this older B2 guidance is not a current all-level blueprint or a license to copy tasks.

No external question content copied; no account created, paid test taken or third party messaged. The proposed fixed 24-question/6-task forms, score rules, topic matrix and target duration are product recommendations to be reviewed, not conclusions supplied by these providers.
