# Progress Checkpoint — IELTS Expansion Roadmap & Mistake Book (Đợt 2)

- **Goal:** Build Beginner Zero-to-Band Roadmap (`/ielts/roadmap` + 10-set / 120-question random Placement Bank + Stage 0 IPA/Grammar/Vocab), Smart Mistake Book (`/ielts/mistakes`), Paraphrase Gym, Personal Story Vault, Simon Cheat Sheets, and Weakness Radar.
- **Existing Dirty Work to Preserve:** `src/data/toeic/ets-2024-test-01/part2.ts` (untouched).
- **Delivered:**
  - `src/types/ielts.ts`, `src/lib/cloud/types.ts`, `src/lib/ielts/roadmap-storage.ts`, `src/lib/ielts/mistakes.ts`, `src/lib/ielts/vocab-bridge.ts`
  - `src/data/ielts/placement-sets-a.ts`, `src/data/ielts/placement-sets-b.ts`, `src/data/ielts/placement-bank.ts` (10 sets x 12 questions = 120 unique questions)
  - `src/data/ielts/roadmap.ts`, `src/data/ielts/paraphrases.ts`, `src/data/ielts/cheat-sheets.ts`
  - `src/app/ielts/roadmap/page.tsx`, `src/app/ielts/mistakes/page.tsx`
  - `src/components/ielts/ParaphraseGym.tsx`, `src/components/ielts/IeltsCheatSheetModal.tsx`, `src/components/ielts/SpeakingStudio.tsx`, `src/components/ielts/IeltsDashboard.tsx`
  - Auto mistake capture wired into `src/app/ielts/reading/page.tsx`, `src/app/ielts/listening/page.tsx`, `src/app/ielts/mock/[testId]/exam/page.tsx`
  - `tests/ielts-roadmap-mistakes.test.ts`
