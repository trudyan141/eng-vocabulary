# SPK-X1 — Tùy chọn: prototype hội thoại như cuộc gọi

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-11

**Mục tiêu:** Chỉ làm khi người dùng giao riêng phần realtime sau gói lõi.

## Đọc đúng phạm vi

[scope.md](../scope.md), [ui-audio-contract.md](../ui-audio-contract.md), [data-contract.md](../data-contract.md), [decisions.md](../decisions.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/speaking/roleplay/page.tsx`
- `src/hooks/useSpeechInput.ts`
- `src/services/tts/index.ts`
- `src/constants/settings.ts`

## Thực hiện trong phạm vi

1. Chọn một hướng LiveKit/Pipecat/Gemini Live theo nhu cầu, provider/modelvoice chọn riêng, token/session/quota/cost/security/license rõ.
2. Prototype ngắt lời/turntaking/reconnect/chất lượng và độ trễ so với core; không thay modeltext ngầm, không ép3 mode dùng chế độ gọi.
3. Không productionharden/deploy/cài cloud/đổi quyền hay tiêu ngân sách mới từ task deferred; cần phạm vi quyết định tương ứng.

## Acceptance bắt buộc

- ACX1-1: có lệnh giao riêng và decisions được chốt; nếu chưa có giữ deferred.
- ACX1-2: so sánh latency/accuracy/cost/device với baseline và chứng minh lợi ích, cancellation/resumption không lặp nội dung.
- ACX1-3: nêu rõ prototype vs production, không gọi một lầncall thành accepted speech/scoring.

## Verification và bàn giao

Live/device/network session tests khi được phép; provider mocks chỉ giúp kiểm logic. Không tự bắt đầu chỉ vì các task core đã xong.

Chọn checks: AUDIO, PROVIDER, PERF, FLOW. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
