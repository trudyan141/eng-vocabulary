# Model source audit ·2026-10-15
| Call family | Model source | Enforcement |
|---|---|---|
| Skills generation, text grading, diagnostic grading | SettingsProvider `geminiSkillsModel` → x-gemini-model | Required at API; retries keep model; settings hydration gates runner/assessment |
| Reading story + conversation | Same saved Settings model header | Shared generator; no model array/fallback |
| Roleplay all6actions | Same saved Settings model header | Threaded through every handler; system instruction retained |
| Dictionary/reader Vietnamese pronunciation | await getSettings().geminiSkillsModel | SDK receives exact selected model; session cache scoped by model |
| ElevenLabs legacy TTS | tts.elevenLabsModel | Required before call; forwarded as model_id |
| Puter OpenAI legacy TTS | tts.puterModel | Required; forwarded as model |
| Puter Polly legacy TTS | tts.puterEngine | Required; forwarded as engine; audio cache includes model AND engine |
| Browser/Edge/Murf/Speechma | Selected provider/voice settings | No caller-controlled AI model ID in those APIs; no automatic provider fallback |
| Reading generated illustration | Local Pami illustration | Unconfigured Pollinations turbo generation removed; historic URLs safely display local fallback without altering saved data |

3.5Flash-Lite remains the initial Settings recommendation requested earlier. Request execution never selects it as an API/environment fallback. Missing or invalid model gives configuration error before upstream. Explicit model testing on the Settings screen uses the user's candidate selection. Historic ready content/cache is reused; model switching changes fresh inference, not saved history.

Source search found no GEMINI_MODELS/GEMINI_MODEL model-hunt array, GEMINI_SKILLS_MODEL environment default, literal Gemini/OpenAI model in call payload or Pollinations turbo URL in src. Catalog/recommendation IDs are confined to Settings constants. Source inventory under ignored .local/settings-model-enforcement/model-call-inventory.txt.
