# Test chặng 1–3

Bản production local: [mở Speaking](http://127.0.0.1:3137/speaking/roleplay). Build `JGjkw5DZdoqcJzkZ7DKVr`. Không cần cài model, ứng dụng hoặc tải bộ WASM AI mới. Gemini vẫn dùng cấu hình hiện có; thiếu key/hết quota thì báo chưa chấm, không tự đổi dịch vụ. Dùng câu luyện không có thông tin riêng tư.

**Thử nhanh trong 5 phút:** vào Roleplay → bắt đầu hội thoại → bấm mic và nói → bấm Dừng → mở **Bản thu** để nghe lại, xem chữ/số đo → chỉnh chữ nếu máy nghe sai → Gửi. Kết thúc buổi để xem góp ý. Thử tương tự với Opinions và Your questions.

Bản thu chat là tạm thời, không được giữ qua reload hoặc chuyển bài. Skills/Shadowing vẫn theo cơ chế lưu bản thu hiện có. Nếu trình duyệt không hỗ trợ nhận chữ, bạn vẫn có thể thu/nghe lại và tự nhập chữ nếu máy hỗ trợ ghi âm.

Mặc định giữ khử vọng/lọc ồn của trình duyệt cho bản thu. Chỉ bật **Thu đối chiếu không lọc vọng và ồn** trong popup để thử một lượt khác; đây không phải chế độ đảm bảo nhận chữ tốt hơn. Cấu hình này có thể không điều khiển luồng nhận chữ riêng của nhà cung cấp trình duyệt.

1. Mở Roleplay, Opinions và Your questions; nói một câu rồi bấm Dừng ngay sau từ cuối. Kiểm tra chữ cuối và bản thu. Thử bấm Gửi trong lúc đang nói; bài phải chờ chốt chữ và không gửi hai lần.
2. Khi đang nhận chữ, đổi con trỏ trước phần chữ đã có; tiếp tục nói. Kiểm tra không mất đuôi/nhân đôi; nếu trình duyệt sửa đoạn trước vị trí mới, app phải nhắc kiểm tra thay vì bỏ chữ mới. Sửa tay rồi kiểm tra callback cũ không ghi đè.
3. Từ chối quyền mic, thử trình duyệt không nhận giọng, ngắt mạng, Escape, chuyển tab/rời bài và vào lại. Chữ đã có vẫn giữ; micro không tự bật hoặc giữ sau khi rời.
4. Mở popup bản thu/số đo. Thử phòng yên, nói nhỏ, gần mic, có quạt, tai nghe/loa ngoài; so thu chuẩn với thu đối chiếu. Số đo không được gọi là điểm phát âm. Dùng nút tải số đo nếu muốn ghi bảng; file không chứa audio/transcript/keys.
5. IPA: nghe mẫu, thu từ, Dừng, nghe lại; đóng khi đang thu/chờ/đang nghe. Copy chỉ nói độ khớp chữ và phần chưa đo âm; điểm cũ vẫn mở được.
6. Skills và Speaking assessment: thu/Dừng rồi kiểm tra/nộp. Không nộp file chưa chốt, không mất chữ cuối hoặc bản ghi do nhấn nhanh; lỗi lưu không được báo đã lưu.
7. Shadowing: nghe, đọc lại, nói cùng mẫu/retell, dừng/rời; kiểm tra file cuối và lịch sử cũ. Loa lọt mic không được gọi là đã xác nhận phát âm; feedback âm thanh vẫn phải bấm đồng ý riêng.
8. Phản hồi cuối buổi: Roleplay theo mục tiêu; Opinions theo quan điểm/lý do; Questions theo đúng câu hỏi AI vừa hỏi. Thử câu ngắn, khác quan điểm, tên riêng và chỉnh chữ nghe sai. Không có điểm âm/fluency/CEFR mới từ chữ.

## Ghi kết quả thiết bị thật

| Thiết bị/browser | Bài/câu luyện giả | Môi trường/chế độ thu | Chữ thiếu/sai/lặp | Có mất cuối bản thu? | Số đo/đợi chốt | Nhận xét |
|---|---|---|---|---|---|---|
| Chưa thử | — | — | — | — | — | Chỉ điền khi thực sự test. |

Chưa có số đo giọng thật nên không kết luận tỷ lệ nghe đúng tăng. Nếu so hai lượt thu khác nhau, ghi rõ; không gọi là cùng audio. Localhost/127.0.0.1/port khác nhau là origin dữ liệu khác nhau; không reset dữ liệu để test. Điện thoại thật cần URL có secure context cho micro; preview HTTP loopback trên máy không tự là link dùng được từ điện thoại.

## Đã kiểm gì và chưa kiểm gì?

Kết quả local: **56/56 E2E đạt** trên build ở đầu file; unit/API vùng ảnh hưởng, typecheck/lint/CSS và production build đã qua. [Bằng chứng và giới hạn](evidence/implementation.json).

Đã có kiểm tra mô phỏng cho Dừng/Gửi chờ chữ cuối và file cuối, hủy/lượt cũ, quyền mic, timeout, caret và lỗi nhận chữ. Kiểm tra UI production dùng Chrome với kích thước mobile/desktop; đây chưa phải Safari iPhone hay Chrome Android thật. Build và kiểm tra API dùng dữ liệu giả, không gửi giọng hay bài học riêng tư lên dịch vụ.

| Tình huống cùng đầu vào mô phỏng | Trước sửa | Sau sửa |
|---|---|---|
| Dừng rồi engine trả thêm từ cuối | Handler đã bị bỏ, chữ cuối không vào nháp | Giữ handler đến end/deadline; Gửi dùng chữ cuối |
| Đổi con trỏ rồi engine sửa prefix | Đoạn mới có thể không cập nhật vì prefix khác | Giữ chữ mới, báo kiểm tra và giữ bản ASR gốc |
| Gửi lúc đang nói | Có thể lấy snapshot trước khi chốt | Đợi chốt chữ/file rồi mới lấy câu trả lời |
| Lỗi dịch vụ ASR | Chưa có trạng thái số đo chung | Báo nhận chữ bị gián đoạn, giữ chữ và bản thu có được |

Đây là kết quả logic với sự kiện giả, không phải tỷ lệ nhận đúng giọng thật. Chưa đo RAM/nóng máy/crash trên điện thoại, độ đúng từng âm hoặc chất lượng chấm Gemini thật. Điền bảng thiết bị ở trên để chọn vòng tối ưu tiếp trong chặng 2; chưa chuyển sang chặng 4.
