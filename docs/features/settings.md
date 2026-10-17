# Settings

Entry point: `/settings`. Preferences include appearance, TTS provider/voice/speed, speaking autosubmit, integrations, backup and installation.

Tài khoản & đồng bộ exposes Google login when env is configured, local/cloud status, explicit guest adoption, conflict branch choice, sync retry, sign out and caller-only cloud account deletion. Recovery snapshots remain in scoped backup. [ENV/manual setup](../work/learning-cloud-sync/ENV-SETUP.md) lists actual URL/publishable-key/app-origin configuration and the SQL migration. Provider credentials are separate and remain local. No secret/service-role key is required in the app.

All consumers use one settings source. Voice catalogues load only where needed and must refresh after provider/credential changes. Do not log credentials. Theme supports light, dark and OS preference with an early bootstrap to avoid a flash.

Verify: theme persistence and OS change, provider/voice choice, save/edit key, backup roundtrip, install guidance. Export remains credential-free; import preserves existing credentials absent from a backup.

V3: Sunshine/Sakura/Mint plus shared Night, opt-in cue sound, Pami and reduced motion persist in IndexedDB settings. Changing themes/sound or Escape/visibility/navigation cancels learning audio. Nunito and optimized Pami derivatives are local assets. Settings backup v2 includes Skills profiles/revisions/content/attempts/checkpoints and bounded local recordings; credentials remain excluded. Localhost service worker remains disabled.

## Shared model selection
The existing persisted `geminiSkillsModel` field now represents the global Gemini choice (displayed as “Model Gemini cho toàn website”). Skills generation/evaluation, Reading stories/conversations, all six Roleplay actions and vocabulary pronunciation use it. The3.5Flash-Lite recommendation is initialized only by DEFAULT_SETTINGS; request handlers retain explicit model validation. Missing/invalid model returns configuration error before upstream for lesson generation. Vocabulary IPA, pronunciation and translation now have user-approved sequential fallback: selected/default model first, then text models listed for the key and known configured suggestions once each. Errors, empty and malformed content advance to the next model; abort stops the chain. This does not change the saved model preference or retry an already emitted streaming lesson reply. Saved content/history is reused, not regenerated just because model changes. Loading settings gates inference entry points. Gemini key input/save also wait for the initial settings read; delayed initialization preserves any newly typed credential. A synthetic held-IndexedDB browser regression checks save, navigation and reload.

Settings include a masked key, documented choices and paginated key-accessible text-model discovery; suggestions are not proof of permission. Test model sends only a tiny synthetic request with the model explicitly selected on this settings screen. Model-only save preserves keys/voice preferences. Structured JSON compatibility retry and newer-model sampling rules remain.

Dormant legacy TTS providers have explicit `tts.elevenLabsModel`, `tts.puterModel` and `tts.puterEngine` controls. Runtime uses those values and separates audio-cache identity by model/engine; missing values fail clearly. Provider failure no longer silently falls back to browser speech. Browser/Edge and other voice-only APIs expose provider/voice settings rather than a caller-controlled model ID. No private keys are logged/exported.

References verified15/10/2026: [3.5Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [3.5Flash alias](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash.md), [parameter migration](https://ai.google.dev/gemini-api/docs/generate-content/whats-new-gemini-3.6). No live latency or provider-acceptance claim follows from mocked checks.

“Bạn đồng hành Pami” only shows/hides the floating draggable companion. Turning it off keeps illustrations in activity/feature cards, heroes, lesson feedback and the expression gallery visible. The settings description explicitly states this scope; the stored preference remains `mascotEnabled` with no migration.


## Browser voice selection · 16/10/2026
Existing Settings owns the complete voice catalogue, reload, preview/stop, speed and “Tự động chọn giọng tiếng Anh”. Missing selected voices remain visible and playback reports an error; opening Settings never silently replaces saved choices. No voice selector is added to Speaking. Browser provider stays the default; no selectedVoice means Auto, without a storage migration. New selections use actual voiceURI while old name selections still resolve. Provider changes explicitly clear an incompatible voice selection from the previous provider.

Browser Auto uses one mobile/desktop selector, excludes novelty voices and favors available enhanced-name labels then US/system defaults; brand names/Nova alone confer no quality claim. UI describes enhanced labels as hints and shows device/online source from localService. Voice enumeration waits for voiceschanged with a bounded deadline; cancel during enumeration prevents late speech. All supported service voices remain selectable without the previous12-item cap. Settings preview errors remain visible, and selection/provider/speed changes stop playback. Actual naturalness and physical device availability require listening/device validation.
