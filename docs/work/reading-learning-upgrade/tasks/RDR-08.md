# RDR-08 — Tiến bộ và gợi ý bài tiếp

Phụ thuộc RDR-07. Đọc learning L8, data sessions/activity/merge, UI summary và validation PROGRESS.

## Kết quả

Reading progress gọn trong Workspace/Summary hoặc view cùng route, derive từ committed sessions. Active-time categories, review status và recommendation có giải thích; lựa chọn người dùng mới đổi spec.

## Acceptance

- **AC08-1:** Event replay/double import/reload derive cùng stats; bài distinct khác session; legacy/no quiz/incomplete/help/repeat không nhận điểm độc lập giả.
- **AC08-2:** Visible/idle60s/pause/hidden/audio/aid/quiz/switch route/takeover/two-tab interval union không double count; flush/failed save honest; không backfill thời gian mất hoặc WPM suy đoán.
- **AC08-3:** Boundary <3 eligible, 60/80%, missing self-rating, A1/C2, repeated story/help/assisted/ambiguous report theo L8 deterministic; UI giải thích, change level chỉ khi accept, không update Skills profile hoặc tự gọi generation.
- **AC08-4:** Calendar next-day/locale/timezone/ties và no-data/loading/error UI có checks; không global dashboard scope creep hoặc fabricated chart/streak/band.

Checks PROGRESS/DATA/UI: reading-progress unit replay + fake clock + production resume/takeover; affected fixture hashes. Evidence `evidence/RDR-08.json`.
