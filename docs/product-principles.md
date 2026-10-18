# Tiêu chí sản phẩm CoachMyEnglish

**Người dùng chốt ngày 18/10/2026. Áp dụng cho mọi feature, sửa bug và đề xuất tiếp theo.** Tài liệu này thay các yêu cầu cũ nếu chúng biến đánh giá hỗ trợ học thành quy trình thi chứng chỉ hoặc buộc hiển thị báo cáo độ tin cậy.

## Mục tiêu

CoachMyEnglish là **app hỗ trợ học tiếng Anh miễn phí**. Ưu tiên dễ dùng, phản hồi nhanh, kết quả hữu ích và cải thiện độ chính xác trong khả năng của công cụ hiện có. Không đặt mục tiêu chính xác tuyệt đối hay chuẩn thi chứng chỉ làm điều kiện để hoàn thành một tính năng.

## Cách đánh giá và dùng Gemini

- Dùng cách chấm rõ ràng, đơn giản khi đã phù hợp: đáp án của đề, quy tắc sẵn có hoặc công cụ đang dùng. Không xây thêm nhiều tầng chấm phức tạp chỉ để tránh dùng AI.
- Khi những cách đó không có hoặc không đáp ứng việc đánh giá, **bước cuối là gửi Gemini chấm** với đề bài và dữ liệu phù hợp. Với phát âm/Nói cần bản thu thật; transcript có thể hỗ trợ nội dung, không thay âm thanh để đánh giá phát âm. Có thể dùng Gemini trực tiếp nếu đã rõ công cụ hiện có không chấm được tiêu chí cần thiết.
- Chấp nhận điểm, mức và nhận xét do Gemini đưa ra như kết quả hỗ trợ học. Có thể xét nhiều tiêu chí nếu hữu ích, nhưng không bắt buộc có người chấm chuyên môn, bộ dữ liệu hiệu chuẩn hoặc nghiên cứu độ chính xác trước khi đưa tính năng vào dùng.
- Ưu tiên key/model/công cụ đã cấu hình và tránh gọi lặp không cần thiết. Không tự thêm dịch vụ trả phí, đổi model người dùng chọn hoặc mở rộng hạ tầng để đạt độ chính xác mang tính nghiên cứu.

## Kết quả người học nhìn thấy

- Trả **điểm hoặc mức, nhận xét ngắn và gợi ý luyện tiếp** phù hợp tính năng. Nghe/Nói có thể hiển thị riêng để chọn bài học đúng kỹ năng.
- **Không bắt buộc tạo, lưu hay hiển thị trích dẫn, mốc thời gian, báo cáo bằng chứng, độ tin cậy, khoảng mức hoặc diễn giải “chưa chắc chắn/chưa hiệu chuẩn”.** Không biến các phần này thành bước xác nhận, popup hay rào cản trước khi xem kết quả. Chỉ thêm giải thích khi người dùng yêu cầu hoặc giúp sửa một lỗi cụ thể.
- Không ép thêm bài xác minh hoặc kéo dài lượt làm chỉ để đạt độ chắc chắn cao hơn. Các bài luyện thêm có thể được đề xuất gọn như hoạt động học bình thường.
- App có thể dùng đánh giá gần đúng để gợi ý bài học mà không phải nhắc lại lời cảnh báo ở từng màn. Không tuyên bố đó là chứng chỉ chính thức hoặc độ chính xác đã được đo nếu chưa có.

## Xử lý lỗi và chất lượng tối thiểu

- Audio, câu hỏi và đáp án phải khớp; bản thu đúng lượt phải được gửi chấm. Kiểm tra cấu trúc, miền điểm và kết quả gắn đúng bài trước khi hiển thị/lưu. Không bắt API trả thêm hồ sơ bằng chứng chỉ để được coi là thành công.
- Nếu Gemini hoặc cách chấm thật sự thất bại, báo ngắn gọn như “Chưa chấm được, thử lại” hoặc “Thu lại để chấm”; giữ bài để thử lại. Không bịa điểm, lấy điểm mặc định hoặc coi lỗi kỹ thuật là người học làm sai. Không lặp chuỗi fallback vô hạn.
- Quy tắc này giản lược **đánh giá học tập và giao diện**, không bỏ kiểm tra bug, schema, lưu/khôi phục, bảo vệ dữ liệu hoặc bằng chứng kiểm thử nội bộ của kỹ sư theo [quy trình làm việc](quy-trinh-lam-viec.md). Không lưu thêm bản thu/nội dung riêng tư chỉ để làm hồ sơ đánh giá.

Khi lập plan hoặc sửa feature, chọn giải pháp nhỏ nhất đáp ứng mục tiêu học tập; nếu tài liệu cũ đòi thêm thẩm định hoặc cảnh báo không phục vụ người học, áp dụng tiêu chí sản phẩm này và cập nhật đúng tài liệu sở hữu.
