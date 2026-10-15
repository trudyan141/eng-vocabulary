# SPK-08 — Nhận giọng nói: fallback, VAD và benchmark lựa chọn

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-03, SPK-07

**Mục tiêu:** Nhận đúng lời, không cắt ý của người ngập ngừng; chọn giải pháp bằng đo.

## Đọc đúng phạm vi

[ui-audio-contract.md](../ui-audio-contract.md), [decisions.md](../decisions.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/hooks/useSpeechInput.ts`
- `src/services/tts/index.ts`
- `src/components/roleplay/ChatInput.tsx`
- `src/constants/settings.ts`
- `src/components/settings/SpeakingModeSettings.tsx`

## Thực hiện trong phạm vi

1. Củng cố browser/typed/review/retry path; bản sửa tay không bị interim ghi đè; VAD nếu thử chỉ nhận voice/silence, không tự kết luận ý đã xong.
2. Chuẩn bị benchmark nhiều cấp độ/giọng Việt/yên-ồn vừa/thiết bị với synthetic hoặc mẫu có phép; thử đối chứng provider/mô hình được phép, không cài nhiều engine.
3. Báo word errors/cutoffs/latency/device tải/pin và cost per 10 min; chỉ chọn tích hợp mới sau quyết định, ghi capability unsupported/partial khi chưa có điều kiện.

## Acceptance bắt buộc

- AC08-1: denied/unsupported/noisy/empty/hesitation/final-word/manual edit→continue không mấtdraft/cắt sớm ngoài policy.
- AC08-2: candidate decision có dữ liệu thực hoặc ghi unavailable; không kết luận accuracy tốt hơn từ stars/mock.
- AC08-3: live improvement được yêu cầu chỉ coi đạt khi có provider+device evidence; thiếu thì task partial, phầnlocal đã đạt vẫn được ghi riêng.

## Verification và bàn giao

Mocks kiểm lifecycle, audio fixture benchmark kiểm engine khi có; physical Safari/Android và người nói thật ghi riêng. Không tự thu audio/đổi permission hay đọc key đã dán.

Chọn checks: AUDIO, PROVIDER, PERF. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
