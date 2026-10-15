# Speaking

Entry points: `/speaking`, `/speaking/roleplay`, `/speaking/ipa-pronounciation` and nested category/sound routes. Keep the existing spelling in links unless redirects are provided.

Roleplay supports scenarios, opinions and custom Q&A. All six AI actions send the global Gemini model selected in Settings; server requests require that model, preserve the system instruction, and retry only the same selected model. There is no environment/default model or alternate-model fallback. Distinguish listening, sending, speaking and idle states. Stop recognition before playback; cancel audio and restart timers on leaving. Never send duplicate messages from a stale auto-submit callback.

IPA uses browser speech recognition and recording; transcription similarity is not a clinical or phonetic pronunciation measurement. Preserve current score semantics and user recordings' local handling.

Verify: typed conversation, all three modes, failed request, stop audio, mic permission denied/unsupported, leave and return, retry recording. Emulation cannot prove Safari/Android microphone behavior; record device integration coverage honestly.
