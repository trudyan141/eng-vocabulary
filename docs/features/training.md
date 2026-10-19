# Training runner · approved target

Entry `/skills/training`; [identity/provider](roadmap.md), [save transaction](skills-data.md). Renderer registry is exhaustive over the nine-value union in `src/types/skills.ts`. Unsupported types show recovery, never silently alias to another exercise.

When the shared saved “Tự đọc câu mới sau 1 giây” switch is enabled (default off), the listening runners (`speed_listener`, `connected_speech`, `dictation_pro`, `vocab_in_context`) request the current item’s audio 1 second after advancing to a new item, including when two questions share a passage. Opening/reloading a checkpoint stays silent. Replay/rate changes replace or cancel pending autoplay; Escape/background/audio stop/completion/route leave cancel it. Speaking, sentence building and the separate Shadowing cycle keep their existing playback behavior.

## Common runner

Resolve spec→validated content→checkpoint; states loading/generating/ready/answering/evaluating/feedback/saving/completed/error. Shared header/back, current item, player/rate, hint, typed/recorded response, Check/Retry/Next and explicit saved/error status. Back retains exact roadmap/day/revision or standalone origin. One active audio/mic owner, one timer; navigation/unmount/Escape/background cancels requests/playback/recognition/timers. Audio input requires gesture/permission.

Browser speech resumes a paused synthesis engine before speaking. If speech does not emit a start event within eight seconds of queuing, playback returns to idle/error for retry; cancellation clears the deadline and event handlers. Device voice availability still depends on the learner’s browser/OS; this never silently changes the selected voice.

Typed/recognized answers and choices stay in memory until explicit Check/Submit/Skip. Checkpoint saves for hints retain the last committed answer, not current unsent text. Typing/choice/blur/background/unmount and activity timers do not flush those inputs. Reload/navigation discards newer unsent edits; previously saved drafts remain readable. On storage failure retain the visible draft and warn; retry same attempt. Active time accrues only foreground, active practice (cap idle gaps 30s); background and provider wait excluded. Record intervals, not wall-clock since page opened.

Empty/whitespace/silence/missing required response is ungradable: show guidance, no score or completion. Correct/incorrect requires real scoring output. Objective text normalization: Unicode/case/spacing/punctuation with declared alternative answers; preserve actual word errors, do not accept substring/fuzzy match as universally correct. Keep raw response and normalized compare. Retry retains draft; revealed hints/answers are logged as assisted attempts. Skip is recorded as skipped, never counted correct/mastered; day can be traversed but summary shows incomplete mastery.

Grade result before commit; save graded attempt+event+checkpoint atomically, then celebrate/Next. Re-click/reload replay cannot add a second event. Feedback includes explanation and measurable limitation. Successful provider response with failed save remains unsaved; retry save does not regenerate/regrade unnecessarily.

## Renderer/content/evidence matrix

| Type | Validated content and interaction | Evidence before completion |
|---|---|---|
| `connected_speech` | script/audio, target chunks, accepted answers + explanation; listen/type/compare | nonempty response per item, correct/incorrect/assisted/skipped and saved cursor |
| `speed_listener` | script, bounded speeds, gist/detail MCQ keys, optional replay | selected answer scores and actual listening rounds |
| `dictation_pro` | segmented audio/transcript/timecodes; per-segment diff/input | every visited segment has response/status, no video-form substitution |
| `vocab_in_context` | passage/audio, target words, cloze/context choices and keys | context answer/meaning feedback; never redirected to unrelated dictation |
| `shadow_master` | audio+chunks/timing, explicit record/replay or labelled text-only alternative | actual recording/transcript/timing references; unsupported acoustic metrics null |
| `speaking_sprint_432` | one topic, three active-time rounds 4/3/2 min, prep/pause/replay | separate response/duration for each round, no fake shadow alias or word-count fluency |
| `vocab_activator` | frozen word set + scenario/constraints | whole-word/inflection coverage plus contextual language evaluation; raw evidence retained |
| `forbidden_word` | topic, blacklist, paraphrase hints and explicit matching rules | nonempty response; token-level forbidden spans; no substring false positives or empty 90 |
| `sentence_builder` | chunks/target words, accepted variants/rubric and context; shuffled per attempt/item, stable across typing and reload, including old cached lessons; avoid answer order and its reverse when possible | assembled/typed sentence, grammar/meaning feedback and saved attempt |

Objective tasks may grade locally with versioned keys. Open language tasks use validated rubric provider results or explicit “chưa đánh giá”; typed mode is usable but never pretends microphone/acoustic analysis. A submitted evidence-only task can be saved completed-without-acoustic-score, not assigned a default 80. Progress selectors distinguish traversal from correctness and mastered work.

## Interaction contract

Use [approved design system](../design/system.md) and the [Pami/copy/sound matrix](../work/rebuild-audit-2026-10-15/motion-sound-mascot-vi.md). Prototype five-sentence exact matching and in-memory state must never become production personalization/storage. Feedback must work with motion/sound/Pami off. Correct cue only after validation, completion celebration only after committed completion; no forced animation wait.

Proof per renderer: generate/curated provenance→answer→grade→save→reload→resume/next, blank invalid, wrong retry, hint/skip, audio/timer cancel, stale response and failed-save retry. Include browser tests for every registry key, not only a unit union assertion.

## Practice level and audio follow-up · 15/10/2026
`/practice` displays separate Listening/Speaking suggestions from the latest profile, marks absent/self-selected estimates, and lets the learner pick A1–C2 per skill. Quick Listening types use Listening; productive types use Speaking. An explicit `level` query chooses a new standalone identity without mutating assessment/roadmap or old saved work. Curated v2 has differentiated scripts/prompts for all six bands; old cached curated v1 remains unchanged and warns about its limited level differentiation. Difficulty is an authored practice target, not CEFR certification. External news/videos retain publisher difficulty.

Skills audio starts at1.0 per new player and uses the shared selected TTS provider/voice. It shows preparation until the provider's actual HTML playing / speech onstart event; waves run only during active playback and continue for its duration. Changing rate during preparation/playback restarts the same sample; changing it while stopped does not autoplay. Selected-voice failure is shown instead of silently switching provider. Stop/Escape/navigation/hidden tab cancel pending and active work; late callbacks cannot restart visual playback.

Practice follow-up: the nine level-aware activities are the first content on `/practice`, grouped by Listening/Speaking. Level selection and a collapsible explanation precede them. `Practice your way` links follow below in compact illustrated rows. Activity cards use existing optimized Pami expressions and semantic surface/accent tokens across Sunshine/Sakura/Mint/Night, preserving hide-mascot and reduced-motion preferences.

Edge startup follow-up: cold long samples (>320 characters) generate a short opening clip (up to240 characters, preferring sentence boundaries) and prepare only one following clip while playback runs. Script order and selected voice/rate/pitch remain unchanged. Existing full-clip caches still play directly; new chunks use the existing audio cache identity. Cache writes are best-effort and do not block Edge playback. No synthesis/autoplay before Play. Stop/route leave/Escape/hidden tab invalidate both playback and lookahead. Very slow providers may still cause startup or between-clip waits; this is not gapless streaming or a live-latency guarantee.

Skills has no session-level pause/resume control. Idle/background gating remains automatic; audio stop and recording stop remain explicit. Connected Speech and Dictation Pro share Dictation’s correction renderer and grading normalization: show the correct prefix and only the nearest correction, hide later words, keep wrong answers editable, and record revealed help before further grading. Their answer panel places Check and Hint together below the textarea, with Check disabled for blank input. They require a correct answer before advancing and offer no skip/jump. Shared “Cách luyện & phím tắt” explains Ctrl/Cmd+Enter replay, Enter check, Shift+Enter newline and Escape stop, with the same contraction/punctuation rules as Dictation.

## Shadowing workspace follow-up · 17/10/2026
`shadow_master` now dispatches to the dedicated shared Shadowing workspace after stored identity/type resolution. Old type/level links resolve their stable standalone exercise; roadmap links validate roadmap/revision/day/exercise IDs. New topic sessions get new IDs, preserve their generation intent and reuse successfully saved content on retry. Local-media intent cannot enter AI generation. Other eight renderers keep the common runner and their existing typed/recorded behavior.

A qualified shadow answer may have an empty transcript and valid versioned raw/self-reported evidence. This exception is type-specific at commit; empty generic speech/objective responses remain invalid. Summary separates actual practice/skip/self-report, never a generic zero-correct or invented acoustic score. [Contracts and verification](../work/shadowing-plan/START.md).

Speaking capture shares the bounded controller/review popup with chat and IPA; Check awaits the settled text/audio snapshot. Changing item/exercise clears temporary take ownership. Current selected-model text feedback adds task-specific guidance for vocabulary activation, forbidden-word paraphrase and speaking sprint, with unchanged request frequency and null acoustic scores. No new model/runtime. [Capture implementation](../work/speaking-recognition-accuracy/task_plan.md).

Listening players expose autoplay in the shared Tùy chọn nghe Popup, never inline settings. Ctrl/Cmd+Enter manually replays with autoplay off. For the two dictation-style text runners, Enter checks and then advances an already-correct answer. Switch-on is prospective; switch-off cancels pending playback.

Listening players offer a shared “Xem lời thoại” icon beside Play after a saved checked answer: correct/incorrect for multiple choice, correct only for sequential Connected Speech / Dictation Pro to preserve nearest-correction practice. Clicking opens the exact spoken script in a shared scrollable Popup with Escape/focus restoration. It starts closed, resets on a new question, survives eligible saved resume, and is also available at completion. Vocab in Context no longer exposes its script before checking. Each option has a separate Vietnamese translation icon using a smaller inline Vietnamese line directly below its English source and the configured translation service; it never selects/submits an answer, remains usable after checking, and shows explicit loading/error/retry. Translation is on demand, cached only within the current question, and cancelled on hiding/question/route changes. Masked dictation hint rules remain unchanged. [Checkpoint](../work/listening-answer-review/progress.md).
