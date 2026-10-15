# Quyết định thi hành — không tự suy đoán

## Đã xác định

- Gói đủ 3 mode theo plan bản2, thiết kế Pami hiện tại;18–28 ngày công là ước lượng.
- Local-first, giữ URL/dữ liệu/settings; không push/deploy/merge. Implementation hiện chưa được bắt đầu.
- Single writer; không delegation nếu thiếu ủy quyền hiện tại. Dùng skill đã có khi liên quan; không cài trùng.
- Giữ selected Gemini text model và same-model retries; đánh giá audio/Live có cấu hình riêng. Không fallback model ẩn.
- Phát âm/nhịp không suy ra từ transcript hoặc confidence. Không tự lưu audio dài hạn/đưa vào backup.

## SPK-00/02 phải chốt từ code

| Vấn đề | Mặc định để tiếp tục | Bằng chứng cần |
|---|---|---|
| Nơi lưu attempt/question/draft | Bổ sung tương thích vào storage hiện có; không ép đổiDB | Mẫu schema/version, legacy mapping, failed-save/multi-tab/backup design |
| Retry/next intents | Explicit UI action là nguồn xác định; văn bản thường giữ là câu trả lời | Regression Yes, because…; What do you… không đổi mode |
| Gửi lời thoại và chấm sâu | Lời thoại ngắn trước; chấm sâu theo yêu cầu/cuối đoạn, không thêm một paid request mỗi turn mặc định | Sequence job/version, stale/error/retry behavior và cost baseline |
| Tiến độ/rubric | Task success khác level estimate và audio score | Ví dụ đầu vào/kết quả/unknown cho cả3 mode |

## Quyết định phụ thuộc lựa chọn/điều kiện mới

| Chủ đề | Khi chưa có quyết định | Điều kiện để chọn |
|---|---|---|
| Dịch vụ nhận giọng nói mới | Dùng typed/browser path có label, dựng harness/adapter local | Benchmark giọng Việt/thiết bị, SDK docs/version, tiền/buổi, cấu hình rõ; không lấy sao GitHub làm accuracy |
| Azure hoặc scorer âm thanh khác | Để acoustic unavailable; text feedback vẫn dùng được | Mẫu có đồng ý, audio quality policy, thử scripted/unscripted, đối chiếu người chấm, provider/account/model/region hợp lệ |
| Ngân sách/provider/account mới | Không đăng ký, trả tiền, ghi key hay mở rộng chi phí; phần local tiếp tục | Người dùng quyết định rõ lựa chọn và giới hạn cần thiết. Không yêu cầu họ dán key/cookie vào chat/log |
| Ghi/lưu/truyền audio | Không thu dataset từ lịch sử cũ; lưu audio mặc định tắt | Tách consent xử lý/lưu, thời hạn/xóa/export; fixture tổng hợp hoặc có phép |
| LiveKit/Pipecat/Gemini Live | SPK-X1 deferred | Có task giao riêng, nhu cầu tốt hơn hiện tại, model voice chọn riêng, hạ tầng/token/session/cost/license/device test |

Không tự đặt quyết định “đã duyệt” trong docs. Nếu task được giao thực sự cần một quyết định còn thiếu, hỏi một lần rõ tradeoff và tiếp tục công việc độc lập; không dừng mọi phần chỉ vì chưa có key/provider/thiết bị. Không đổi credential hay quyền browser ngoài phạm vi được giao.

Khi chọn công nghệ: dùng primary docs và kiểm tra license thư viện, model riêng, phiên bản và hoạt động repo. Nguồn đã khảo sát: [research](../roleplay-learning-upgrade-plan/github-research.json); livekit skill71stars là chính chủ nhưng không phải bằng chứng nhiều sao.
