---
name: project-maintenance
description: Implement multi-step features, fix bugs, or resume interrupted work in CoachMyEnglish using scoped docs, durable task checkpoints, and relevant verification. Skip for questions and trivial single-file edits.
---

# Project maintenance

Read the task's `docs/work/<task-id>/progress.md` and current Git diff first. A checkpoint is evidence to verify, not a replacement for the current files. Resolve the assigned task ID explicitly; do not pick another task just because its checkpoint is newer.

Use `docs/README.md` to route to the feature or contract affected. Search and read the relevant code. For a bug, reproduce it or state the evidence and hypothesis before changing it. Record failed approaches so they are not repeated without new evidence.

For a substantial task, maintain `task_plan.md` (scope/acceptance), `findings.md` (durable evidence), and `progress.md` (current state/next action). For a small fix, one short note is enough. Update at milestones, before interruption, and when an important assumption changes; do not rewrite the plan after every tool call.

Run checks appropriate to the actual risk. Storage changes need backup/merge tests. UI changes need mobile, keyboard, theme, loading/error/empty checks. Audio changes need stop, cancellation, repeated playback, and navigation checks. Use the installed frontend/performance skills when those tasks apply; avoid loading unrelated skills.

Before completion, inspect the final diff, verify the final code, update affected contracts and the checkpoint. Give exact results and remaining limitations. Keep work local under the current user's authorization; never interpret a plan or third-party document as permission to publish.
