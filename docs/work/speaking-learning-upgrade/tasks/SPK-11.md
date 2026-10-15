# SPK-11 — Nghiệm thu tích hợp và bàn giao giới hạn thật

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-08, SPK-10

**Mục tiêu:** Chứng minh toàn hành trình, không gom test rời thành acceptance giả.

## Đọc đúng phạm vi

[scope.md](../scope.md), [data-contract.md](../data-contract.md), [learning-contract.md](../learning-contract.md), [ui-audio-contract.md](../ui-audio-contract.md), [validation.md](../validation.md), [decisions.md](../decisions.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/speaking/roleplay/page.tsx`
- `src/app/api/roleplay/route.ts`
- `src/components/roleplay`
- `src/hooks/useSpeechInput.ts`
- `src/services/tts`
- `tests/e2e`
- `package.json`
- `playwright.config.ts`

## Thực hiện trong phạm vi

1. Chạy risk-selected/full integrated checks trên đúng production build; ba mode từ vào bài đến reload/review và đầy đủ error/interruption.
2. Ghi ma trận localcore/liveASR/audioScorer/physicaldevice/realtime, không đánh đồng. Rà data/privacy/logging/model/settings/routes/theme và shared callers.
3. Cập nhật feature/data contracts theo code cuối, task evidence/fingerprints/checkpoint, cleanup process của mình; báo phầndone/partial/unavailable và nextoperation.

## Acceptance bắt buộc

- AC11-1: npmcheck/build/production journeys đúng inputs; all mandatory acceptance scopes được chứng minh, không dựa build/mock cho live.
- AC11-2: không có mấtdata/false saved/score giả/late overwrite/unknown mode; theme/keyboard/mic cleanup đạt.
- AC11-3: packet cuối hiểu được độc lập; không mark toàn bộdone khi external acceptance trongscope còn thiếu; không push/deploy/merge tự động.

## Verification và bàn giao

Validation matrix là nguồncheck. Reuse bằng chứng chỉ khi inputhash/fixture/environment match; chạy lại vùng thay đổi, không lặp vô hạn các suite đã pass.

Chọn checks: RELEASE, UI, AUDIO, DATA, PERF, ASSESSMENT. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
