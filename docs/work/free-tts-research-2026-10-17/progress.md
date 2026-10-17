# Free TTS research · checkpoint 17/10/2026

Mục tiêu: báo cáo dễ hiểu về giọng tự nhiên/nhịp điệu và độ trễ cho Listening/Roleplay, chi phí API/server bằng 0; người dùng cho phép xem xét server miễn phí nhưng yêu cầu chỉ lập plan, chưa triển khai.

Repo/HEAD: `main` / `8df44e42bc0b44116e736db036a87fedd7c69b4a`; working tree sạch lúc bắt đầu. Giữ nguyên HEAD, code, dependency, dữ liệu và server đang có; không commit/push/deploy/delegation.

Đã hoàn thành nghiên cứu và [plan](plan.md). Phát hiện xác nhận: `withEdgeSpeak` của package cài đặt `@hocgin/edge-tts@1.0.30` trỏ sang `bun.hocgin.top/speak` ở cả CJS/ESM. CJS probe bằng fetch giả đạt 4 assertions, 0 network calls, Node24.14.1; thiếu abort signal ở fetch dependency được ghi nhận, chưa sửa. Chưa có đo live để quy nguyên nhân độ chậm cho riêng trạm trung gian/Microsoft.

Đã đối chiếu code: cache/chunk/lookahead trong shared TTS đã tồn tại; API/client nhận đủ từng clip; Dictation chưa chuẩn bị câu kế tiếp; Speaking có SSE chữ nhưng chỉ gọi đọc sau phản hồi hoàn tất. Số đo 15/10 chỉ là lịch sử, không dùng làm bằng chứng latency hiện tại.

Quyết định đề xuất: đo Edge trước; sàng lọc Gemini Flash TTS/Azure F0/Kokoro; Cloudflare tùy quota; Pocket TTS/máy có sẵn hoặc Oracle Always Free nếu cần server. Tách tạo trước Listening với tạo sớm theo câu Roleplay. Không coi gói trial, CPU Spaces mới hay server ngủ là lời hứa miễn phí/mượt lâu dài.

Bằng chứng: [evidence.json](evidence.json); chi tiết probe và log kiểm tra trong `.local/free-tts-research-2026-10-17/` (ignored). `npm run check:docs` pass: 245 docs, workflow check 0 lỗi, 6/6 tests; Node24.14.1/npm11.11.0. `git diff --check` pass; 15 file code/package/dependency đã đọc khớp hash ban đầu, HEAD giữ nguyên. Chỉ thay đổi docs, không cần build/test app.

Giới hạn: chưa cài model, gọi provider mới, dùng key/tài khoản thật, benchmark/live audio/device hoặc đổi cài đặt người học. Không có lỗi runtime được sửa trong task này.

Trạng thái tiếp nối: người dùng đã cho phép tối ưu và đo lại Edge (bước 1). Phần triển khai/đo mới được theo dõi riêng tại [checkpoint Edge](../edge-tts-step1/progress.md) và [kết quả](../edge-tts-step1/findings.md). Các mô tả “chưa sửa/chưa đo” phía trên là phạm vi của nghiên cứu ban đầu, không phải trạng thái code sau bước 1. Những provider/server khác vẫn chưa triển khai.
