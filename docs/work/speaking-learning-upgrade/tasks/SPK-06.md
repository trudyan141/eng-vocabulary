# SPK-06 — Your questions: intake, điều hướng, resume và kết buổi

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-04, SPK-02

**Mục tiêu:** Luyện bộ câu hỏi đúng nguyên bản và tiếp tục trọn buổi.

## Đọc đúng phạm vi

[learning-contract.md](../learning-contract.md), [data-contract.md](../data-contract.md), [ui-audio-contract.md](../ui-audio-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/components/roleplay/WelcomeScreen.tsx`
- `src/app/speaking/roleplay/page.tsx`
- `src/components/roleplay/ChatView.tsx`
- `src/components/roleplay/ObjectivesPanel.tsx`
- `src/app/api/roleplay/route.ts`
- `src/types/roleplay.ts`

## Thực hiện trong phạm vi

1. Preview/edit/confirm intake, Enter multiline, numbering/headings/wrapped/multilingual/no? không âm thầm bỏ; câu trùng có ID riêng.
2. Previous/next/skip/retry điều khiển local, không gọiAI để quyết định index; feedback gắn câu/lần dù đang nhìn câu khác.
3. Mỗi câu có trạng thái riêng; final question→end/summary; restore đúng mode/câu/draft/attempt, quick prompts phù hợp. Tùy chọn interview không gộp với guided practice.

## Acceptance bắt buộc

- AC06-1: nhập/sửa/sắp xếp/câu trùng không mất hoặc gộp; chọn custom không bị đoán thành Opinions.
- AC06-2: Câu 3/8/answered/skipped đúng; skip không bị0điểm; pending feedback không biến mất khi chuyển câu; final state rõ.
- AC06-3: paste→preview→answer→retry→skip→back→last→end→reload→review hoạt động; không cóAI vẫn có đường local cólabel, không score giả.

## Verification và bàn giao

Parser/state/navigation/storage tests cần thiết + production E2E full questions journey, delayed responses và legacy reload. Không dùng AI navigation để né state deterministic.

Chọn checks: FLOW, DATA, UI, PROGRESS. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
