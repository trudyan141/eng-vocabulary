# Validation và bằng chứng theo task

Tham chiếu [risk matrix](../../ai/VALIDATION.md) và [development](../../development.md). Node24/npm là workflow; không cài dependencies hay regenerate lock nếu không cần. Command dưới đây là hướng dẫn khi được giao triển khai; chưa có test file tương lai nào được giả là tồn tại.

## Docs packet hiện tại

Chỉ `npm run check:docs` và `git diff --check`, cộng kiểm tra JSON/dependency/links của packet. Không build/chạy provider để xác nhận một bộ docs. Không tạo app test/runner chỉ để kiểm tra prose.

## Task implementation

| Risk | Kiểm tra và observable result |
|---|---|
| Mode/flow | Target tests từ case synthetic cụ thể; Questions What do you… vẫn custom, Opinions Yes, because… vẫn là câu trả lời; duplicate/unknown objective không tăng progress |
| DATA | Typecheck + data/backup tests mới cần thiết; isolated legacy→new, repeat migration, corrupt/quota/failed-save/reload/merge/2tabs; vocabulary-app/history/settings nguyên vẹn |
| GENERATION/PROVIDER | Mocks server/client cho selected model, schema,401/403/404/429/5xx/422/timeout/abort; không trả success giả, không log secret/transcript; request/result khóa đúng session/question/attempt/revision |
| UI | Production browser320/390/430/768/1280+, palettes+Night/system, keyboard/focus/labels, safe-area/mobile keyboard; populated/empty/loading/error/disabled; Pami/reduced motion |
| AUDIO | Start/stop/repeat/rate/mute, denied/unsupported, Escape/new/history/route/hidden, lateTTS/restart/auto-submit, no echo recognition; giả lập phải ghi mock |
| ASSESSMENT/PROGRESS | Theo từng mode/attempt; typed và missing audio không có acoustic score; skipped/pending/unavailable tách riêng; evidence-based retry comparison; legacy labels |
| PERF | Baseline/final cùng source/build/model/fixture/network/browser/device; đo thời gian từ submit/end-of-speech đến transcript ready/first reply text/first audio. Cold3runs, phiên đủ dài để xem lượt chậm; median/range/p95 chỉ báo khi đủ mẫu, không tínhp95 từ3 lần |

Lượt Roleplay ngắn, Opinions30–90giây và bộ Questions có ngập ngừng phải được đo riêng. Ngưỡng thử nghiệm của plan (status<200ms, first audio median≤3s/p95≤6s ở profile xác định) chưa là kết quả; baseline quyết định mục tiêu hợp lý, không đổi âm thầm để pass.

## Hành trình tích hợp bắt buộc

- **Roleplay:** tạo bài → typed/speech → gợi ý → lặp objective → đủ mục tiêu → summary → reload/history; unknown objective, error/cancel/đổi buổi trong lúc chờ.
- **Opinions:** câu nhập trực tiếp/chủ đề → Yes, because… → chấm → nói lại giữ hai lần → hỏi sâu → câu khác → summary; cùng chất lượng ngôn ngữ nhưng quan điểm ngược không bị phạt; hints/reload/mạng lỗi.
- **Questions:** paste/multiline/tiêu đề/câu trùng/không? → preview/sửa → câu1 → retry → skip → previous/next tức thì → response muộn → câu cuối → summary → reload đúng chỗ → ôn câu yếu. Không mất phần chưa chấm hoặc progress cũ.
- Mọi mode: typed fallback, denied/unsupported mic, audio kém, submit2lần, quota, tab thứ2, save failure, pending reload, backup/export/import.

## Lệnh và môi trường khi thực hiện

Dùng `npm run typecheck`, target tests/lint theo vùng thay đổi; task tích hợp chạy `npm run check`, `npm run build`, rồi `npm run test:e2e` trên **đúng production build**. Có thể chọn test file đã tồn tại bằng `npm exec playwright test -- <path>`; không liệt kê tên tương lai như đã có. Re-run check đã pass chỉ khi input liên quan đổi hoặc còn unresolved risk.

Dùng output/port riêng có sẵn theo development docs; ghi build mode/ID/env NEXT_DIST_DIR. Không mặc định3001/3101 là build mới. Không dừng server người khác; chỉ cleanup PID/session mình khởi tạo. Nếu build tự thêm tsconfig/next-env, kiểm tra và chỉ hoàn tác thay đổi phát sinh của mình. Không checkout cảfile khi có thay đổi người khác.

Live ASR/scoring cần mẫu có đồng ý, reference transcript, device thật, điều kiện mic/network, word errors/cutoffs/latency/cost. Mock không thay cho live, desktop emulation không thay cho Safari/Android mic. Không có device/provider thì ghi unavailable và task partial theo acceptance; core local vẫn có thể được demo.

## Evidence contract

Mỗi task có compact JSON dưới `evidence/` khi thực hiện; ledger link đúngfile. Trường bắt buộc: taskId/result/checks, date, HEAD+hash affected inputs/dependencies/config/fixtures, runtime/build/model/provider/viewport/network, command+exit/result, acceptance IDs, artifact paths, limits và next action nếu partial. Long logs dưới ignored `.local/speaking-learning-upgrade/<task-id>/`; không chép nội dung học/key vào docs.

`done` chỉ khi mọi acceptance bắt buộc có bằng chứng và prerequisites đã done; không đổi mock thành live trong nhãn. Kết luận tổng hợp phải báo riêng: local core, live recognition, live acoustic grading, physical devices, optional realtime. Không ghi “toàn bộ hoàn thành” khi phần nằm trong phạm vi được giao còn thiếu.
