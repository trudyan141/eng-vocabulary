# Approved implementation · Chibi School Club v3

**User approved on 15/10/2026** in this chat: “ok duyet plan … lên docs rõ ràng chi tiết để AI codex có thể hoàn thành …”. This records approval of the v3 plan/UI, including Pami Kitten, motion and sound. This turn prepares implementation docs; it does not assert the application has been rebuilt.

## Scope and authority

Approved target: fix assessment → 8-week/56-day roadmap → generated exercise → valid attempt → saved progress → next session; all nine exercise types; every existing page; four themes, generated kitten/avatar, contextual motion/sound; safe local data/backup and measured mobile performance. Detailed product rationale remains in [approved plan](../rebuild-audit-2026-10-15/plan-vi.md); runtime contracts are routed by [START](../../ai/START.md).

When the user asks Codex to implement/continue this approved rebuild, proceed through the ready tasks without asking again for routine UI, additive storage, tests or local source edits. Keep work local on `codex/local-app-rebuild` or preserve the user's newer branch if changed. Preserve dirty work; use scoped edits. Do not push/deploy/merge, reset data, change main, publish, expose secrets or install broad global hooks. No authorization for messaging other chats or delegation is implied.

## Completion, tracking and exclusions

[tasks.json](tasks.json) is the **only task/dependency/status/evidence ledger**. [progress.md](progress.md) is a short resume pointer, not a second checklist. Packet documents hold contracts, not status. Do not add a second TODO/task.md/beads tracker. Existing historical trackers must point here without duplicating live status.

A task is done only with its packet acceptance and [validation evidence](../../ai/VALIDATION.md). Evidence states distinguish unit/integration, mocked browser, live provider, physical device and HTTPS PWA. Mock fixtures make implementation deterministic; they do not prove live Gemini or microphone quality. Missing credentials/devices leave those checks explicitly unverified and do not stop safe local implementation of other ready tasks.

Non-goals: cloud sync/accounts, billing, durable backend generation after all tabs close, certified CEFR/CAT claims, replacement of flashcard scheduling, new agent frameworks or redesigning the approved layout again.

## Fixed decisions

- Root `/` remains Dictionary; Today is `/skills`. Preserve `/news` redirect and misspelled historic `/speaking/ipa-pronounciation` URLs. Preserve `?type=` via explicit standalone adapter.
- Default visual Sunshine; Sakura/Mint palettes plus Night through light/dark/system settings. Pami is the new ivory kitten, never the rejected red panda.
- 60 scheduled minutes/day; 8 weeks × 7 days; no promise that every learner reaches B2 on that schedule. Generate on demand per stable exercise identity, not all 56 days.
- Local-first IndexedDB upgrade is additive; `vocabulary-app` and existing data survive. No success toast before transaction commit.
- npm is the selected lock workflow (existing package-lock/CI/scripts). W0-TOOLCHAIN resolves stale yarn packageManager metadata without regenerating the lockfile unnecessarily.
- No new UI/animation/framework dependency is required. Reuse existing libraries only where useful and budgeted; cues can use Web Audio and atlas poses use CSS.

Next selection is computed by `node docs/ai/workflow.mjs next`; never copy a second ordered status table here.

Numeric selector/adaptation/lease/deadline defaults in contracts are concrete implementation defaults chosen for this approved scope, not claims that the user specified each number. Agents may refine them with measured/tested justification and update the contract/evidence together; routine refinements do not require re-approving the plan.
