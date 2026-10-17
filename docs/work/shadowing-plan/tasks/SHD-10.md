# SHD-10 · Media người thật, timing và A–B

Phase: extension. Dependencies: SHD-08. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [extensions.md](../extensions.md)
- [audio-ui-contract.md](../audio-ui-contract.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/lib/learning/types.ts`
- `src/lib/learning/schema.ts`
- `src/lib/learning/backup.ts`
- `src/lib/cloud/types.ts`

Vị trí mới dự kiến (chưa tồn tại): `src/lib/shadowing/media.ts`, `src/components/shadowing/`.

## Thực hiện

1. Import local audio/video+SRT/VTT, source fingerprint/kind/availability; file/subtitle validation và recovery reselect.
2. Timeline/capability thật cho seek/A–B/rate/loop/capture; word highlight chỉ khi real word timing được validate.
3. Timing/alignment service adapter tùy chọn; không tải video trái nguồn hoặc tự gọi paid service; absence có fallback manual/sentence.

## Điều kiện đạt

- Actual media loop/record và source timestamps hoạt động, missing/invalid/out-of-range inputs không fake ready.
- Media bytes không outbox/backup recordings, scope/reset/reload cleanup đúng; source enum mới được caller hiểu.

Acceptance IDs: SH-A12.

## Kiểm tra và dừng

- Synthetic original media+subtitle fixtures, codec/seek/loop/missing-asset E2E + UI/data regressions.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
