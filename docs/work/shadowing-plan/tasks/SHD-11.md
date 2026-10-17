# SHD-11 · Audio assessment tùy chọn với evidence thật

Phase: extension. Dependencies: SHD-08. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [extensions.md](../extensions.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/lib/speaking-audio-assessment.ts`
- `src/services/recordingFeedback.ts`

Vị trí mới dự kiến (chưa tồn tại): `src/lib/shadowing/audio-assessment.ts`.

## Thực hiện

1. Evaluate candidate theo tài liệu chính thức ở thời điểm làm, dùng consent/settings/server boundary hiện có; không chọn service trả phí ngầm.
2. Implement adapter/result validation chất lượng, reference/locale/prosody nullable, timeouts/cancel và unavailable fallback.
3. Opt-in UI, minimal actionable feedback; scorer mock chỉ chứng minh integration, teacher/live check riêng.

## Điều kiện đạt

- Không consent/không provider/silence/noise/sample-only/wrong reference không có passing score giả.
- Local adapter verified và phần live/provider/teacher còn thiếu được ghi pending, chỉ accepted khi có evidence thật.

Acceptance IDs: SH-A13.

## Kiểm tra và dừng

- Audio assessment fixtures + consent/error/retry E2E; live scorer và teacher comparison cần điều kiện riêng.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
