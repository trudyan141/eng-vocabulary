# Reading learning — local release notes

Bản local giữ theme Pami, lịch sử/lọc dùng chung, URL và dữ liệu cũ. Không push/deploy/merge.

- Setup gọn: chủ đề, mức, thời lượng, dạng bài, một nút tạo. Tùy chọn học và yêu cầu thêm trong popup; hai bài mẫu A2/B1 không cần key.
- Ba bước rõ ràng: đọc → hiểu bài → tổng kết. Cài đặt chữ/mẹo/gợi ý/ghi chú/chi tiết trong popup, giữ nguyên layout chính.
- Dịch và trợ giúp từng đoạn khi đọc thầm; tra từ/cụm, lưu kèm câu gốc, ôn nhẹ từ ngày tiếp theo. Dictionary save vẫn hoạt động khi dịch nghĩa tùy chọn thất bại.
- Câu hỏi có dẫn chứng, đáp án nháp, kết quả lần đầu tách thử lại; báo câu lỗi, không nhận điểm độc lập khi đã dùng trợ giúp hoặc đọc lại.
- Điền từ lấy từ thật trong bài, giữ bản nháp, không trộn điểm đọc hiểu.
- Bookmark/resume, ghi ý chính và đánh giá độ khó. Gợi ý mức dựa ba bài khác nhau đủ điều kiện; người học tự quyết định.
- DB3 thêm stores Reading, giữ Words/Skills/cards và lịch cũ. Backup kiểm tra trước khi ghi, merge idempotent, remap word ID, tombstone chống bài xóa xuất hiện lại.
- Tạo bài chống double submit/hai tab; kết quả đã tạo nhưng lưu lỗi có thể lưu lại mà không gọi AI lần nữa. Audio/VI không tự nhảy đoạn hoặc đánh dấu đọc xong; trạng thái audio nổi không che nút reader.

Xem [manual test](manual-test.md), [ledger](tasks.json) và evidence RDR-09 để phân biệt kiểm tra local với live provider/thiết bị. Chưa xác nhận chất lượng provider thực hoặc chấp nhận trên thiết bị/PWA (RDR-X1).
