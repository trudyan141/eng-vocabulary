# Shared word lookup

Scope: make Reading's Fast/Study popup available for a selected English word throughout website content, preserving Reading help/contextual saving. Keep existing editing, storage, flashcard scheduling, and inline sentence/paragraph translation. Local work only; Engineer Roadmap and unrelated dirty work excluded.

Acceptance:
- One global selection host; ignore inputs/contenteditable, controls/links, navigation/code and opt-out regions. Explicit word buttons use the same popup. Touch/keyboard selection coalesces, without page scanning/per-word components.
- No provider request or collection read on mounting/selecting; popup/service code loads on first interaction and is reused.
- Fast error/retry, Study/save and existing Saved states work; dismissal/replacement/navigation cancels lookup and ignores stale responses. Successful saves refresh mounted collections. Reading still saves context and records help.
- Popup uses the native top layer, Escape/focus restoration, scrollable long details, viewport/zoom bounds and four existing palettes. IPA beside heading; shared fallback for missing IPA, retry on failure, actual successful data only.
- Production mobile/desktop behavioral tests, relevant translation/dictionary/phonetics units, scoped lint, build/typecheck, CSS/doc checks, visual review and matched 3-run local interaction/loading evidence. Physical-device/live-provider acceptance stated separately.
