# Manual test Reading — bản local

Mở cùng origin đang dùng để giữ dữ liệu cũ: `http://127.0.0.1:3178/reading/practice-reading`. Reload trang sau khi server được cập nhật. Không xóa dữ liệu trình duyệt. Nên Export Data trong Settings trước khi thử import dữ liệu thật.

## 1. Kiểm tra nhanh giao diện

- Trang đầu chỉ chọn chủ đề, trình độ, thời lượng và Truyện/Hội thoại → **Tạo bài đọc**. Mở **Tùy chọn học** nếu muốn luyện đọc hiểu hoặc thêm yêu cầu.
- Thử thu hẹp cửa sổ, điện thoại và zoom 200%. Nội dung dài phải cuộn tới cuối; không tràn ngang hoặc bị cắt nút.
- Trong bài có ba bước **Đọc / Hiểu bài / Tổng kết**. Mở **Hiển thị**, **Mẹo đọc**, trợ giúp, gợi ý câu hỏi và đóng bằng Escape/nút đóng. Bài phía sau không bị đẩy lệch; focus trở về nút mở.
- Thử Sunshine, Sakura, Mint và Dark trong Settings. Pami có thể kéo bằng chuột hoặc di chuyển bằng phím; bật/tắt trong Settings theo ý bạn.

## 2. Đọc và học từ — không cần AI

1. Mở bài mẫu **A Garden for Everyone**, đọc và cuộn hết bài. Bài chỉ thêm vào lịch sử sau khi mở.
2. Sang **Hiểu bài**, trả lời sai một câu rồi **Thử lại câu này**. Tổng kết phải giữ kết quả lần đầu riêng với kết quả sau thử lại.
3. Chọn đáp án nhưng chưa gửi → reload. Đáp án nháp phải còn. Nếu cửa sổ báo chỉ đọc, chọn **Tiếp quản** để tiếp tục.
4. **Gợi ý** là popup. Câu bị báo **chưa hợp lý** phải được loại khỏi số câu tính điểm. Phần chưa hoàn tất không được hiển thị điểm 0% giả.
5. **Điền từ** chỉ ôn từ có trong bài, giữ câu trả lời khi reload; không tự đánh dấu đã đọc hoặc thay điểm hiểu bài.
6. Chỉ **Đã đọc xong** mới đánh dấu hoàn thành. Có thể bỏ dấu và kiểm tra lịch sử cập nhật.

## 3. Dịch, nghe và lưu từ — dùng cấu hình hiện tại

1. Tạo một bài Truyện và một bài Hội thoại theo lựa chọn. Kiểm tra đúng mức/chủ đề, có thể hủy mà không đổi bài đang chọn.
2. Không bật audio: bấm trợ giúp cạnh đoạn → **Dịch đoạn**. Thử tra cụm trong popup, nhập nghĩa đã hiểu và **Lưu cụm và câu gốc**.
3. Bấm một từ → **Study**. Từ điển và IPA hiện có phải đọc được ngay; lưu từ, mở lại trong sổ từ vựng. Nếu dịch nghĩa Việt lỗi, vẫn lưu được dữ liệu từ điển; thông báo phải nói rõ chưa lưu ngữ cảnh ôn.
4. Bật nghe một đoạn, mở/tắt VI khi chưa đọc xong. Audio phải tiếp tục đúng đoạn và chỉ chuyển sau khi đọc xong. Thử pause/resume/stop, đổi bài và rời trang: không còn audio cũ.
5. Tổng kết → **Ôn từ/cụm** → **Xem tất cả mục đã lưu**. Hiện nghĩa/câu gốc, về đúng đoạn, đánh dấu đã ôn. Mục mới đến hạn từ ngày lịch địa phương tiếp theo; flashcards có lịch riêng.

## 4. Kiểm tra tiếp tục học và dữ liệu

- Mở cùng bài ở hai tab: tab thứ hai chỉ đọc; **Tiếp quản** mới cho ghi, tab cũ không được ghi đè đáp án.
- Export Data → import cùng file hai lần trên profile thử riêng: không nhân đôi đáp án, ngữ cảnh, lịch sử hay thay lịch flashcard đã có.
- Xóa một bài trong lịch sử không được xóa Words/cards đã lưu từ bài đó.
- News vẫn mở bài, đọc, dịch, nghe, tra từ và quay lại nguồn bình thường. News không tự tạo phiên quiz Practice Reading.
- Dictation: video đủ lớn, transcript dài cuộn được, nhập/kiểm tra/chuyển đoạn và lọc lịch sử bình thường.

## Giới hạn cần bạn xác nhận

Tự động kiểm tra dùng dữ liệu giả, Chrome desktop/mobile emulation và audio giả lập. Chất lượng bài/câu hỏi/dịch từ model đang chọn, giọng đọc thực, bàn phím điện thoại, thiết bị thật và PWA cần manual test; chúng không được suy ra từ build hoặc mock pass. Ghi lỗi kèm bước thao tác, màn hình/thiết bị và ảnh; không gửi API key hay nội dung riêng tư trong log.
