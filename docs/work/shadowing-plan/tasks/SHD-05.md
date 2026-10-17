# SHD-05 · Workspace Shadowing và các lối vào

Phase: mvp. Dependencies: SHD-02, SHD-03, SHD-04. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [audio-ui-contract.md](../audio-ui-contract.md)
- [scope.md](../scope.md)

## Điểm vào source

- `src/app/practice/page.tsx`
- `src/components/skills/PracticeLevels.tsx`
- `src/components/skills/ExerciseRunner.tsx`
- `src/app/skills/training/page.tsx`
- `src/app/speaking/page.tsx`
- `src/components/practice/PracticeWorkspace.tsx`
- `src/components/ui/LessonAudioPlayer.tsx`
- `src/components/ui/Popup.tsx`
- `src/components/ui/Switch.tsx`

Vị trí mới dự kiến (chưa tồn tại): `src/app/speaking/shadowing/page.tsx`, `src/components/shadowing/`.

## Thực hiện

1. Một workspace/shared core cho topic setup→listen→echo→shadow→compare→summary; không copy Roleplay hoặc persistence runner.
2. Đổi nhãn card có sẵn, link Speaking, validate old/new deep links trước dispatch; origin/back/reload không tạo duplicate session.
3. Primary CTA theo phase, popup settings/tips, visible/hidden script, denied/no-key/sample/error states và local recording availability.

## Điều kiện đạt

- Trọn journey dùng được, không cần ASR/scorer; source mới/cũ mở cùng bài, compare đúng take/reference.
- UI inner screens đáp ứng bốn theme/mobile/desktop/zoom/focus; CSS owner/layer không tranh shared controls.

Acceptance IDs: SH-A01, SH-A03, SH-A04, SH-A08.

## Kiểm tra và dừng

- Focused E2E synthetic + check:css/check theo CSS contract + production UI evidence.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
