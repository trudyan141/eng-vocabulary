# Scope và quyết định sản phẩm

Target từ [plan](../reading-learning-upgrade-plan/task_plan.md), chưa phải tính năng đang chạy.

## Phạm vi bắt buộc

- Route chính `/reading/practice-reading`: truyện và hội thoại; bổ sung lựa chọn **Đọc thư giãn / Luyện đọc hiểu**. `ReadingMode` story/conversation vẫn chỉ định dạng nội dung, không dùng nó cho mục tiêu học.
- Reader dùng chung ở `/reading/today-news` nhận cải thiện chữ/công cụ/bàn phím/dịch theo yêu cầu. Quiz, dấu trang bền vững, cụm từ và thống kê mới trong gói này chỉ gắn với bài generated/curated có story ID ổn định; không tự biến tin tức thành một hệ thống bài học mới.
- Giữ `/reading`, `/reading/today-news`, `/reading/practice-reading`, `/news` và các link/settings cũ. Có thể thêm query `story=<id>&view=read|quiz|summary` trên route practice, không đưa nội dung/private prompt vào URL.
- Giữ chức năng hiện có: lịch sử/xóa/đánh dấu đọc, từ điển/IPA/nghĩa VI, lưu từ, nghe toàn bài/từng đoạn, dịch, điền từ; thay đổi cách tổ chức nhưng không âm thầm xóa chức năng.
- Cả bài cũ và bài mới đều mở lại được; bài cũ không có quiz vẫn đọc được, có thể yêu cầu tạo quiz riêng sau.
- Đợt 1 bổ sung hai bài mẫu nguyên gốc A2 và B1, mỗi bài có truyện ngắn, vocabulary và bộ quiz biên soạn sẵn dùng ở đợt 2. Hiển thị “Bài mẫu”, chỉ lưu khi mở/chọn học; không tự đổ demo vào lịch sử người dùng.

## Quyết định đã chốt để giảm suy đoán

| Chủ đề | Target |
|---|---|
| Default mới | B1, khoảng 3 phút, chủ đề Đời sống, story, leisure; nhớ lựa chọn hợp lệ gần nhất, có thể đổi |
| Chưa biết trình độ | Gợi ý thử A2 ngắn, nhãn “điểm bắt đầu gợi ý”, không tự chạy assessment hoặc đổi profile Skills |
| Yêu cầu tự do | Bộ chọn là thông số quyết định. Không suy đoán cấp/độ dài lần hai; cảnh báo mâu thuẫn mức/thời lượng nhận biết được, người dùng chỉnh lựa chọn. Gửi server thông số rõ |
| Hiểu bài | MCQ có một đáp án, 3 câu A1/A2, 4 câu B1/B2, 5 câu C1/C2; có evidence và giải thích VI |
| Hoàn thành | “Đã đọc xong” do người học chủ động; quiz là kết quả riêng; bỏ quiz không mất trạng thái đọc |
| Trợ giúp | Luôn mở được, không phạt việc dùng dịch. Điểm lần đầu độc lập trợ giúp và điểm sau trợ giúp tách riêng |
| Từ/cụm | Từ đơn dùng Words/flashcards hiện có. Cụm nhiều từ lưu trong Reading, ôn trong Reading; không tạo dictionary entry giả |
| Adaptive | Chỉ gợi ý sau ≥3 phiên quiz đầu tiên không trợ giúp, ở cùng mức, khác bài; không cập nhật CEFR profile/band |
| Pami | Một companion toàn cục; lesson focus chặn idle bubble; tip do người dùng mở; giữ kéo/ẩn/cue opt-in |
| Dữ liệu mới | Additive IndexedDB stores trong `vocabulary-app`; giữ nguyên localStorage story/history cũ, không đổi backend |

Các mức mặc định, số câu và ngưỡng thích ứng là quy tắc sản phẩm v1 để kiểm tra được, không phải kết luận sư phạm. Đọc thư giãn không bắt buộc quiz/timer. Tóm tắt 1–2 ý có thể bằng tiếng Việt, tùy chọn và không tự chấm điểm.

## Ngoài phạm vi

Nhập EPUB/PDF, thư viện ebook lớn, cloud sync/tài khoản, thay news extractor, thi IELTS đầy đủ, AI chat vô hạn, đánh giá band, thay thuật toán flashcard, provider/TTS mới, notifications ngoài app, auto-install repo/skill, redesign toàn app hoặc trộn kết quả vào Skills/Roadmap. Không tạo automation/reminder qua công cụ hệ thống.

## Ranh giới chấp nhận

UI giữ [design system](../../design/system.md). Dữ liệu giữ [invariants](../../data-and-storage.md). Local implementation có thể hoàn tất bằng fixture và production browser; live/device/PWA ghi trạng thái riêng. Cải thiện học tập chỉ là mục tiêu cho đến khi có nghiên cứu/quan sát nhiều phiên phù hợp; không dùng điểm làm lại hoặc số click làm bằng chứng tăng năng lực.
