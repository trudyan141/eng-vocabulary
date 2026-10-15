# Codex / Antigravity · start here

Project: **CoachMyEnglish**, repository `eng-vocabulary`. User approved the full **Chibi School Club v3 + Pami Kitten** plan on **15/10/2026**. Approval/scope: [task plan](../work/approved-rebuild-v3/task_plan.md). Earlier completed rebuild checkpoints do not describe current acceptance.

## Normal start / resume

1. Confirm cwd is this repository; inspect `git status --short`, branch, HEAD and affected diff. Preserve pre-existing dirty work. Do not inherit Engineer Roadmap rules/tools.
2. Read [current checkpoint](../work/approved-rebuild-v3/progress.md). Then run from repo root:
   ```sh
   node docs/ai/workflow.mjs next
   node docs/ai/workflow.mjs context TASK_ID
   ```
   Replace TASK_ID with the returned ID. `next` is read-only, not a claim. An explicit user task wins over default selection; use `context` for that ID. Do not read all tasks, audit logs or the full product plan.
3. Read only that task's packet section and referenced contracts; locate affected code/callers using `rg`. The context command prints the packet section. Load one skill only when the work needs it.
4. Set this task `in_progress` in the sole tracker [tasks.json](../work/approved-rebuild-v3/tasks.json), set `owner`, and put the exact next operation in the checkpoint. One writer by default; delegation needs current user authorization.
5. Reproduce the boundary failure, implement a working vertical slice, run [risk-selected checks](VALIDATION.md). Keep evidence next to the task; never mark passing from typecheck alone.
6. Before ending/context switch, update tracker evidence and checkpoint. Continue other ready authorized tasks when one test/provider is unavailable; record the exact limit. Never invent a pass.

## Context discipline

Root + this file + checkpoint + selected task/card should stay around 8KB (bytes, not exact tokens). Feature/code reads are additional and scoped. Use headings/line ranges for references, not full inventories. Do not rerun research, install skills, regenerate Pami, or run all tests merely because a session restarted. Reuse evidence only when its input fingerprint and test conditions still match.

If interrupted mid-edit, read changed files and current error before retrying. Record a failed approach once with why it failed; do not run the same attempt three times without new information. No transcript copies, credentials or learner document bodies in checkpoints.

For unrelated future bugs/features: create a named task under `docs/work/`, link only the affected contract, and keep this rebuild's tracker untouched unless the work belongs to it. See [source map](SOURCE-MAP.md).
