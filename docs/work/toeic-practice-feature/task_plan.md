# Task Plan: TOEIC Practice & Real Exam Simulation Feature

## Goal
Implement a complete, realistic TOEIC exam preparation feature into CoachMyEnglish:
1. Pre-built test bank with ETS 2024 Test 01 (all 200 questions, audio, images, transcripts, Vietnamese translations, and explanations).
2. Realistic Computer-based Exam Room (120-minute countdown, audio player, Split-Screen reading for Part 6 & 7, 200-question answer sheet palette with flag review).
3. Scaled scoring algorithm based on official ETS conversion table (10 - 990 points).
4. Auto-save & cloud sync: local storage for guest, automatic Supabase cloud sync for Google-authenticated users, and seamless guest adoption.
5. New dedicated page in "Khám phá thêm" sidebar (`/toeic`) with test library, part practice, and result review with vocabulary save integration.

## Files & Components
- `src/types/toeic.ts`
- `src/lib/toeic/scoring.ts`
- `src/lib/toeic/storage.ts`
- `src/data/toeic/ets-2024-test-01.ts` (and manifest)
- `src/components/Navigation.tsx`
- `src/components/toeic/toeic.css`
- `src/app/toeic/page.tsx`
- `src/app/toeic/[testId]/page.tsx`
- `src/app/toeic/[testId]/exam/page.tsx`
- `src/app/toeic/[testId]/result/[attemptId]/page.tsx`
- `tests/toeic-scoring.test.ts`
- `tests/toeic-storage.test.ts`

## Acceptance Criteria
- [ ] Navigation includes "Luyện thi TOEIC" in secondary list with `GraduationCap` icon.
- [ ] `/toeic` displays test library, statistics, and part selection.
- [ ] `/toeic/[testId]/exam` provides full-screen focused exam room with real-time countdown, question palette, audio player, split-screen for Part 6 & 7.
- [ ] Progress auto-saves: guest to localStorage, logged-in to cloud via `learningStorage`.
- [ ] Submission grades according to official ETS conversion table.
- [ ] Result page shows score breakdown, transcript with highlights, explanations, and allows saving words to `/vocabulary/my-words`.
- [ ] `npm run check:css`, `npm run typecheck`, and unit tests pass.
