# Phạm vi triển khai

Nguồn duy nhất về thiết kế và thứ tự: [plan.md](plan.md), gồm góp ý mới Duolingo/ELSA về độ tươi/viền, giữ Pami và mọi lựa chọn giọng trong Settings. User đã yêu cầu làm; không cần duyệt lại việc local thường lệ. Không delegation/push/deploy/reset.

Hoàn tất khi: shared tokens/typography/actions áp dụng toàn app;3mode có utility icon màu riêng không hộp, objective gọn dùng được keyboard/mobile; Pami derivative từ master; Settings chọn Auto/explicit/preview/missing và cùng thuật toán phát; không thêm voice UI Speaking; production checks+ảnh thật+input hashes và giới hạn thiết bị/provider được ghi.

Tiến độ và thao tác tiếp theo: progress.md. Bằng chứng và thất bại đã giải quyết: findings.md và evidence.json. Không tạo checklist rebuild song song.


## Bổ sung yêu cầu UI ngày 16/10: gọn, đúng theme, giữ vị trí Pami
Gợi ý chat rộng theo nội dung, giới hạn theo màn hình, chữ căn trái và padding vừa đủ; không kéo toàn chiều ngang hay bọc câu ngắn thành nút lớn. Nút phát Reading nằm cạnh dòng đầu. UK/US là nhãn + IPA + loa gọn, không ô nền. Thẻ phát âm tiếng Việt dùng màu theme. Tra từ có nghĩa tiếng Việt riêng, tải lại khi lỗi và lưu vào DB cùng từ, bổ sung từ cũ thiếu nghĩa mà giữ lịch flashcard. Pami không tự né chữ/nút/focus; người dùng đặt đâu giữ đó, chỉ giới hạn mép màn hình. Quy tắc CSS: sửa tại nơi sở hữu, kiểm tra cascade/computed style, không chồng override để vá.

## Follow-up: card copy, old-word update and shared practice controls
Remove screenshot's progress calculation explanations/timezone selector while keeping learning metrics and device-timezone calculation. My Words offers explicit missing Vietnamese notes update, persists missing fields only, reports partial/write failures and keeps reviews. Align VI switch as one accessible inline control. Speaking/Reading use shared flat mode tabs and fixed-square centered submit, removing obsolete CSS; verify mobile/desktop, keyboard, loading/error/reload and existing Speaking/Reading flows.

## CSS ownership audit and visible saved-word IPA
Audit every authored CSS file and JSX important utility; consolidate repeated owners/properties, remove importance escalation, establish explicit defaults/components/state layers and a mandatory guard in npm check. Verify all feature routes/themes/widths and relevant interactions, including Settings track size and Reading tooltip geometry. Saved-word UK/US labels+IPA live directly beneath their own speakers outside expansion. Preserve manual Pami placement and original learning data. One-off local transfer UI was removed after the user's request; it must not remain in the delivered app.
