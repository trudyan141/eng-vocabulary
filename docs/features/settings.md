# Settings

Entry point: `/settings`. Preferences include appearance, TTS provider/voice/speed, speaking autosubmit, integrations, backup and installation.

All consumers use one settings source. Voice catalogues load only where needed and must refresh after provider/credential changes. Do not log credentials. Theme supports light, dark and OS preference with an early bootstrap to avoid a flash.

Verify: theme persistence and OS change, provider/voice choice, save/edit key, backup roundtrip, install guidance. Export remains credential-free; import preserves existing credentials absent from a backup.

V3: Sunshine/Sakura/Mint plus shared Night, opt-in cue sound, Pami and reduced motion persist in IndexedDB settings. Changing themes/sound or Escape/visibility/navigation cancels learning audio. Nunito and optimized Pami derivatives are local assets. Settings backup v2 includes Skills profiles/revisions/content/attempts/checkpoints and bounded local recordings; credentials remain excluded. Localhost service worker remains disabled.

## Shared model selection
The existing persisted `geminiSkillsModel` field now represents the global Gemini choice (displayed as “Model Gemini cho toàn website”). Skills generation/evaluation, Reading stories/conversations, all six Roleplay actions and vocabulary pronunciation use it. The3.5Flash-Lite recommendation is initialized only by DEFAULT_SETTINGS; there is no model default in request handlers, environment fallback, or serial model hunting. Missing/invalid model returns configuration error before upstream; retry stays on the same selected model. Saved content/history is reused, not regenerated just because model changes. Loading settings gates inference entry points.

Settings include a masked key, documented choices and paginated key-accessible text-model discovery; suggestions are not proof of permission. Test model sends only a tiny synthetic request with the model explicitly selected on this settings screen. Model-only save preserves keys/voice preferences. Structured JSON compatibility retry and newer-model sampling rules remain.

Dormant legacy TTS providers have explicit `tts.elevenLabsModel`, `tts.puterModel` and `tts.puterEngine` controls. Runtime uses those values and separates audio-cache identity by model/engine; missing values fail clearly. Provider failure no longer silently falls back to browser speech. Browser/Edge and other voice-only APIs expose provider/voice settings rather than a caller-controlled model ID. No private keys are logged/exported.

References verified15/10/2026: [3.5Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [3.5Flash alias](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash.md), [parameter migration](https://ai.google.dev/gemini-api/docs/generate-content/whats-new-gemini-3.6). No live latency or provider-acceptance claim follows from mocked checks.

“Bạn đồng hành Pami” only shows/hides the floating draggable companion. Turning it off keeps illustrations in activity/feature cards, heroes, lesson feedback and the expression gallery visible. The settings description explicitly states this scope; the stored preference remains `mascotEnabled` with no migration.
