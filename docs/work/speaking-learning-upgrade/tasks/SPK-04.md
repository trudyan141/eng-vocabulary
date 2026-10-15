# SPK-04 — Bố cục và thao tác chung cho ba kiểu bài

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-03

**Mục tiêu:** Dễ nhận biết việc tiếp theo và không để chrome giao diện che việc học.

## Đọc đúng phạm vi

[learning-contract.md](../learning-contract.md), [ui-audio-contract.md](../ui-audio-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/components/roleplay/WelcomeScreen.tsx`
- `src/components/roleplay/ChatView.tsx`
- `src/components/roleplay/ChatInput.tsx`
- `src/components/roleplay/Sidebar.tsx`
- `src/components/roleplay/MessageBubble.tsx`
- `src/components/roleplay/ObjectivesPanel.tsx`
- `src/app/speaking/roleplay/page.tsx`

## Thực hiện trong phạm vi

1. Giữ design Pami, theme và routes; history thu gọn đúng cột; composer không fixed tràn sidebar, mobile keyboard/safe area được tính.
2. Tách bối cảnh/role khỏi lời AI; render markdown nhất quán. Nhãn/status/stop/listen/slow/hints có keyboard/focus; không bày mọi bản nâng cao cùng lúc.
3. Bố cục theo mode: Roleplay objectives; Opinions câu hỏi; Questions vị trí/list/direction. Các mức hỗ trợ độc lập với mode nội dung.

## Acceptance bắt buộc

- AC04-1: 320/390/430/768/1280+, keyboard mở,4 theme/system, focus/touch/Pami không che composer/actions.
- AC04-2: loading/error/empty/disabled/offline/denied states hiểu được bằng text; reduced motion/no sound vẫn đủ thông tin.
- AC04-3: task actions/hints và mở history có hành vi thật ở cả3 mode; URL cũ vẫn dùng được.

## Verification và bàn giao

Production screenshot+state theo family, mobile/keyboard/theme và keyboard interaction. Không chọn design system mới hoặc thêm animation vô ích.

Chọn checks: UI, FLOW, AUDIO. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
