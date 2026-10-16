# Speaking

Entry points: `/speaking`, `/speaking/roleplay`, `/speaking/ipa-pronounciation` and nested category/sound routes. Keep the existing spelling in links unless redirects are provided.

Roleplay supports scenarios, opinions and custom Q&A. All six AI actions send the global Gemini model selected in Settings; server requests require that model, preserve the system instruction, and retry only the same selected model. There is no environment/default model or alternate-model fallback. Distinguish listening, sending, speaking and idle states. Stop recognition before playback; cancel audio and restart timers on leaving. Never send duplicate messages from a stale auto-submit callback.

Each action requests its own structured response schema. The server and client validate returned data before success or state updates; malformed content returns a recoverable error (server HTTP422), with only fixed field names in diagnostics. Missing assessment/hint lists in older sessions render safely. Never log provider response bodies, keys or private learner input to diagnose a schema failure.

IPA uses browser speech recognition and recording; transcription similarity is not a clinical or phonetic pronunciation measurement. Preserve current score semantics and user recordings' local handling.

Verify: typed conversation, all three modes, failed request, stop audio, mic permission denied/unsupported, leave and return, retry recording. Emulation cannot prove Safari/Android microphone behavior; record device integration coverage honestly.

Planned three-mode learning upgrade: [implementation START](../work/speaking-learning-upgrade/START.md). This is a prepared execution packet, not implemented behavior or permission to start coding; preserve the current feature contract until changes are actually verified.

Speaking chat uses one shared bubble for Roleplay, Opinions and Your questions. AI and learner messages each expose listening and Vietnamese translation; translations toggle inline below the original with smaller italic text. There is no separate question-action strip. History cards show explicit mode and level icon badges in the sidebar and full archive.

All three chat modes automatically read the newly generated opening and every new AI reply using the selected Settings TTS voice/speed. Roleplay reads its context before the opening. Restoring/reloading history does not replay old messages; subsequent new replies still speak. Manual speakers remain available for replay or recovery if playback is blocked. Stop/Escape, mic start, hidden tab and navigation cancel audio; cancelled or stale generation must not start late speech.

Autoread fix and current evidence: [checkpoint](../work/speaking-autoread-workflow/progress.md).
