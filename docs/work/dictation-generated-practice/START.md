# Daily Dictation generated practice — implementation entry

Đã được người dùng duyệt triển khai toàn bộ phạm vi chính trong [kế hoạch](task_plan.md), ngày 17/10/2026. Bắt đầu từ [checkpoint](progress.md), đọc [hợp đồng](contract.md), chỉ mở source theo bước đang làm. Không dùng rebuild ledger hoặc khởi động lại Reading upgrade.

## Các bước bắt buộc

1. Hợp đồng/logic: schema hai nguồn, validation tạo bài, chấm căn chỉnh, kết quả có hỗ trợ, backward-compatible storage/merge/backup và kiểm tra lỗi.
2. Tạo bài: API selected model/key, hủy/deadline/stale, khóa chống tạo trùng cùng spec nếu browser hỗ trợ, staged retry save, hai bài mẫu nguyên bản.
3. Học: TTS từng câu, YouTube regression, nghe lại/tốc độ/lặp, nháp và resume, gợi ý/dịch/transcript, danh sách câu, summary/review.
4. Nghiệm thu: unit/API/storage/backup, production browser cả hai nguồn, CSS/shared checks, bốn theme/sizes/zoom/focus/error/loading; ghi rõ live/device limitations.

Không kết thúc task khi còn bước bắt buộc chưa thực hiện. Lưu log dài trong `.local/dictation-generated-practice/`. Mỗi milestone thay checkpoint hiện tại, không nối nhật ký. Giữ local, không reset dữ liệu/push/deploy/merge.
