# SHD-07 · History, progress và khả năng khôi phục

Phase: mvp. Dependencies: SHD-04, SHD-05, SHD-06. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [data-contract.md](../data-contract.md)
- [audio-ui-contract.md](../audio-ui-contract.md)
- [personalization.md](../personalization.md)

## Điểm vào source

- `src/components/practice/PracticeHistory.tsx`
- `src/components/practice/HistoryControls.tsx`
- `src/components/cloud/AppProgress.tsx`
- `src/lib/cloud/progress.ts`
- `src/lib/cloud/activity-timeline.ts`
- `src/lib/learning/progress.ts`

## Thực hiện

1. History theo DB cursor pagination, continue exact lesson/sentence, missing local asset/recording có nhãn.
2. Map committed shadow activity vào overview/timeline bằng event/source identity chuẩn; active intervals union không double count.
3. Summary phân biệt assisted/skipped/unscored/self-reported; transcript-only không tạo correctness/acoustic mastery.

## Điều kiện đạt

- History/search/filter/load-more/reload hoạt động với ít/nhiều/error records và đúng scope.
- Progress hợp snapshot/attempts, backup/cloud retain metadata+limits; không tự cấp streak/score.

Acceptance IDs: SH-A07, SH-A08, SH-A09.

## Kiểm tra và dừng

- History paging/progress selectors + production browser fixtures with five-row pages and long titles.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
