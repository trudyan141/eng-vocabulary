# SHD-01 · Schema, identity và policy cá nhân hóa

Phase: foundation. Dependencies: SHD-00. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [data-contract.md](../data-contract.md)
- [personalization.md](../personalization.md)

## Điểm vào source

- `src/lib/learning/types.ts`
- `src/lib/learning/schema.ts`
- `src/lib/learning/curriculum.ts`
- `src/lib/learning/diagnostic.ts`

Vị trí mới dự kiến (chưa tồn tại): `src/lib/shadowing/`.

## Thực hiện

1. Thêm schema cộng thêm, legacy adapter và evidence-only validation đúng riêng shadow_master; giữ nguyên union9loại.
2. Implement selector policy-1 và immutable snapshot/source refs; chốt cap records/duration/bytes dựa bounds và spike.
3. Xác định stable IDs cho topic mới/retry/takes; khóa linkage spec/content/checkpoint và ban đầu không đổi DB version nếu không cần.

## Điều kiện đạt

- Old/new/malformed/null cases validated, audio evidence không bị buộc transcript nhưng blank của các bài khác vẫn bị chặn.
- Các profile synthetic cho output đúng policy; không tạo acoustic score hoặc đổi diagnostic band.

Acceptance IDs: SH-A01, SH-A02, SH-A06.

## Kiểm tra và dừng

- Schema/legacy/policy unit; typecheck và affected lint.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
