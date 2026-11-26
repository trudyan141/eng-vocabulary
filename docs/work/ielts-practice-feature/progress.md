# Progress Checkpoint — IELTS Practice & Mock Test Feature

- **Goal:** Implement the 6-phase IELTS Academic 4-skill learning & CD-IELTS mock test system per [task_plan.md](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/docs/work/ielts-practice-feature/task_plan.md).
- **Existing Dirty Work to Preserve:** `src/data/toeic/ets-2024-test-01/part2.ts` (do not revert/touch).
- **Current Phase:** Phase 1 — Data foundation, scoring engine, storage/cloud sync, and `ielts-examiner-grading` skill.
- **Decisions Locked:**
  - IELTS Academic first.
  - Full Mock runs all 4 skills (`Listening → Reading → Writing → Speaking`); Pre-exam allows single-skill mock too.
  - `/ielts` is a 5-Card Dashboard Hub linking to `/ielts/listening`, `/ielts/speaking`, `/ielts/reading`, `/ielts/writing`, and `/ielts/mock`.
  - Beginner-friendly `📖 Format & Mẹo thi` guides included on all 4 skill pages and Pre-exam setup.
- **Next Operation:** Complete Phase 1 files and verify with `tests/ielts-scoring.test.ts`, `tests/ielts-storage.test.ts`, and `npm run typecheck`.
