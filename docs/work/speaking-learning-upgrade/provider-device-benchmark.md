# Đo và nghiệm thu phần cần thiết bị/dịch vụ thật

Hiện trạng: đã dùng provider/model chữ và TTS người học chọn; nhận giọng nói trình duyệt + nhập chữ; không thêm nhà cung cấp, không ghi/lưu audio. Audio adapter có contract/fixture kiểm tra consent, original audio, chất lượng và provenance, chưa nối dịch vụ thật. Không gắn nhãn đạt cho accuracy/phát âm từ mock. Benchmark này là công việc manual tiếp theo, chưa có kết quả người nói thật.

## Cách ghi một lượt

Dùng profile thử nghiệm, câu tổng hợp hoặc mẫu được phép. Không dán key/cookie/nội dung riêng vào bảng/log. Mỗi mẫu có mã riêng; bản chữ/âm thanh nếu cần đối chiếu giữ ngoài repo và chỉ khi đã được phép. Tối thiểu20 mẫu/cấu hình để xem phân bố; p95 chỉ báo khi đủ mẫu và nêu n. Giữ cùng build, prompt, model, độ dài, giọng, thiết bị và mạng giữa trước/sau. Ghi mọi lỗi và lần thử lại, không chỉ lượt thành công.

| Mã mẫu | Mode/cấp độ | Thiết bị/trình duyệt | Môi trường | Engine/model | Từ tham chiếu | Thêm/xóa/thay từ | Cắt từ cuối | Transcript ms | Reply ms | First audio ms | Feedback ms | Lỗi/lần thử | Chi phí/10 phút |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Chưa chạy | | | | | | | | | | | | | |

Công thức WER=(thay+xóa+thêm)/số từ tham chiếu; ghi cả lỗi tên riêng, dấu câu và bản sửa tay riêng. Đo A1 ngập ngừng, B1 đoạn ngắn, B2 ý kiến; người nói giọng Việt khác nhau, yên tĩnh/ồn vừa, Chrome desktop/Android và Safari iPhone thật. Kiểm tra mic denied/no speech, nói tiếp sau sửa chữ, từ cuối khi ngừng giữa ý, mạng mất, tắt màn hình/tab nền, tai nghe/loa. Chi phí từ số request/token/phút và bảng giá dịch vụ tại thời điểm thực hiện; chưa có dữ liệu thì để unavailable.

## Ứng viên / quyết định

- Browser recognition đang dùng: không tự restart; người học kiểm tra chữ. Chưa chứng minh accuracy tốt hơn engine khác.
- Whisper/faster-whisper, VAD hoặc dịch vụ STT khác trong tài liệu nghiên cứu: chỉ ứng viên. Chưa cài/chọn/benchmark; phải chốt runtime, tiền, latency, quyền xử lý trước tích hợp. VAD chỉ nhận vùng có giọng, không quyết định người học nói xong ý.
- Scorer âm thanh: cần chốt nhà cung cấp, scripted/unscripted, locale, chất lượng, ngân sách và quyền xử lý. Không dùng confidence của ASR làm điểm phát âm.
- Realtime gọi thoại SPK-X1 vẫn tùy chọn riêng.

## Chấm đối chiếu

Bộ mẫu cùng nội dung với quan điểm trái chiều, hello/mẫu ngắn, lỗi ngữ pháp, ví dụ lạc đề, gợi ý nhiều/ít, bản chữ sửa tay. Giáo viên chấm ẩn nguồn ít nhất hai lượt theo rubric; đối chiếu bằng chứng, mức đồng thuận và tính ổn định. Không suy CEFR/IELTS từ một câu. Điểm text đáp ứng bài0–4 không phải điểm kỳ thi. Audio scorer chỉ đánh dấu accepted sau đối chiếu âm thanh thật và lỗi chất lượng đã kiểm.

## Hiệu năng hiện có

Workspace tách reply tối đa1024 output tokens khỏi feedback yêu cầu riêng tối đa3072, giữ default10000 của shared caller cũ. Không tự gọi feedback mỗi lượt. Điều hướng Questions là local, không đợi model. TTS dùng shared owner/chunk/cache hiện có, hủy theo phiên. UI ghi thời gian request→reply, request→feedback và bấm nghe→onStart phát thật; không lưu nội dung trong metrics. Chưa có matched live before/after, median/range/p95 hay cost được xác nhận; không quảng bá tốc độ tăng cụ thể.
