# TTS: giọng tự nhiên và độ trễ

**Trạng thái: đã giải quyết một phần; các hướng còn lại pending, làm sau.**
Ngày cập nhật: 17/10/2026. Người dùng đánh giá trải nghiệm hiện tại tạm ổn và chưa thấy các bước tiếp theo phù hợp để triển khai.

## Đã xử lý bằng tối ưu code TTS

- Bỏ trạm trung gian của thư viện Edge, kết nối trực tiếp Microsoft qua API hiện có; đo lại cho thấy độ trễ giảm trong mẫu thử. Không thêm phí API/server.
- Emma được chọn sẵn khi chuyển sang Edge; các loa đọc chữ dùng cấu hình giọng trong Settings, thay vì ưu tiên MP3 từ điển hoặc ép giọng khác. Giữ cache; sửa hủy/quá hạn để tránh phát muộn.
- Roleplay, Opinions và Your questions tự đọc câu mở đầu/phản hồi mới, câu hiện tại khi refresh hoặc mở bài đang luyện từ sidebar history. Bài đã kết thúc không tự đọc.
- Lọc emoji trang trí trước khi gửi TTS, tránh đọc 💬 thành “speech balloon”; giữ nguyên nội dung chat hiển thị và đã lưu.
- Căn giữa khối câu ví dụ với nút loa.

Phần này đã triển khai và kiểm tra **local**. Không đồng nghĩa đã deploy hoặc bảo đảm dịch vụ miễn phí luôn nhanh; lần phát đầu vẫn phụ thuộc mạng/Microsoft. Người dùng mới xác nhận tạm ổn, chưa đóng toàn bộ vấn đề.

## Pending — chưa triển khai

- Thử các provider/free tier khác như Gemini TTS, Azure F0, Cloudflare; kiểm tra lại quota/chi phí khi thực sự mở task.
- Thử model chạy trong trình duyệt hoặc máy/server miễn phí như Kokoro, Pocket TTS và các lựa chọn hosting miễn phí.
- Phát âm thanh khi đang tải; bắt đầu đọc theo câu trước khi AI trả lời xong trong Roleplay.
- Chuẩn bị trước âm thanh Listening/Dictation để giảm khoảng chờ giữa các câu.
- Đo và đánh giá thêm trên mạng/điện thoại thật khi cần cải thiện trải nghiệm tiếp.

**Không tự tiếp tục các mục pending.** Chỉ mở lại khi người dùng yêu cầu hoặc đồng ý đưa mục đó vào phạm vi task. Ràng buộc chi phí vẫn là không mất phí API và server; server chỉ được cân nhắc nếu miễn phí.

## Cách Codex lấy ngữ cảnh khi cần

Đây là ghi chú theo nhu cầu, **không phải tài liệu bắt buộc đọc lúc khởi động**. Task không liên quan TTS thì bỏ qua file này và các tài liệu bên dưới. Khi có task TTS, đọc ghi chú này trước, rồi chỉ mở đúng tài liệu phục vụ phần đang làm:

| Khi cần | Tài liệu |
|---|---|
| Xem số đo, nguyên nhân và cách tối ưu Edge | [Kết quả bước 1](../work/edge-tts-step1/findings.md) |
| Kiểm tra mặc định Emma và cấu hình dùng chung | [Emma](../work/edge-speaking-default/progress.md), [audit các loa](../work/shared-settings-speech/progress.md) |
| Sửa bộ lọc emoji hoặc tự đọc từ history | [Checkpoint hiện tại](../work/speaking-speech-filter-history/progress.md) |
| Mở lại một hướng pending, cần so sánh lựa chọn | [Plan nghiên cứu](../work/free-tts-research-2026-10-17/plan.md) |

Không đọc lại toàn bộ plan/evidence/log chỉ để biết trạng thái. Nguồn Internet và hạn mức trong plan là thông tin tại thời điểm nghiên cứu; cần xác minh lại khi quyết định triển khai. Evidence chi tiết nằm tại task tương ứng; log dài trong `.local/`.
