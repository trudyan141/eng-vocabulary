# Test IPA: thu → tự dừng → chấm → lưu tiến độ

[Mở bản thử mới cổng3145](http://127.0.0.1:3145/speaking/ipa-pronounciation/monophthongs/i-sit) · Build `mnxgrVZdtlrW0aCWGgawd`. Không dùng preview cũ3143 để kiểm tra lần sửa này.

1. Đăng nhập tài khoản cần lưu, chọn Gemini key/model hiện có trong Cài đặt. Nếu chưa đăng nhập thì tiến độ thuộc chế độ khách.
2. Vào IPA → chọn từ → **icon micro** (tooltip Thu và chấm) → đọc một từ → ngừng nói. Mic tự dừng sau khoảng một giây yên và app tự gửi bản thu tới Gemini. Nếu phòng ồn không tự dừng được, bấm **icon vuông Dừng**; tối đa10giây.
3. Xem điểm luyện tập và một cách luyện lại. Dưới50đỏ,50–80cam,trên80xanh. Đây là điểm AI ước lượng từ audio, không phải xác suất phát âm đúng. Không có chữ ASR vẫn chấm được.
4. Chờ chấm xong, đóng cửa sổ; không còn dòng xác nhận lưu dài trên màn hình. Thanh dưới đúng từ phải đổi theo điểm và còn sau reload/mở lại cùng account. Điểm ở thẻ âm là trung bình các từ đã được chấm, không phải phần trăm hoàn thành tất cả từ.
5. Nói quá nhỏ/không nói: Gemini có thể báo **Chưa nghe đủ rõ**, không tạo điểm0 hoặc xóa kết quả tốt trước. Kết quả cũ trước lần sửa này có nhãn **Chữ cũ**.
6. Thử mất mạng/quota: bản thu còn để bấm thử chấm lại. Lưu thất bại: bấm **Thử lưu lại**, không ghi âm hoặc gọi AI lại. Không được báo đã lưu khi chưa thành công.
7. Nếu file thu rỗng, phải hiện **Chưa có bản thu để chấm. Hãy thu lại.**, không gửi Gemini.
8. Đóng khi đang thu/chấm, chuyển tab hoặc sang từ khác. Mic phải tắt; kết quả cũ không nhảy sang từ mới. Nút **icon sóng âm Bản thu** vẫn cho nghe lại và xem số đo, không đổ các số đo ra màn chính.

Thao tác Thu và chấm đồng nghĩa gửi audio tới Google sau khi bạn đọc xong. Dùng hạn mức key hiện có; app không biết key đang free-tier hay đã bật thanh toán, không tự đổi model/dịch vụ. Nếu model không nhận audio, hiện lỗi để sửa Cài đặt, không tạo điểm giả.

Tiến độ được lưu cục bộ theo tài khoản và đưa vào hàng đồng bộ; chỉ khi cloud/đăng nhập/kết nối đúng mới sang thiết bị khác. Bản thu không đi vào tiến độ/outbox, không tự lưu lâu dài. Localhost ở cổng khác là origin dữ liệu riêng; điện thoại cần secure context để thu micro.

Ba icon loa/micro/sóng âm phải ở cùng một hàng cả trên mobile và zoom200%; có tooltip và tên cho trình đọc màn hình. Hai đoạn thông báo lưu/giới thiệu Gemini không hiện trên màn chính; lỗi lưu vẫn phải hiện để thử lại.
