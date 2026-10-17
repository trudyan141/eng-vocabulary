# Speaking

Entry points: `/speaking`, `/speaking/roleplay`, `/speaking/ipa-pronounciation` and nested category/sound routes. Keep the existing spelling in links unless redirects are provided.

Roleplay supports scenarios, opinions and custom Q&A. All six AI actions send the global Gemini model selected in Settings; server requests require that model, preserve the system instruction, and retry only the same selected model. There is no environment/default model or alternate-model fallback. Distinguish listening, sending, speaking and idle states. Stop recognition before playback; cancel audio and restart timers on leaving. Never send duplicate messages from a stale auto-submit callback.

Each action requests its own structured response schema. The server and client validate returned data before success or state updates; malformed content returns a recoverable error (server HTTP422), with only fixed field names in diagnostics. Missing assessment/hint lists in older sessions render safely. Never log provider response bodies, keys or private learner input to diagnose a schema failure.

IPA uses browser speech recognition and recording; transcription similarity is not a clinical or phonetic pronunciation measurement. Preserve current score semantics and user recordings' local handling.

Verify: typed conversation, all three modes, failed request, stop audio, mic permission denied/unsupported, leave and return, retry recording. Emulation cannot prove Safari/Android microphone behavior; record device integration coverage honestly.

Current local source uses `SpeakingWorkspace` through the Roleplay route wrapper. All three modes use `SpeakingSession` schema2 (`lib/speaking-learning.ts`), stable question/attempt IDs, per-question drafts/source/original text, hints and reply/feedback states. `useSpeakingSession` coalesces saves; `speakingStorage.ts` awaits a scoped canonical IDB transaction plus outbox, uses Web Locks when available and checks revisions, reports failed/conflicting saves and uses deletion tombstones. Legacy sessions adapt on read without rewriting original bytes; custom Q&A participates in the common restore path. Account owner isolation and cloud sync are provided by the shared repository; env/SQL/manual acceptance are documented in [cloud setup](../work/learning-cloud-sync/ENV-SETUP.md).

The current flow is natural chat in all three modes, including Your questions generated from the intake prompt. Text feedback is shown at session end; completionReason and Continue preserve the end/resume semantics. Pending replies/feedback become unavailable on interrupted restore rather than issuing an automatic new provider request. Keep the latest flow; older worksheet/per-turn/finish-button requirements in the [implementation packet](../work/speaking-learning-upgrade/START.md) are superseded by subsequent user steering recorded there. Existing local evidence does not establish live-provider, physical microphone or teacher acceptance.

Speaking capture uses browser recognition to produce text; schema2 does not retain raw audio; new active-time intervals are saved separately as scoped study events. New session endings carry completedAt; legacy completion snapshots do not manufacture an exact completion timestamp. Text feedback carries its rubric/model and acoustic null/limitations. `speaking-audio-assessment.ts` defines a provider boundary, not a configured live audio scorer. The shared cloud implementation supplies owner/outbox/progress adapters without changing the chat rubric.

Speaking chat uses one shared bubble for Roleplay, Opinions and Your questions. AI and learner messages each expose listening and Vietnamese translation; translations toggle inline below the original with smaller italic text. There is no separate question-action strip. History cards show explicit mode and level icon badges in the sidebar and full archive.

All three chat modes automatically read the newly generated opening and every new AI reply using the selected Settings TTS voice/speed. Roleplay reads its context before the opening. Restoring/reloading history does not replay old messages; subsequent new replies still speak. Manual speakers remain available for replay or recovery if playback is blocked. Stop/Escape, mic start, hidden tab and navigation cancel audio; cancelled or stale generation must not start late speech.

Autoread fix and current evidence: [checkpoint](../work/speaking-autoread-workflow/progress.md).

## Shadowing · local implementation 17/10/2026

Entry `/speaking/shadowing` and the existing `shadow_master` training links use one Shadowing workspace. Topic generation and explicit level-aware curated samples lead through listen, echo (repeat after the sample), concurrent sample+raw capture, comparison and summary. Raw capture has no ASR dependency. Recorded/self-reported/retell evidence stays distinct, pronunciation/fluency/prosody remain null; completion is unscored and does not mean pronunciation mastery.

History opens individual saved sessions read-only, including their retained recordings after a restart. Per-take reference replay uses the recorded voice/model/rate configuration; an unresolved legacy browser voice is reported as unavailable instead of silently substituted. Browser resynthesis cannot guarantee an immutable audio asset.

Settings controls voice/model; the learner may hide the script, change rate, mark difficult sentences, retry or download a local recording. Optional retell stores separate evidence. Local audio/video with SRT/VTT uses validated sentence timing and A–B, requires source re-selection after reload, and never uploads media implicitly. Optional raw-audio feedback sends only the selected recording/reference to the selected Gemini model after explicit per-request consent; this is qualitative guidance with nullable metrics, not a calibrated pronunciation score.

Implementation, contracts and input-matched evidence: [Shadowing START](../work/shadowing-plan/START.md), [checkpoint](../work/shadowing-plan/progress.md). Mocked audio/browser results do not prove a physical device or live model.
