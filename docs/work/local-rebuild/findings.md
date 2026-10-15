# Durable findings

- Baseline: 103 source files / 17 pages / 8 API routes; Next 16.1.1, React 19.2.3, Tailwind 4.
- Initial node_modules were incomplete; npm ci restored dependencies; initial build/types passed, lint had 34 errors and 23 warnings.
- Backup reads legacy Reading keys while the app writes `reading_stories` / `story_<id>`; Supadata key wasn't sanitized; import overwrites settings.
- ArticleReader fetches paragraph translation in both an effect and playback loop.
- useSettings loads voice catalogues in every consumer and twice on provider changes.
- Dictation segment stop timers are not cancelled before switching/replaying.
- TTS cancellation can leave promises pending; audio cache keys omit speed/pitch.
- `/news` duplicates `/reading/today-news`; preserve compatibility with one implementation.
- Theme field exists but root is fixed dark; Tailwind font variable differs from loaded font.

Approved research plan is preserved in `docs/archive/approved-plan-2026-10-15.md`.

## Implemented and verified

- Canonical/legacy Reading merge and credential stripping have regression coverage; keep local flashcard state and remap imported references.
- Voice catalogues now load only on Settings demand, settings have one shared provider with serialized patches, paragraph translation uses a bounded cache with in-flight sharing.
- Audio stop settles pending promises, ignores late provider responses and preserves the newer Edge cancellation handle; speech/timer cleanup extracted into hooks.
- Removed unused Three/Fiber/Drei/Readability/jsdom packages. New small icons replace duplicated ~249KB assets.
- Measured first redesign pass found footer contrast, missing sidebar button names and hidden mobile history remaining keyboard-accessible; all corrected before final verification.
- Antigravity's documented AGENTS.md and .agents/skills paths are used, without duplicating full instructions or importing entire archives. No client execution or token savings claim.

- Network traces showed eager route prefetch increasing idle Home script/RSC downloads. Disabled automatic prefetch for the navigation and feature hub links; navigation remains client-side and only fetches the selected destination. Final measurement must use this build.
