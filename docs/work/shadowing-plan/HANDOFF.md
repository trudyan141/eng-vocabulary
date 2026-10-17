# Prompt giao cho Codex khi muốn bắt đầu code

Prompt gốc của packet chuẩn bị. User đã giao triển khai local toàn plan ngày17/10/2026; khi tiếp tục hãy đọc START/checkpoint và implementation-evidence.json, không bắt đầu lại SHD-00. External acceptance vẫn tách khỏi local verification.

> Hãy triển khai toàn bộ feature Shadowing theo docs/work/shadowing-plan/START.md. Đọc AGENTS.md, checkpoint và tasks.json, kiểm tra branch/HEAD/dirty diff rồi bắt đầu SHD-00. Làm lần lượt các task đủ dependency, gồm luyện theo chủ đề, cá nhân hóa từ assessment trong lộ trình, persistence/history/progress và các mở rộng đã định nghĩa. Giữ local, không reset dữ liệu/push/deploy/merge. Preserve mọi dirty work và cập nhật evidence/checkpoint trước khi dừng. Chỉ đọc contract/source của task đang làm, không khởi động lại rebuild. Không dừng ở UI mẫu hoặc core thiếu lộ trình. Phần live/device/provider chưa có điều kiện phải ghi rõ pending; tiếp tục phần local độc lập. Không gọi mock là chấm phát âm thật hoặc toàn bộ plan đã accepted.

Giao riêng MVP: thay “toàn bộ feature” bằng “MVP SHD-00…SHD-08”; các task09…12 vẫn giữ trong ledger cho lần tiếp theo. Không cần tạo chat mới để dùng packet.
