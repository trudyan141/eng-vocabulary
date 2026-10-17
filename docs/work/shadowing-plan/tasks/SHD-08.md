# SHD-08 · Nghiệm thu MVP tích hợp

Phase: mvp. Dependencies: SHD-05, SHD-06, SHD-07. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [validation.md](../validation.md)
- [scope.md](../scope.md)

## Điểm vào source

- `src/components/skills/ExerciseRunner.tsx`
- `src/hooks/useTTS.ts`
- `src/lib/learning/repository.ts`

## Thực hiện

1. Chạy nghiệm thu core end-to-end bằng production build, all inner screens/widths/themes/zoom/keyboard.
2. Kiểm tra seam trên9runners và Roleplay/Dictation/IPA/Settings, audio lifecycle, owner/backup/progress.
3. Cập nhật feature contracts tương ứng runtime đã làm; liệt kê live/device checks thật còn thiếu.

## Điều kiện đạt

- SH-A01…SH-A10 có evidence local đúng input, failures đóng hoặc giữ task dở có bước sửa cụ thể.
- Không gọi full plan done tại đây; extensions09…11 vẫn còn.

Acceptance IDs: SH-A01, SH-A02, SH-A03, SH-A04, SH-A05, SH-A06, SH-A07, SH-A08, SH-A09, SH-A10.

## Kiểm tra và dừng

- npm run check; production build; affected production E2E journeys; native/provider checks tách biệt.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
