# Current checkpoint

Hoàn thành follow-up UI setup17/10/2026 theo ảnh Reading/Roleplay người dùng: header/tabs giữa, trình độ+số câu cùng hàng, textarea chủ đề nền accent với shared44×44 practice-submit/Button, chips+options footer, samples danh sách gọn. Số câu10–30 chọn ngoài; popup chỉ yêu cầu thêm. Không đổi generation/storage/grading/audio/luồng luyện tuần tự. [Plan](task_plan.md), [contract](contract.md), [findings](findings.md), [evidence](evidence.json).

Branch feat/reading-dictation-ui @7a3a69c7f6c85927f12aac5ba4b792486074ba8b. Preserve toàn bộ dirty trước, gồm ReadingSetup/reading-learning.css/docs/work/reading-compact-setup từ công việc khác; chỉ tham khảo, không ghi đè. Source đổi trong follow-up: DictationSetup.tsx, dictation-learning.css và affected E2E/docs. Shared Button/submit owner giữ nguyên. Local-only, không commit/reset/push/deploy/merge/delegation.

Verification: npm run check240 unit/docs/CSS/typecheck/lint đạt trước tinh chỉnh nhỏ cuối; final production Turbopack build/affected lint/typecheck đạt. CSS12files/1204rules/4531declarations, detector0.10 generated+16 history/YouTube/Reading production E2E đạt; sau chỉnh wrapper căn giữa,4 targeted layout/default/error E2E đạt trên final build. Bao phủ5widths×4themes,44×44send, chips/long input, missing key/loading/error/recovery/cancel/spec, popup/focus và CSSzoom2. Đã nhìn ảnh final desktop/mobile. Full acoustic/live provider/native-device/PWA không được chứng nhận. Hashes/command/artifacts ở evidence.

Preview http://127.0.0.1:3184/listening/daily-dictation production .next-dictation-production; giữ origin/data người dùng.3185 fixtures cô lập, dừng sau check. Không đụng3178/Reading3187/dev3001. Logs/ảnh ignored .local/dictation-generated-practice/compact-setup-*. tsconfig bỏ riêng generated .next-dictation-* includes, không còn diff config.

Tiếp theo người dùng reload và xem UI tạo bài. Nếu cần sửa, tiếp tục đúng checkpoint/hash và chạy affected checks; không khởi động lại plan hoặc sửa phần Reading đang dirty. Các follow-up luyện tuần tự trước vẫn giữ: nearest-word hint/suffix mask, không Skip/arrows/jump, cursor transcript riêng, auto-next mặc định true.
