# SPK-03 — Quản lý request, bản nháp, mic và playback chung

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-02

**Mục tiêu:** Ngăn thao tác trùng, kết quả muộn, microphone/audio tự khởi động sai phiên.

## Đọc đúng phạm vi

[data-contract.md](../data-contract.md), [ui-audio-contract.md](../ui-audio-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/speaking/roleplay/page.tsx`
- `src/hooks/useSpeechInput.ts`
- `src/services/tts/index.ts`
- `src/app/api/tts/edge/route.ts`
- `src/constants/settings.ts`
- `src/components/settings/SpeakingModeSettings.tsx`
- `tests/audio-lifecycle.test.ts`
- `tests/e2e/audio.spec.ts`

## Thực hiện trong phạm vi

1. Mỗi job gắn session/question/attempt/revision, abort/invalidate khi context không còn đúng; giữ input khi gửi lỗi và retry không tạo lượt trùng.
2. Một audio/mic/timer owner, press-to-talk default; rảnh tay opt-in; dừng/nghe lại/hủy/ngầm ẩn theo contract.
3. Dọn restart/auto-submit/late synthesis; unsupported/denied/track-ended typed fallback rõ. Bỏ log transcript/TTS snippet, không thêm provider payload dumps.

## Acceptance bắt buộc

- AC03-1: double-submit, loadHistory/newSession/next/mode/route/hidden trong lúc chờ không tự ghi đè, gửi hoặc phát lại.
- AC03-2: mic không tự bật sau TTS fail hoặc qua nhánh auto-speak OFF; loa không thành user transcript.
- AC03-3: stop/Escape/cancel/denied/late event giữ draft, không loop; log chỉ metadata an toàn.

## Verification và bàn giao

Meaningful fake audio/timer/network tests + production browser interruption cases. Device acceptance cần ghi riêng; không dùng mic profile cá nhân tự động.

Chọn checks: GENERATION, AUDIO, FLOW. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
