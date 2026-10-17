# SHD-00 · Rebaseline và kiểm chứng khả năng audio

Phase: foundation. Dependencies: none. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [scope.md](../scope.md)
- [audio-ui-contract.md](../audio-ui-contract.md)

## Điểm vào source

- `src/hooks/usePracticeRecording.ts`
- `src/hooks/useTTS.ts`
- `src/components/skills/AudioPlayer.tsx`
- `src/services/tts/index.ts`

## Thực hiện

1. Đọc checkpoint task đang chạm runner/audio/storage; xác nhận diff, runtime, version DB và mọi input đã đổi từ research.
2. Dùng fixture tổng hợp để kiểm tra playback + raw capture, cancellation và capability từng provider; lập spike dưới .local trước khi chọn seam source.
3. Ghi quyết định codec/tail/asset/caps còn cần chốt, capability thực và source ownership. Không viết UI hoàn chỉnh trong spike.

## Điều kiện đạt

- Có baseline hashes, ma trận capability/limits và hướng controller phù hợp với code hiện tại.
- Không ghi đè sentence shuffle, Dictation parity, pagination, origin/sync fixes hoặc source đang dở.

Acceptance IDs: SH-A03, SH-A04.

## Kiểm tra và dừng

- Targeted audio lifecycle probe; mock races riêng và native/device evidence riêng.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
