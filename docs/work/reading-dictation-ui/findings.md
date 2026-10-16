# Findings

Source mới xác nhận Role dùng SpeakingHistory và speaking-workspace.css: history collapsible search/filter + eight rows/page; active chat không sidebar. Reading/Dictation còn sidebar fixed w72, nhiều hardcoded color utility và nút chỉ hiện hover. Dictation setup có khoảng trống lớn, tab/transcript nhiều primary tiles. Reading đã dynamic import ArticleReader và dùng shared mode-tabs/submit; giữ đường này, không áp dụng snapshot nhánh Speaking cũ.

Root design đã cập nhật: Pami vị trí do người học giữ, không tự relocate; theme bright và plain utilities, shared Switch; ưu tiên source hiện tại hơn đề xuất Pami cũ trong plan. Task này chỉ UI/filter, không RDR-00..09 feature implementation.

## Implementation decisions

- `HistoryControls` là owner JSX/CSS filter/pagination chung cho cả ba feature; xóa các owner `.sp-history-filter*`/pagination cũ, giữ alias class chỉ phục vụ selectors test hiện có. Card metadata Speaking vẫn domain-specific vì speaking modes/attempts/objectives khác Reading/Dictation.
- `PracticeWorkspace` sở hữu shell/desktop rail và drawer; `PracticeHistory` chỉ nhận normalized view rows, không đọc/ghi storage. Callers giữ mọi handler/data contract. Filter là view state trong route, không đổi records/backup.
- `practice-workspace.css` trong app-components sở hữu các bề mặt Reading/Dictation mới; globals tiếp tục sở hữu study-shell/practice-mode-tabs/practice-submit. Modal nâng workspace lên layer50 tạm thời, không relocate Pami.
- Dictation Space/arrow shortcuts bỏ qua cả control/summary/select/drawer để không chiếm thao tác bàn phím. Timer/audio dừng khi chọn saved/new session, transcript load có abort và synchronous busy guard. Reading generation cũng guard/abort khi đổi bài; không đổi provider/schema hay thêm generation persistence.
- Tests cũ cập nhật locator tới hành động mở có tên rõ; không bỏ regression tra từ/dịch/IPA/saved gloss. Mock external providers và fixture storage đều ở browser context cô lập.

## Verification interpretation

Full check:189 unit pass, CSS no duplicate owners/unlayered/importance, docs/typecheck/lint pass. Production52 pass/4 conditional live skipped +4 core journey pass;22 impacted shell/filter/theme cases rerun after last modal-layer adjustment. Final visual script chooses actual Settings palettes/light/dark and reloads routes, not just transient attributes;8 route/theme samples have body/input contrast≥4.5,44px transparent actions, no main overflow. Screenshots inspected on desktop and mobile, including expanded history and active Dictation/Reading. These checks are not real YouTube audio/provider/device acceptance.

Early dev server request on3124 failed EADDRINUSE; existing server was left alone. Its screenshots were investigation only, not source-matched acceptance. A dev test initially matched both app error and Next route announcer; fixed locator scope, actual app error already rendered. An interrupted run during output rebuild is excluded; final production server restarted before acceptance. Next task-output tsconfig include changes were removed after build, config returned byte-for-byte to baseline. No generated files tracked.

## Scroll/video follow-up root cause

User reported Reading could not scroll and Dictation video was too small. Production synthetic long-story repro: workspace height720, main clientHeight=scrollHeight5245, wheel leaves scrollTop0. `.lesson-page { max-width:760px; margin:auto }` from globals wins the equally specific main selector. Auto cross-axis margins prevent flex stretch, main grows to content height while html/body overflow is hidden;760px also shrinks Dictation before its two-column split. Fix at main owner with parent-scoped selector, explicit viewport-bounded height/min-height, margin0/max-widthnone. Dictation receives60/40 desktop columns and stacks below1100px; at1280 viewport video should exceed550×300. Regression covers long story+conversation, actual wheel to last paragraph, independent transcript scrolling and narrow answer reachability. Previous horizontal-only assertions did not prove vertical scroll.
