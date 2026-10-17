# Progress / adaptation · approved target

`/skills/progress` now includes an app-wide overview/timeline/Học tiếp above the existing Skills detail. It derives saved Reading, News, Dictation, Speaking, writing and flashcard/pronunciation events. Active intervals are unioned across sources/devices; ratings remain self-assessments and manual news read marks do not create exercise completion/streaks. No historical time/attempts are invented from legacy snapshots; unsupported acoustic scores remain null. The overview defaults to seven local calendar days, with30-day/all-time filters; streak and saved-word inventory remain all-time. App milestones are deterministic derived awards with ruleVersion/evidence IDs (first complete exercise, five distinct writing words with successful grammar/target-token checks before seeing a correction (not a semantic mastery score), five qualified study days); replay does not award twice. `app-progress-1` is separate from the existing Skills rule below. [Implementation/evidence](../work/learning-cloud-sync/progress.md); live cloud/device setup remains manual.

The recent activity timeline reads five records per DB cursor page. “Tải thêm 5 hoạt động” appends the next page; period/feature changes reset to the newest five. A local derived index is backfilled once and refreshed incrementally; summary metrics are separate. There is no history deletion or retention cap. [Current implementation/evidence](../work/practice-refinement/progress.md).

Source of truth: committed attempts, activity events, assessment/profile snapshots and roadmap revisions in [Skills data](skills-data.md). Derived counters may be cached with source version, never independently authoritative. New profile has zero real active time/no streak/no badges; missing measurement renders an explained empty state.

## Deterministic selectors

- Active minutes = sum non-overlapping accepted active intervals, excluding pause/background/idle/provider wait; round for display only. Preserve raw milliseconds. Completion event replay/double-tab is deduplicated by attempt identity.
- Valid studied day = ≥5 min accepted active practice OR one completed non-skipped exercise; compute dates in the browser timezone shown in the app-wide overview (events retain absolute timestamps). Consecutive qualified local dates define streak; today not yet qualified does not prematurely erase yesterday's streak. Changing browser timezone rederives from timestamps under displayed preference; explain if counts change, never mutate historical timestamps.
- Accuracy = correct/scorable objective answers with numerator/denominator. Assisted/skipped and unscored speaking are shown separately, not quietly counted correct. Word-use metric needs validated contextual use, not every mentioned substring.
- Before/after chart compares two actual finalized comparable assessment versions. With one assessment show “chưa đủ hai lần”; incomparable rubric/bank versions explain limit. Do not invent reading/writing axes.
- Initial badge rules: first committed completed exercise; five distinct saved words used correctly in accepted context; five qualified study days. Each badge stores ruleVersion/evidence IDs; repeated projection creates no duplicate award. Never seeded 14-day streak/12.5 hours.

## Adaptation v1

After 3 completed valid daily sessions, review last up-to 10 scorable objective attempts per subskill (minimum 5 unassisted items). Suggest at most one difficulty band change: ≥85% correct and hint use≤20% suggests up; <60% suggests down; otherwise hold. Speaking without comparable validated metrics and tags with insufficient evidence remain unchanged. Version these thresholds, record reason/numerator/coverage; they are initial product heuristics, not research-validated CEFR progression.

Suggestion is visible and user accepts before changing upcoming work. Create new revision for unstarted specs only; current/completed content and attempts stay attached to prior revision. Retest can propose a new revision but does not silently replace active plan/targets. No automatic regenerate of all weeks; changed metadata still totals60planned minutes/day and covers56 days.

Proof: fresh empty profile, exact-event replay, timezone midnight/DST boundaries, assisted/skipped denominators, two genuine snapshots, badge evidence/dedupe, insufficient-data hold, adaptation bounded shift and interrupted exercise preserved. Display model output as suggestion, never a guaranteed B2 result.

## Shadowing evidence · 17/10/2026
Shadowing uses existing Skills attempt/activity identities and interval union. Self-reported, recorded, skipped and optional retell evidence remain labeled; unscored shadowing is excluded from objective accuracy. Timeline labels new shadow evidence as Shadowing, with the original exercise deep link. Cursor-paged Shadowing history reads at most five displayed exercise records per page and refreshes after new sessions. Suggestion batches retain source attempt IDs; repeating a completion or import does not add another event.
