# Pami sidebar stacking · 2026-10-15

Complete locally on main starting HEAD877710d8fe9739d23f3191cbd569e86760d965fc. Source confirmed floating layer35 < desktop sidebar40, matching user's screenshot. Changed only floating layer to45, above sidebar while retaining50+ overlay ordering. Existing CSS source-scan fix preserved.

Validation: shared npm run check passed (102 tests), production webpack build passed. Desktop browser elementFromPoint hit-test confirms the menu button receives clicks at coordinates overlapping the sidebar; actual click on its left side succeeds. Screenshot visually reviewed: .local/pami-stacking/menu-over-sidebar.png. Existing drag/keyboard/resize/hide tests pass on desktop + mobile. Initial fixture y=.4 caused automatic collision avoidance to relocate Pami to the right, so it did not exercise overlap; corrected to y=.23, final stacking test1/1 passed. No app change was needed after that fixture correction.

Evidence: evidence.json. Owned preview3120 remains for user review. Physical mobile/production deployment not claimed. Next: include the local revision in user's next deployment and verify the same overlapping menu on production.
