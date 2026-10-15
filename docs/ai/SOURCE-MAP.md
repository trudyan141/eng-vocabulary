# Read the affected boundary

This map locates current code. The v3 implementation lives in `src/lib/learning/` and `src/components/skills/`; the old `skillAssessment.ts` is retained only for compatibility. [route-coverage.json](../work/approved-rebuild-v3/route-coverage.json) owns route→task→journey coverage; [audit inventory](../work/rebuild-audit-2026-10-15/source-map.md) lists API/page paths if needed. Do not load the 145-file hash inventory on routine resume.

| Change | Current source / callers | Read next |
|---|---|---|
| IDs, schema, upgrade, backup | `src/lib/learning/types.ts`, `schema.ts`, `repository.ts`, `backup.ts`, `src/services/storage.ts`, `src/services/dataTransfer.ts`, `src/lib/backup.ts` | [Skills data](../features/skills-data.md), [legacy data](../data-and-storage.md) |
| AI/client errors, key plumbing | `src/components/SettingsProvider.tsx`, `src/hooks/useSettings.ts`, `src/lib/learning/{client,provider.server,generation,errors}.ts`, `src/app/api/skills/*/route.ts` | [Roadmap/provider](../features/roadmap.md) |
| Assessment/draft/results | `src/components/skills/DiagnosticUI.tsx`, `src/lib/learning/diagnostic.ts`, `src/app/skills/assessment/**/page.tsx` | [Assessment](../features/assessment.md) |
| Roadmap generation/resume | `src/lib/learning/curriculum.ts`, `snapshot.ts`, `src/app/skills/roadmap/page.tsx`, `src/app/api/skills/roadmap/route.ts`, `src/app/skills/page.tsx` | [Roadmap](../features/roadmap.md) |
| Nine runners, audio/mic/timer | `src/app/skills/training/page.tsx`, `src/app/api/skills/exercise/route.ts`, `src/hooks/useTTS.ts`, `src/hooks/useSpeechInput.ts`, `src/hooks/useCancellableTimer.ts`, `src/services/tts/` | [Training](../features/training.md) |
| Progress/adaptation | `src/app/skills/progress/page.tsx`, dashboard, roadmap | [Progress](../features/progress.md) |
| Tokens/nav/Pami | `src/app/globals.css`, `src/app/layout.tsx`, `src/components/Navigation.tsx`, `src/components/manga/`, `src/components/ui/`, `src/constants/settings.ts` | [Design](../design/system.md) |
| Dictionary / words / ratings | `src/app/page.tsx`, `src/components/WordResult.tsx`, `src/components/Flashcard.tsx`, `src/app/vocabulary/`, `src/app/exercise/`, `src/hooks/useWords.ts` | [Vocabulary](../features/vocabulary.md) |
| Reader/news/cloze | `src/components/reading/`, `src/services/readingStorage.ts`, `src/hooks/useParagraphTranslation.ts`, `src/app/reading/` | [Reading](../features/reading.md) |
| Dictation/history/player | `src/components/listening/dictation/`, `src/app/listening/` | [Listening](../features/listening.md) |
| Roleplay/IPA/opinions/Q&A | `src/components/roleplay/`, `src/components/speaking/`, `src/app/speaking/` | [Speaking](../features/speaking.md) |
| Settings/backup/PWA | `src/components/settings/`, `src/components/InstallPWA.tsx`, `public/sw.js`, `public/manifest.json` | [Settings](../features/settings.md), Skills data |
| Validation/performance | `tests/`, `playwright.config.ts`, `scripts/performance.mjs`, `.github/workflows/quality.yml` | [Validation](VALIDATION.md) |

Target decomposition should stay boundary-oriented: storage/repository, provider/generation, assessment, runner/renderer, progress selectors. Do not copy every prototype function into a giant React page or perform an unrelated full architecture rewrite.

Training: `ExerciseRunner.tsx` / `AudioPlayer.tsx` → learning `generation.ts`, `curated.ts`, `grade.ts`, `repository.ts`; audio lifecycle `usePracticeRecording.ts`, `useTTS.ts`, `SettingsProvider.tsx`. Progress: `progress.ts` / `active-time.ts`; `tests/learning-*.test.ts` exercise pure/IDB/provider boundaries and `tests/e2e/{learning,diagnostic,routes,stress,long-session}.spec.ts` cover production journeys. Long soak is opt-in `LONG_SESSION=1`; use distinct `E2E_OUTPUT_DIR` when runs overlap.
