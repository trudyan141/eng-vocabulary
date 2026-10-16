# Agents and skills

`AGENTS.md` is the shared root contract for Codex and compatible Antigravity versions. `.agents/skills/` is the project skill discovery root. Check the client's actual discovery UI; source validation does not prove a second client ran the workflow.

The approved [feature/bug workflow](quy-trinh-lam-viec.md) is required by root `AGENTS.md`. The existing `project-maintenance` skill contains its compact execution steps; trivial edits follow the same principles with a short note and proportionate checks. Do not load the full explanation each turn or install a parallel workflow framework.

Project maintenance is intentionally short: task-local checkpoints, scoped reading, root-cause debugging, relevant checks and honest handoff. It draws on the patterns in [Planning with Files](https://github.com/OthmanAdi/planning-with-files), [Context Engineering](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering) and [Superpowers](https://github.com/obra/superpowers), without enabling their full hook frameworks.

Use existing installed `frontend-design`, `performance`, and `web-design-guidelines` when relevant. Vendored upstream skills and their pinned revisions are listed in `.agents/skill-sources.json`. Each skill keeps references on disk and loads them only when needed.

The project also vendors `systematic-debugging` (reproduce and trace before fixing), `verification-before-completion` (input-matched evidence), `receiving-code-review` (verify feedback), `nodejs-backend-patterns` and `api-design-principles` (existing Next.js handlers). These are project-scoped adaptations, not the full Superpowers framework: no hooks, automatic delegation, worktree/branch lifecycle or external posting. Root privacy/local-only rules take precedence over illustrative upstream examples. See the [engineering quality checkpoint](work/engineering-quality-2026-10-16/progress.md) for installation and audit evidence.

Rules: no blanket read-all-docs requirement, no automatic transcript replay, no global 'current task' overwritten by multiple agents. Never cache credentials in task notes. Keep immutable failure evidence concise; retry only when assumptions or implementation changed.

A resume check asks: what is the goal, what changed, which decisions matter, which checks ran, what remains? Verify these against the current diff before continuing. Measure actual usage when available, otherwise report bytes/read-counts as proxies, not exact tokens.

## Approved v3 start / resume

The user approved v3 on15/10/2026. Root AGENTS→[START](ai/START.md)→[checkpoint](work/approved-rebuild-v3/progress.md)→`node docs/ai/workflow.mjs next`→`context TASK_ID`. The context command prints one task card and its contract/code/check pointers. [tasks.json](work/approved-rebuild-v3/tasks.json) is the sole live status/dependency/evidence ledger; no duplicate task.md, plan checklists, beads or global current-task file. The checkpoint stores the next operation and non-repeatable decisions/failures.

`node docs/ai/workflow.mjs check` validates dependencies, packet references, route coverage and bootstrap size. `fingerprint TASK_ID` hashes selected source/contract inputs for evidence reuse; add caller/fixture/config hashes affecting a check. Update sourcePaths when refactoring moves boundaries. Read only relevant skill rule references; no preemptive loading of complete skill bundles, upstream research or full audit. No global hooks/automatic transcript replay or background agents.

Antigravity: use the same root instructions and `.agents/skills` only if the installed client actually discovers them. Verify discovery in that client and use the same explicit task ID/checkpoint. Do not create competing GEMINI.md rules or claim compatibility from metadata validation alone. Detailed host execution proof remains separate in AGENT-01; no external-client availability is needed for safe Codex local implementation.

The old audit/prototype evidence remains available by reference. No exact token savings or actual cross-host execution is claimed by this documentation. Bytes and scoped read counts are proxies; measure host usage/retries when available.
