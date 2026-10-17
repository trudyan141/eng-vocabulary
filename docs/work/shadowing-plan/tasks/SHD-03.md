# SHD-03 · Controller phát mẫu và thu đồng thời

Phase: foundation. Dependencies: SHD-00, SHD-01. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [audio-ui-contract.md](../audio-ui-contract.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/hooks/usePracticeRecording.ts`
- `src/hooks/useTTS.ts`
- `src/services/tts/index.ts`
- `src/services/recordingFeedback.ts`
- `src/services/tts/playback-state.ts`

Vị trí mới dự kiến (chưa tồn tại): `src/lib/shadowing/audio-controller.ts`.

## Thực hiện

1. Tách raw capture khỏi ASR bắt buộc, một controller owner phối hợp một mẫu+mic, adapters capability riêng.
2. Actual start/tail/final bytes, stop/hidden/route/scope/mute/rate và stale callbacks có fence; không generic pause phiên học được task khác đã bỏ.
3. Mẫu/bản thu phát lần lượt khi compare; preserve sample identity, codec thực và cleanup tracks/object URLs.

## Điều kiện đạt

- Mẫu còn chạy khi capture shadow; echo vẫn là listen-then-repeat; không phát cue vào bản thu.
- Permission denied/pending, no recognition, silence, recorder error và provider failure có recovery không fake success.

Acceptance IDs: SH-A03, SH-A04.

## Kiểm tra và dừng

- Controller race tests + targeted audio/recording regressions; physical mic matrix external riêng.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
