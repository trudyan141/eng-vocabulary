# SPK-05 — Opinions: trả lời, nói lại và thảo luận có hướng dẫn

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-04

**Mục tiêu:** Opinions có luồng học đúng mục đích thay vì tự hỏi retry mãi.

## Đọc đúng phạm vi

[learning-contract.md](../learning-contract.md), [data-contract.md](../data-contract.md), [ui-audio-contract.md](../ui-audio-contract.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/api/roleplay/route.ts`
- `src/app/speaking/roleplay/page.tsx`
- `src/components/roleplay/WelcomeScreen.tsx`
- `src/components/roleplay/ChatView.tsx`
- `src/components/roleplay/ChatInput.tsx`
- `src/lib/roleplay-response-schema.ts`

## Thực hiện trong phạm vi

1. Giữ câu nhập trực tiếp hoặc chủ đề được chọn; root question/follow-up/current attempt không lẫn nhau.
2. Hành động Nói lại/Hỏi sâu/Câu khác/Kết buổi rõ, prompt và schema dùng lịch sử đã khóa đúng phạm vi; More hints có ngữ cảnh Opinions.
3. Khung ý–lý do–ví dụ theo cấp độ; một góp ý, giữ các lần thử; bản viết lại giữ ý; thảo luận là lựa chọn riêng.

## Acceptance bắt buộc

- AC05-1: Yes, because… nhận feedback; retry button giữ các lần; hỏi sâu dựa câu trước, đổi câu không tiếp tục grading cũ.
- AC05-2: đối lập quan điểm nhưng chất lượng tương đương không bị chấm theo lập trường; mẫu ngắn/thiếu dữ liệu có giới hạn.
- AC05-3: full journey create→answer→retry→followup→next→summary→reload, hints/error/late response an toàn.

## Verification và bàn giao

Prompt/schema + mode-specific fixtures, production E2E cả typed và speech mock. Không coi một API 200 là đánh giá giáo dục đúng.

Chọn checks: FLOW, ASSESSMENT, PROVIDER, UI. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
