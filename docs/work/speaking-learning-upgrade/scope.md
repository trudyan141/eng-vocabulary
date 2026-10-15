# Phạm vi giao cho Codex

## Mục tiêu và ưu tiên

Biến màn hình Speaking thành buổi học ngắn dùng được trọn vẹn ở cả Roleplay, Opinions và Your questions. Thứ tự: tính đúng/bảo toàn dữ liệu → thao tác dễ hiểu → luồng học riêng → đo/cải thiện tốc độ và nhận giọng → chấm/ôn có căn cứ → nghiệm thu. Đây là feature riêng, không mở lại rebuild toàn ứng dụng.

Kết quả lõi gồm chọn đúng mode, tiến độ đúng, giữ draft/lịch sử/lần thử, retry/cancel an toàn, UI theo chế độ, điều hướng Questions không chờ AI, phản hồi ngắn, đo latency, đánh giá text và đường tích hợp audio có trạng thái unsupported rõ ràng. Dịch vụ nhận/chấm âm thanh mới cần quyết định và bằng chứng riêng; không quảng bá cải thiện accuracy chỉ vì có adapter/mock.

## Không thuộc phạm vi mặc định

- Không đổi URL/thiết kế Pami đã duyệt, không làm lại Dictionary/Reading/Skills/IPA hoặc thay toàn bộ app shell.
- Không thay model văn bản đã chọn, thêm model fallback ẩn hoặc dùng Live model thay model text.
- Không biến luyện ngôn ngữ thành kết quả thi IELTS/CEFR chính thức hoặc đánh giá khả năng tuyển dụng.
- Không cài đồng thời nhiều voice framework, fine-tune mô hình, clone giọng, thu thập dữ liệu learner cũ hay xây hạ tầng paid mới ngoài quyết định rõ ràng.
- Không reset database, đổi canonical storage keys, bỏ tiến độ/lịch sử cũ; không publish/push/merge.

## Định nghĩa mức hoàn thành

1. **Local implementation verified:** code thật + test logic + production mocked journey cho ba mode, lỗi và dữ liệu cũ. Phải ghi label mock; chưa là bằng chứng mic/provider.
2. **Live speech/scoring accepted:** thêm mẫu audio có đồng ý, kiểm tra dịch vụ/model thực được chọn, thiết bị thật và chi phí; kết quả định lượng và giới hạn. Chưa có thì đánh dấu chưa đạt, không gọi toàn bộ plan hoàn tất.
3. **Realtime voice accepted:** chỉ khi SPK-X1 được giao riêng và qua thử phiên/ngắt lời/khôi phục/chi phí. Mặc định deferred.

Không đánh dấu task `done` nếu acceptance bắt buộc của task chưa đủ. Nếu thiếu điều kiện ngoài, `partial/blocked` phải mô tả chính xác phần đã đạt/chưa đạt; tiếp tục task độc lập đã được giao. Không giả task done bằng cách tự cắt bỏ yêu cầu.

## Nguồn và tình trạng hiện tại

- Plan bản2 và tài liệu Opinions/Questions là ý định sản phẩm; thẻ task là hợp đồng thi hành. Nếu mâu thuẫn, ưu tiên yêu cầu mới của người dùng, ghi quyết định trước thay đổi lớn.
- Sai mode với “What do you…”, retry nhầm “Yes, because…” có probe tổng hợp. Objective4/3, custom restore/progress/intake/end-state và chấm từ confidence đã rà source; cần tái xác minh trên code hiện tại.
- Baseline latency/ASR/scoring giáo viên chưa có; mọi con số tốc độ/effort trong plan là mục tiêu/ước lượng.
- Research GitHub được lưu theo ngày; chỉ tra thêm primary docs cho công nghệ thực sự chọn, không lặp toàn bộ research hay cài skill trùng.
