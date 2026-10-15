# SPK-07 — Tách phản hồi nhanh khỏi góp ý dài, đo độ trễ

Trạng thái/owner/evidence xem duy nhất trong [tasks.json](../tasks.json). Không triển khai chỉ vì thẻ này tồn tại.

**Phụ thuộc:** SPK-03, SPK-05, SPK-06

**Mục tiêu:** Giảm thời gian chờ theo baseline, không hứa tăng tốc từ giả định.

## Đọc đúng phạm vi

[ui-audio-contract.md](../ui-audio-contract.md), [data-contract.md](../data-contract.md), [decisions.md](../decisions.md), [validation.md](../validation.md)

Source/callers hiện có (xác minh lại trước sửa):

- `src/app/api/roleplay/route.ts`
- `src/app/speaking/roleplay/page.tsx`
- `src/lib/learning/provider.server.ts`
- `src/services/tts/index.ts`
- `src/services/tts/edge.ts`
- `src/services/tts/chunks.ts`
- `tests/tts-chunks.test.ts`
- `tests/learning-provider.test.ts`

## Thực hiện trong phạm vi

1. Đo transcript/reply/first audio/assessment tách biệt ở3 mode; giữ matched build/model/network/fixture.
2. Reply ngắn trước, grading theo yêu cầu/cuối đoạn; streaming event boundary/final validation nếu cần, không parse JSON dở thành saved.
3. TTS theo câu hoàn chỉnh phù hợp current owner/cancel; Questions navigation tức thì; không thêm paid call mỗi turn hoặc cache learner chung mặc định. Shared provider changes phải test callers Reading/Skills.

## Acceptance bắt buộc

- AC07-1: before/after có profile/samples/median/range; p95 cần đủ mẫu, failure/cost không bị bỏ khỏi báo cáo.
- AC07-2: stream/synthesis fail giữa chừng không false saved/graded; retry/cancel không lặp speech/text và late grade không chặn composer.
- AC07-3: selected model và same-model retry giữ nguyên; không giảm chính xác schema/dữ liệu để đạt tốc độ.

## Verification và bàn giao

Target chunk/provider/cancel tests + production matched traces/session runs. Fake sleep timings không chứng minh live speedup. Refactor chỉ bottleneck có bằng chứng.

Chọn checks: PERF, PROVIDER, GENERATION, AUDIO. Khi có thay đổi sharedcode, kiểm callers bị ảnh hưởng. Test mới chưa có phải tạo khi implementation cần; không giả tênfile tương lai đã tồn tại.

Chốt bằng evidence JSON với acceptance IDs, affected hashes, command/result/artifacts/limits; cập nhật ledger/checkpoint. Không đóng task nếu scope acceptance còn thiếu; ghi partial và nextoperation. Giữ dữ liệu/code có trước, không mở rộng task sang rewrite toàn app.
