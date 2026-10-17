# SHD-06 · Assessment → policy → ngày học → thích nghi

Phase: mvp. Dependencies: SHD-01, SHD-02, SHD-04, SHD-05. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [personalization.md](../personalization.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/components/skills/DiagnosticUI.tsx`
- `src/components/skills/LearningUI.tsx`
- `src/lib/learning/diagnostic.ts`
- `src/lib/learning/curriculum.ts`
- `src/lib/learning/progress.ts`
- `src/app/api/skills/roadmap/route.ts`

## Thực hiện

1. Results preview có lý do, source/confidence; tạo course với policy frozen, topic/goal tùy chọn gọn.
2. Giữ56ngày×4blocks×60phút, shadow/sprint15phút, assessment day28/56; generate on open và back đúng ngày.
3. Self-report ba buổi distinct tạo suggestion deterministic, user accept mới revise unopened; retest giữ opened/complete.

## Điều kiện đạt

- Hai profile tạo spec shadow khác phù hợp; missing band/subscore giữ provisional/null.
- Không silent replace roadmap, không objective accuracy cho unscored; apply/dismiss không lặp suggestion/event.

Acceptance IDs: SH-A01, SH-A06.

## Kiểm tra và dừng

- Policy/curriculum/revision unit + results→day→lesson→reload/retest browser fixtures.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
