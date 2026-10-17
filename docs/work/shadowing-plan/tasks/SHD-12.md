# SHD-12 · Nghiệm thu toàn plan và bàn giao

Phase: final. Dependencies: SHD-09, SHD-10, SHD-11. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [validation.md](../validation.md)
- [scope.md](../scope.md)

## Điểm vào source

- Dùng sourcePaths và hashes trong evidence của các task vừa hợp nhất; không đọc toàn repo.

## Thực hiện

1. Review toàn diff/source contracts, ledger/evidence và ma trận acceptance; không rerun inputs không đổi vô ích.
2. Chạy final integration khi các extensions hợp nhất; kiểm tra no secrets/Blob leakage và UI/audio/data regressions.
3. Đồng bộ docs index/features/checkpoint; handoff phân biệt local verified và accepted/live/device/teacher pending.

## Điều kiện đạt

- SH-A01…SH-A13 có coverage; task nào thiếu implementation hoặc required local acceptance không bị đánh dấu xong.
- Nếu external checks pending: chỉ công bố local scope đã verify, không công bố toàn bộ plan accepted.

Acceptance IDs: SH-A01, SH-A02, SH-A03, SH-A04, SH-A05, SH-A06, SH-A07, SH-A08, SH-A09, SH-A10, SH-A11, SH-A12, SH-A13.

## Kiểm tra và dừng

- Final input-matched check/build/production integration; external acceptance states audited.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
