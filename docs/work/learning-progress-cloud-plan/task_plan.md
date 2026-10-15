# Phạm vi khảo sát và lập kế hoạch

Ngày 16/10/2026, người dùng yêu cầu kiểm tra toàn bộ hoạt động học, đề xuất đăng nhập Google để học tiếp trên nhiều thiết bị, lưu tiến trình từng phần và đánh giá/cổ vũ tiến bộ. Ảnh đính kèm là tham chiếu màn hình Progress, không phải chỉ dẫn triển khai.

Task ID: `learning-progress-cloud-plan`. Chỉ khảo sát và lập kế hoạch; chưa triển khai tính năng, cài package, tạo dịch vụ cloud hay thay dữ liệu người học. Không thay ledger rebuild đã có; không giao việc cho agent khác.

Điều kiện hoàn tất:

- Xác nhận repo/branch/HEAD/diff; giữ toàn bộ thay đổi có sẵn.
- Đối chiếu code thực tế của news, generated story/conversation, cloze, dictation, roleplay, opinions, questions, dictionary/collection, flashcards, word writing, IPA và Skills.
- Phân biệt dữ liệu đã lưu, phần thiếu, khả năng khôi phục và độ tin cậy của đánh giá.
- Có đề xuất identity/backend, schema chung, migration/backup, sync/conflict/offline/account switching và bảo vệ credentials.
- Có quy tắc đo tiến bộ, ví dụ cổ vũ có bằng chứng, giai đoạn triển khai, file liên quan và acceptance cụ thể.
- Lưu nguồn/hashes/giới hạn kiểm chứng, chạy kiểm tra docs, cập nhật checkpoint.

Hợp đồng liên quan: [storage](../../data-and-storage.md), [progress](../../features/progress.md), [Skills data](../../features/skills-data.md), [validation](../../ai/VALIDATION.md), [design](../../design/system.md). Code hiện tại có IDB v2; một số docs còn mô tả v1/target, phải ưu tiên code và kiểm tra runtime trước migration.
