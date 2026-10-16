---
name: project-maintenance
description: Implement multi-step features, fix bugs, or resume interrupted work in CoachMyEnglish using scoped docs, durable task checkpoints, and relevant verification. Skip for questions and trivial single-file edits.
---

# Project maintenance

Apply the repo's approved [feature/bug workflow](../../../docs/quy-trinh-lam-viec.md). This skill is the compact execution guide; open the Vietnamese explanation only when detail is needed. Root rules and the user's current scope take precedence.

1. Confirm repo, branch/HEAD and dirty diff; preserve existing work. Resolve the explicitly assigned task, read its current `docs/work/<task-id>/progress.md`, and verify it against actual files. Create a named checkpoint if absent. For rebuild work use its existing sole ledger, never create a competing checklist.
2. Define observable acceptance. Route through `docs/README.md`; use `rg` to read only affected contracts, code/callers and needed skill references. For bugs, reproduce and trace the cause before editing; record the hypothesis and failed approaches. Add a failing behavioral regression for risky behavior; do not add tests that mirror implementation or low-impact reversible edits.
3. Fix the owning shared component/service with the smallest sufficient change. Avoid unrelated refactors, duplicate variants, dependencies or skill installation without a demonstrated need.
4. Select checks from `docs/ai/VALIDATION.md`: focused checks first, then required integration/build/browser checks. UI includes CSS ownership, responsive/theme/focus/error states; audio includes stop/repeat/mic/hidden/navigation/late responses; storage includes failure/migration/reload/backup. Run only applicable rows. Reuse evidence only while affected input hashes, runtime and fixtures match; rerun impacted checks after changes, not everything after every edit.
5. Inspect final diff and Git hygiene: generated builds use ignored `.next-<task>`, logs/screenshots/traces go in `.local/<task>/`; source/tests/contracts stay visible. Update affected contracts and record commands/results, input hashes and limits. Mock/build success does not prove live-provider/device behavior. Keep work local; this workflow grants no publication or delegation authority.

Keep one short **current** checkpoint with goal, branch/HEAD, existing work to preserve, decisions/cause, relevant files, evidence validity, remaining failure and exact next operation. Replace stale current state instead of appending a transcript. For substantial work keep `task_plan.md` for scope/acceptance and `findings.md` for durable conclusions; small fixes need one short note. Link evidence instead of copying logs or contracts. Update at milestones and before interruption/end, not after every tool call. On resume read the checkpoint and verify inputs; do not restart research or tests without a reason.
